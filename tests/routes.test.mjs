import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

// Real route code, isolated dependencies. No env files, credentials or network access.
async function loadRoute(path, overrides={}) {
  const calls = [];
  const helpers = {
    configured:()=>true, sameOrigin:()=>true, isAdmin:async()=>false, authClient:async()=>({}),
    limited:async()=>false, readBody:r=>r.json(),
    reply:(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}}),
    database:()=>({rpc:async(name,args)=>{calls.push({name,args});return {data:{views:0},error:null};},
      from:()=>({upsert:async(row,options)=>{calls.push({row,options});return {error:null};}})}),
    ...overrides
  };
  const context=vm.createContext({Response,Request,URL,Set,Date,Number,String,Boolean});
  const dependency = new vm.SyntheticModule(Object.keys(helpers),function(){
    for (const [key,value] of Object.entries(helpers)) this.setExport(key,value);
  },{context});
  const code=await readFile(new URL('../src/app/api/'+path+'/route.js',import.meta.url),'utf8');
  const module=new vm.SourceTextModule(code,{context});
  await module.link(()=>dependency); await module.evaluate();
  return {route:module.namespace,calls};
}
const req=(path,body)=>new Request('http://localhost/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
test('report denies signed-out callers without querying database',async()=>{
  const {route,calls}=await loadRoute('admin/traffic');
  assert.equal((await route.GET(req('api/admin/traffic'))).status,401); assert.equal(calls.length,0);
});
test('report validates dates, inclusive range and normalized filters',async()=>{
  const {route,calls}=await loadRoute('admin/traffic',{isAdmin:async()=>true});
  for(const query of ['start=2026-02-30&end=2026-03-01','start=2026-12-20&end=2026-12-19','start=2025-01-01&end=2026-12-19']) {
    assert.equal((await route.GET(req('api/admin/traffic?'+query))).status,400);
  }
  assert.equal(calls.length,0);
  assert.equal((await route.GET(req('api/admin/traffic?start=2026-12-19&end=2026-12-19&source=%20cv%20'))).status,200);
  assert.equal(calls[0].args.p_source,'cv'); assert.equal(calls[0].args.p_medium,null);
});
test('login enforces admin decision, rate limits, origin and setup status',async()=>{
  let signedOut=false;
  const client={auth:{signInWithPassword:async()=>({error:null}),signOut:async()=>{signedOut=true;return {error:null};}}};
  const {route}=await loadRoute('admin/session',{authClient:async()=>client});
  assert.equal((await route.POST(req('api/admin/session',{email:'fixture@example.invalid',password:'test-only'}))).status,401);
  assert.equal(signedOut,true);
  for(const [override,status] of [[{limited:async()=>true},429],[{sameOrigin:()=>false},403],[{configured:()=>false},503]]) {
    const {route}=await loadRoute('admin/session',override);
    assert.equal((await route.POST(req('api/admin/session',{email:'fixture@example.invalid',password:'test-only'}))).status,status);
  }
});
test('collection validates payload, honors opt-out and deduplicates inserts',async()=>{
  const {route,calls}=await loadRoute('traffic');
  assert.equal((await route.POST(req('api/traffic',{}))).status,400);
  const optedOut=req('api/traffic',{});optedOut.headers.set('dnt','1');
  assert.equal((await route.POST(optedOut)).status,204);assert.equal(calls.length,0);
  const event={eventId:'00000000-0000-4000-8000-000000000001',sessionId:'00000000-0000-4000-8000-000000000002',path:'/works',landingPage:'/',source:' cv ',medium:'pdf',campaign:'pitch',device:'desktop',referrer:'https://example.com/private?token=omit'};
  assert.equal((await route.POST(req('api/traffic',event))).status,204);
  assert.equal(calls[0].row.source,'cv');assert.equal(calls[0].row.referrer,'example.com');
  assert.equal(calls[0].options.ignoreDuplicates,true);assert.equal(calls[0].row.created_at,undefined);
});
