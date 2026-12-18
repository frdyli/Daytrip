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
test('legacy plaintext snapshot and event tail are encrypted atomically without losing the projection',async()=>{
 const a=new Store('plaintext')
 const {freshFrame,project}=await import('../src/domain/model.ts')
 const req=indexedDB.open(a.name,1)
 req.onupgradeneeded=()=>{req.result.createObjectStore('events',{keyPath:'seq'});req.result.createObjectStore('state')}
 const db=await new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})
 const t=db.transaction(['events','state'],'readwrite')
 const rec={version:2,seq:1,at:1,op:{type:'start',value:{...seed('today'),remember:true}},source:'test'}
 t.objectStore('events').add(rec)
 t.objectStore('events').add({...rec,seq:2,op:{type:'set',key:'name',value:'Local only'}})
 t.objectStore('state').put({seq:2,generation:'test'},'head')
 t.objectStore('state').put(project(freshFrame('today'),rec),'snapshot')
 await new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=no})
 try{
  await a.init()
  assert.equal(a.error,'')
  assert.equal(a.data.name,'Local only')
  const tx=db.transaction(['events','state'])
  const rows=tx.objectStore('events').getAll(),snap=tx.objectStore('state').get('snapshot'),key=tx.objectStore('state').get('key')
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
  assert.equal(key.result.extractable,false)
  assert.equal(rows.result.length,2)
  for(const box of [...rows.result,snap.result]){
   assert.deepEqual(Object.keys(box).sort(),['data','iv','seq'])
   assert.equal(box.iv.length,12)
   assert.ok(box.data instanceof ArrayBuffer)
  }
  assert.deepEqual((await a.inspect(2)).seq,2)
 }finally{db.close();a.close()}
})
