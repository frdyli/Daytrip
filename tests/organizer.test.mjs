import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {project,freshFrame,seed,validate,migrate} from '../src/domain/model.ts'
import {suggest} from '../src/domain/pantry.ts'
import {pack,unpack} from '../src/storage/backup.ts'

test('calendar preserves both sides of midnight, including a previously planned day',()=>{
 let frame=freshFrame('2026-12-31')
 const act=op=>frame=project(frame,{op,version:2,source:'test',at:1,seq:frame.seq+1})
 const planned=[['Read',5,'custom']],prior=[['Post',5,'custom',true]]
 act({type:'plan',date:'2026-12-31',value:prior})
 act({type:'plan',date:'2027-1-1',value:planned})
 act({type:'day',date:'2027-1-1'})
 assert.deepEqual(frame.data.stops,planned)
 assert.deepEqual(frame.data.routes['2026-12-31'],prior)
 act({type:'plan',date:'2026-12-31',value:[]})
 act({type:'undo'})
 assert.deepEqual(frame.data.routes['2026-12-31'],prior)
 assert.deepEqual(frame.data.stops,planned)
})
test('journal metadata and media travel with backups and reject remote sources',async()=>{
 const page={stamps:[{art:'heart',angle:0,x:12,y:12,size:14}],photo:'data:image/jpeg;base64,eA==',voice:'data:audio/webm;base64,eA=='}
 const s={...seed('2026-1-2'),pet:{name:'Mochi',kind:'pup',follow:false,bow:true},entries:[{t:1,tags:[],mood:[],helped:[],urges:[],note:'hello',type:'Journal',page}]}
 const pass='test passphrase'
 assert.deepEqual(await unpack(await pack(s,pass),pass),s)
 assert.deepEqual(migrate(s,''),s)
 const bad=structuredClone(s);bad.entries[0].page.photo='https://example.org/image'
 assert.throws(()=>validate(bad))
 page.stamps[0].art='../foo';assert.throws(()=>validate(s))
})
test('pantry compares normalized ingredients and explains missing items',()=>{
 assert.deepEqual(suggest(''),[])
 const [first]=suggest('rice, Eggs, tomatoes, eggs')
 assert.equal(first.title,'Tomato egg rice')
 assert.deepEqual(first.missing,['spring onion'])
 assert.equal(first.have.length,3)
})
test('each renderable has valid indexed geometry and all phone keys have separate joints',()=>{
 const files=fs.readdirSync('public/shapes').filter(x=>x.endsWith('.mesh'))
 assert.equal(files.length,21)
 for(const f of files){
  const raw=gunzipSync(fs.readFileSync('public/shapes/'+f))
  const from=raw.readUInt32LE()+4,h=JSON.parse(raw.subarray(4,from).toString())
  assert.equal(h.name+'.mesh',f);assert.ok(h.count>200&&h.count<65536&&h.materials.length<=32)
  const parts=new Set()
  for(let i=0;i<h.count;i++){
   const index=from+i*12
   assert.ok(raw[index+9]<h.materials.length)
   const joint=raw[index+10]
   parts.add(joint)
   if(h.name==='journal'&&raw.readInt16LE(index)>1.85*4000)assert.equal(joint,0,'Pen must stay next to the paper')
  }
  const start=from+12*h.count
  assert.equal((raw.length-start)%6,0)
  for(let i=start;i<raw.length;i+=2)assert.ok(raw.readUInt16LE(i)<h.count)
  if(h.name==='phone')for(let k=10;k<=26;k++)assert.ok(parts.has(k))
  if(['phone','journal'].includes(h.name))assert.ok(parts.has(1))
 }
})

test('editing one journal page retains its neighbours and supports undo and redo',()=>{
 let state=freshFrame('2026-12-18')
 const act=op=>state=project(state,{op,version:2,source:'journal',at:5,seq:state.seq+1})
 const entry={type:'Journal',tags:[],mood:[],urges:[],helped:[],note:'First',t:1,page:{stamps:[]}}
 act({type:'note',entry})
 act({type:'note',entry:{...entry,note:'Second',t:2}})
 const second=state.data.entries[0]
 const op={type:'editPage',entry:{...entry,note:'Revised'},index:1}
 act(op)
 assert.equal(state.data.entries[0],second)
 assert.equal(state.data.entries[1].note,'Revised')
 assert.equal(state.past.at(-1).type,'editPage')
 act({type:'undo'})
 assert.equal(state.data.entries[1].note,'First')
 act({type:'redo'})
 assert.equal(state.data.entries[1].note,'Revised')
 assert.throws(()=>act({...op,index:0}))
 assert.throws(()=>act({...op,index:4}))
})
