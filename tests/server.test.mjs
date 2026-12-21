import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

async function helpers() {
  // The synthetic process contains only a test identifier, never real environment values.
  const context=vm.createContext({Response,TextDecoder,process:{env:{ADMIN_USER_ID:'fixture-admin'}}});
  const code=await readFile(new URL('../src/lib/admin-server.js',import.meta.url),'utf8');
  const module=new vm.SourceTextModule(code,{context});
  const exports={
    'server-only':{},'next/headers':{cookies:()=>{throw new Error('Unexpected cookie access');}},
    '@supabase/supabase-js':{createClient:()=>{throw new Error('No network client allowed');}},
    '@supabase/ssr':{createServerClient:()=>{throw new Error('No auth client allowed');}},
    'node:crypto':{createHmac:()=>{throw new Error('Not used in these tests');}}
  };
  await module.link(name=>new vm.SyntheticModule(Object.keys(exports[name]),function(){
    for(const [key,value] of Object.entries(exports[name]))this.setExport(key,value);
  },{context}));
  await module.evaluate();return module.namespace;
}
test('authorization requires verified user, confirmation and matching admin UUID',async()=>{
  const {isAdmin}=await helpers();
  for(const [user,error,expected] of [
    [{id:'fixture-admin',email_confirmed_at:'2026-01-01'},null,true],
    [{id:'other',email_confirmed_at:'2026-01-01'},null,false],
    [{id:'fixture-admin'},null,false],[null,null,false],
    [{id:'fixture-admin',email_confirmed_at:'2026-01-01'},{message:'unverified'},false]
  ]) assert.equal(await isAdmin({auth:{getUser:async()=>({data:{user},error})}}),expected);
});
test('real body reader handles UTF-8 JSON, malformed data and size limits',async()=>{
  const {readBody}=await helpers();
  const request=body=>new Request('http://localhost',{method:'POST',headers:{'Content-Type':'application/json'},body});
  assert.equal((await readBody(request('{"source":"සිංහල"}'))).source,'සිංහල');
  await assert.rejects(readBody(request('{')));
  await assert.rejects(readBody(request(JSON.stringify({value:'x'.repeat(4096)}))),/Body too large/);
  await assert.rejects(readBody(new Request('http://localhost',{method:'POST',body:'{}'})),/Expected JSON/);
});
