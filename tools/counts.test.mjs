import test from 'node:test';
import assert from 'node:assert/strict';
import {BlobPreconditionFailedError} from '@vercel/blob';
import {batch,record,dayKey} from '../lib/counts.js';
import {track} from '../docs/metrics.js';
import handler from '../api/count.js';

const data = {loads:1, pronunciation:3, chants:1, other:4};
test('only small, anonymous counts are accepted',()=>{
  assert.deepEqual(batch(JSON.stringify(data)),data);
  for(const input of ['{',null,{},0,[],{...data,other:500},{...data,voice:'test'},{...data,loads:2},{...data,other:-1},{...data,pronunciation:0.5}])
    assert.equal(batch(JSON.stringify(input)),null);
  assert.equal(dayKey(new Date('2027-01-01T18:30:00Z')),'2027-01-02');
});
test('a simultaneous writer is preserved',async()=>{
  let value={days:{},etag:'a'};
  await record(data,'2027-01-02',async()=>structuredClone(value),async(days,tag)=>{
    if (tag==='a') {
      value={days:{'2027-01-02':{loads:2,other:1}},etag:'b'};
      throw new BlobPreconditionFailedError();
    }
    assert.equal(tag,'b');
    value={days};
  });
  assert.deepEqual(value.days['2027-01-02'],{...data,loads:3,other:5});
});
test('count each real click once, excluding automatic cues and duplicate exits',()=>{
  const events={}, sent=[];
  const page={hidden:true, addEventListener:(name,fn)=>events[name]=fn};
  page.defaultView=page;
  track(page,counts=>sent.push(counts));
  const click=(key,isTrusted=true)=>events.click({isTrusted,target:{closest:sel=>sel.includes(key)}});
  click('#listen');click('#start-chant');click('#listen',false);click('background');
  events.visibilitychange();events.pagehide();
  assert.deepEqual(sent,[{loads:1,pronunciation:1,chants:1,other:1}]);
});
test('public endpoint never discloses counts or accepts other origins',async()=>{
  for (const [method,origin,expected] of [['GET','https://chakra-lotus-web.vercel.app',405],['POST','https://example.org',403]]) {
    const res={setHeader(){},status(n){assert.equal(n,expected);return this},end(body){assert.equal(body,undefined)}};
    await handler({method,headers:{origin}},res);
  }
});
