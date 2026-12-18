import test from 'node:test'
import assert from 'node:assert/strict'
import {migrate,seed,project,replay,freshFrame} from '../src/domain/model.ts'
import {World,Quality} from '../src/simulation/machine.ts'
import {pack,unpack} from '../src/storage/backup.ts'
test('migrate unknown future fields and preserve paused records',()=>{
 const s={...seed('2026-12-18'),extra:{meta:20},until:123,remember:true,hidden:[1,4],hat:2,decor:1}
 assert.deepEqual(migrate(migrate(s,''),''),s)
 assert.throws(()=>migrate({},''))
})
test('event order, undo, redo and replay',()=>{
 const rec=[{type:'stop',stop:['computer',4,'custom']},{type:'undo'},{type:'redo'}].map((op,i)=>({op,seq:i+1,at:6,source:'day',version:2}))
 const f=freshFrame('today')
 assert.equal(replay(f,rec).data.stops.length,4)
 assert.equal(replay(f,rec.slice(0,2)).data.stops.length,3)
 assert.throws(()=>project(f,rec[2]))
 assert.equal(f.data.stops.length,3)
})
test('authenticated backup rejects wrong key and damaged ciphertext',async()=>{
 const s=seed('today'),pass='fictional passphrase',a=await pack(s,pass)
 assert.deepEqual(await unpack(a,pass),s)
 await assert.rejects(unpack(a,'wrong password'))
 await assert.rejects(unpack(a.slice(0,-1),pass))
})
test('deterministic transitions and slow frame hysteresis',()=>{
 const w=new World(),q=new Quality()
 w.boot(false);w.go(4);for(let i=0;i<100;i++){w.advance(17);q.add(46)}
 assert.equal(w.power,'playing');assert.equal(w.pos,4);assert.equal(q.tier,0)
})
import {train,evaluate,retrieve,capacity} from '../src/simulation/learn.ts'
import {features} from '../src/domain/registry.ts'
test('retrieval hits, abstention and policy compared with random exploration',()=>{
 assert.ok(evaluate().every(r=>r.pass))
 assert.deepEqual(retrieve(''),[])
 const result=train()
 assert.ok(result.solved);assert.equal(result.route.length,9);assert.ok(result.base<50)
 assert.ok(!train(0).solved)
 assert.equal(capacity(24,500,1,100).daily,1200000)
 for(const key of ['id','command']){
  const fields=features.map(f=>f[key]).filter(Boolean)
  assert.equal(new Set(fields).size,fields.length)
 }
})
