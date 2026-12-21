import test from 'node:test';
import assert from 'node:assert/strict';
import {nextSession} from '../src/lib/analytics/session.js';

const first = '00000000-0000-4000-8000-000000000001';
const second = '00000000-0000-4000-8000-000000000002';
const base = {path:'/',search:'utm_source=cv&utm_medium=pdf&utm_campaign=pitch',
  referrer:'https://example.com/private?token=not-retained',hostname:'www.dinilhansara.me',now:1000,newId:()=>first};
test('CV attribution persists through untagged navigation and strips referrer paths',()=>{
  const landing = nextSession(base);
  assert.equal(landing.referrer,'https://example.com');
  const next = nextSession({...base,previous:landing,path:'/works',search:'',now:2000,newId:()=>second});
  assert.equal(next.sessionId,first); assert.equal(next.landingPage,'/');
  assert.equal(next.source,'cv'); assert.equal(next.medium,'pdf'); assert.equal(next.campaign,'pitch');
  assert.equal(landing.lastSeen,1000);
});
test('campaign changes, timeout boundary and backward clocks start fresh sessions',()=>{
  const previous = nextSession(base);
  for (const change of [{search:'utm_source=linkedin'}, {now:1801000}, {now:999}]) {
    assert.equal(nextSession({...base,previous,newId:()=>second,...change}).sessionId,second);
  }
});
test('malformed stored sessions recover, internal/non-HTTP referrers are excluded',()=>{
  for (const previous of [null,42,{}, {sessionId:first,lastSeen:1000}, {...nextSession(base),source:null}]) {
    assert.equal(nextSession({...base,previous,newId:()=>second}).sessionId,second);
  }
  for (const referrer of ['https://dinilhansara.me/works','https://www.dinilhansara.me/about','file:///private','invalid']) {
    assert.equal(nextSession({...base,referrer}).referrer,'');
  }
  assert.equal(nextSession({...base,search:'utm_source='+ 'a'.repeat(200)}).source.length,128);
});
