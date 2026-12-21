import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// Optional, pre-existing local runtime. Never downloads or opens a remote database.
const modulePath = process.env.PGLITE_TEST_MODULE;
test('offline PostgreSQL schema and reporting regression suite', {skip:!modulePath && 'Set PGLITE_TEST_MODULE to an existing PGlite module to run database tests'}, async t => {
  const {PGlite} = await import(pathToFileURL(modulePath));
  const db = new PGlite();
  t.after(()=>db.close());
  const baseline = await readFile(new URL('../supabase/migrations/202612190001_portfolio_analytics.sql',import.meta.url),'utf8');
  const followup = await readFile(new URL('../supabase/migrations/202612190002_analytics_function_fixes.sql',import.meta.url),'utf8');
  // No roles, Auth users, grants or security settings are created/changed in validation.
  // Access-control statements are inspected separately; actual Supabase authorization remains untested.
  const dataOnly = baseline.split('\n').filter(line=>!/^\s*(grant |revoke |alter table .*enable row level security)/i.test(line)).join('\n');
  await db.exec(dataOnly);
  await db.exec(dataOnly);
  await db.exec(`insert into portfolio_pageviews(id,session_id,created_at,path,landing_page,source,medium,campaign,device) values
    ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','2026-12-18T18:29:59Z','/','/','cv','pdf','pitch','desktop'),
    ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000012','2026-12-18T18:30:00Z','/','/','cv','pdf','pitch','desktop'),
    ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000012','2026-12-19T10:00:00Z','/works','/','cv','pdf','pitch','desktop'),
    ('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000013','2026-12-19T18:30:00Z','/about','/about','direct','(none)','(none)','mobile');`);
  await t.test('existing baseline supports dashboard RPC contract before follow-up',async()=>{
    const r=(await db.query("select portfolio_report('2026-12-19','2026-12-19','cv','pdf','pitch') as r")).rows[0].r;
    assert.equal(r.views,2); assert.equal(r.sessions,1);
    for (const key of ['daily','sources','campaigns','pages','landings','referrers','devices']) assert.ok(Array.isArray(r[key]));
    assert.equal(r.daily[0].date,'2026-12-19');
    assert.equal((await db.query("select portfolio_rate_limit('baseline-fixture',2,60) as allowed")).rows[0].allowed,true);
  });
  await db.exec(followup); await db.exec(followup);
  const report = async (start,end,source=null,medium=null,campaign=null) =>
    (await db.query('select portfolio_report($1,$2,$3,$4,$5) as r',[start,end,source,medium,campaign])).rows[0].r;
  await t.test('follow-up preserves rows and inclusive Colombo date boundaries',async()=>{
    assert.equal((await db.query('select count(*)::int as n from portfolio_pageviews')).rows[0].n,4);
    const r = await report('2026-12-19','2026-12-19');
    assert.equal(r.views,2); assert.equal(r.sessions,1); assert.equal(r.daily[0].date,'2026-12-19');
  });
  await t.test('daily order, zero days, filters, totals and empty reports',async()=>{
    const all = await report('2026-12-19','2026-12-21');
    assert.equal(all.views,3); assert.equal(all.sessions,2);
    assert.deepEqual(all.daily.map(d=>d.date),['2026-12-19','2026-12-20','2026-12-21']);
    assert.equal(all.daily[2].views,0);
    const cv = await report('2026-12-19','2026-12-21','cv','pdf','pitch');
    assert.equal(cv.views,2); assert.equal(cv.campaigns[0].sessions,1); assert.equal(cv.landings[0].name,'/');
    assert.equal((await report('2026-12-19','2026-12-21','absent')).views,0);
    assert.deepEqual((await report('2026-12-19','2026-12-21','absent')).sources,[]);
  });
  await t.test('schema matches expected indexes, non-null columns and constraints',async()=>{
    const indexes = (await db.query("select indexname from pg_indexes where schemaname='public' order by indexname")).rows.map(r=>r.indexname);
    assert.deepEqual(indexes,['portfolio_pageviews_date','portfolio_pageviews_pkey','portfolio_pageviews_session','portfolio_rate_limits_expiry','portfolio_rate_limits_pkey']);
    const columns = (await db.query("select table_name,column_name,data_type,is_nullable,column_default from information_schema.columns where table_schema='public' and table_name in ('portfolio_pageviews','portfolio_rate_limits') order by table_name,ordinal_position")).rows;
    assert.equal(columns.length,15); assert.ok(columns.every(c=>c.is_nullable==='NO'));
    assert.deepEqual(columns.map(c=>[c.column_name,c.data_type]),[
      ['id','uuid'],['session_id','uuid'],['created_at','timestamp with time zone'],
      ...['path','landing_page','source','medium','campaign','term','content','referrer','device'].map(name=>[name,'text']),
      ['key','text'],['hits','integer'],['expires_at','timestamp with time zone']
    ]);
    assert.equal(columns.find(c=>c.column_name==='created_at').column_default,'now()');
    for (const name of ['term','content','referrer']) assert.equal(columns.find(c=>c.column_name===name).column_default,"''::text");
    await assert.rejects(db.query("update portfolio_pageviews set path='/admin'"),/check constraint/);
    await assert.rejects(db.query("update portfolio_pageviews set source=repeat('x',129)"),/check constraint/);
    await assert.rejects(db.query("update portfolio_pageviews set device='invalid'"),/check constraint/);
    await assert.rejects(db.query("update portfolio_pageviews set session_id=null"),/not-null constraint/);
    await db.exec("insert into portfolio_pageviews select * from portfolio_pageviews on conflict(id) do nothing");
    assert.equal((await db.query('select count(*)::int as n from portfolio_pageviews')).rows[0].n,4);
  });
  await t.test('rate-limit window, exact expiry and persistent hit count',async()=>{
    for (const expected of [true,true,false]) assert.equal((await db.query("select portfolio_rate_limit('fixture',2,60) as allowed")).rows[0].allowed,expected);
    await db.exec("begin; update portfolio_rate_limits set expires_at=now() where key='fixture'");
    assert.equal((await db.query("select portfolio_rate_limit('fixture',2,60) as allowed")).rows[0].allowed,true);
    await db.exec('commit');
    assert.equal((await db.query("select hits from portfolio_rate_limits where key='fixture'")).rows[0].hits,1);
  });
});
