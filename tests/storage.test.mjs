import 'fake-indexeddb/auto'
import test from 'node:test'
import assert from 'node:assert/strict'
import fc from 'fast-check'
import {Store} from '../src/storage/store.ts'
import {migrate,seed,legacyKey} from '../src/domain/model.ts'
const map=new Map()
globalThis.localStorage={getItem:k=>map.get(k),removeItem:k=>map.delete(k)}
test('migration property · arbitrary v1 text and card arrays survive',()=>{
 fc.assert(fc.property(fc.string(),fc.array(fc.string()),fc.boolean(),(name,values,remember)=>{
  const old={...seed('2026-12-18'),remember,name,custom:{untouched:values},
   entries:values.map(note=>({t:2,note,type:'Journal',tags:[],urges:[],mood:[],helped:[]})),
   cards:values.map(text=>({place:1,hat:2,date:'F',stamp:'Again',text}))}
  assert.deepEqual(migrate(migrate(old,'today'),'today'),old)
 }),{numRuns:250})
})
test('idempotent import, serialized appends, restore from snapshot, stale save rejected',async()=>{
 const a=new Store(),b=new Store(),c=new Store()
 try{
  const old={...seed('today'),name:'Demo',remember:true}
  map.set(legacyKey,JSON.stringify(old));await a.init()
  assert.deepEqual(a.data,old);assert.equal(a.frame.seq,1)
  await b.init();assert.equal(b.frame.seq,1)
  await Promise.all(Array.from({length:29},(_,i)=>(i%2?a:b).commit({type:'stop',stop:['s'+i,5,'custom']},'day')))
  await c.init();assert.equal(c.frame.seq,30);assert.equal(c.data.stops.length,32)
  assert.equal((await c.inspect(12)).stops,14)
  await assert.rejects(c.commit({type:'set',key:'name',value:'stale'},'day',20))
  await c.replace(seed('today'),false,30,true)
  const t=new Store();await t.init();assert.equal(t.data.remember,false);t.close()
 }finally{a.close();b.close();c.close()}
})
