import {freshFrame,project,cadence,migrate,legacyKey,validate,type Action,type Frame,type RecordV2,type Data} from '../domain/model.ts'

export function day(d=new Date()){return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
import {active,newKey,putStart,seal,start,unseal} from './vault.ts'
type Meta={generation:string;seq:number;format?:number}
export type Receipt={seq:number;at:number;source:string;type:string}
function receipt(r:RecordV2):Receipt{return {seq:r.seq,at:r.at,source:r.source,type:r.op.type}}
const request=<T>(q:IDBRequest<T>)=>new Promise<T>((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
function completed(tx:IDBTransaction){return new Promise<void>((ok,no)=>{tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error||Error('Cancelled write'))})}
function openDB(name:string){
 const req=indexedDB.open(name,1)
 req.onupgradeneeded=()=>{req.result.createObjectStore('events',{keyPath:'seq'});req.result.createObjectStore('state')}
 return request(req)
}
async function exclusive<T>(fn:()=>Promise<T>):Promise<T>{
 if(typeof navigator!=='undefined'&&navigator.locks)return navigator.locks.request('daytrip:v2:writer',fn)
 return fn()
}
export class Store{
 frame=freshFrame(day())
 history:Receipt[]=[]
 channel?:BroadcastChannel
 onChange=()=>{}
 generation=''
 error=''
 trace:string[]=[]
 private db?:IDBDatabase
 private sandbox:string
 quotaFault=false
 constructor(sandbox=''){this.sandbox=sandbox}
 get name(){return 'daytrip-pocket-v2'+(this.sandbox?':experiment:'+this.sandbox:'')}
 private temp:RecordV2[]=[]
 private tail:Promise<unknown>=Promise.resolve()
 get data(){return this.frame.data}
 get saved(){return !!this.generation}
 private async connect(){
  this.db??=await openDB(this.name)
  return this.db
 }
 private async transaction<T>(mode:IDBTransactionMode,fn:(events:IDBObjectStore,state:IDBObjectStore)=>Promise<T>){
  const db=await this.connect(),tx=db.transaction(['events','state'],mode)
  const done=completed(tx)
  try{const result=await fn(tx.objectStore('events'),tx.objectStore('state'));await done;return result}
  catch(e){try{tx.abort()}catch{}await done.catch(()=>{});throw e}
 }
 private async upgrade(){
  // Convert a valid cleartext v2 save in place. Abort the entire transaction on any failure.
  await exclusive(()=>this.transaction('readwrite',async(e,s)=>{
   const meta:Meta|undefined=await request(s.get('head'))
   if(!meta||meta.format===1)return
   if(meta.format)throw Error('Newer format')
   const snapshot:Frame=await request(s.get('snapshot'))
   validate(snapshot.data)
   const rows:RecordV2[]=await request(e.getAll())
   const check=rows.filter(r=>r.seq>snapshot.seq).reduce(project,snapshot)
   if(check.seq!==meta.seq)throw Error('Invalid save')
   const key=await active(s,newKey())
   s.put(key,'key');s.put(await active(s,seal(key,'frame',snapshot)),'snapshot')
   for(let i=0;i<rows.length;i+=32){
    const boxes=await active(s,Promise.all(rows.slice(i,i+32).map(r=>seal(key,'event',r))))
    boxes.forEach(b=>e.put(b))
   }
   s.put({...meta,format:1},'head')
  }))
 }
 private async records(events:IDBObjectStore,state:IDBObjectStore,range:IDBKeyRange){
  const key:CryptoKey=await request(state.get('key'))
  const rows=await request(events.getAll(range))
  return active(state,Promise.all(rows.map(b=>unseal<RecordV2>(key,'event',b))))
 }
 private async load(events:IDBObjectStore,state:IDBObjectStore,header:Meta){
  const key:CryptoKey=await request(state.get('key'))
  const frame=await active(state,unseal<Frame>(key,'frame',await request(state.get('snapshot'))))
  validate(frame.data)
  const tail:RecordV2[]=await this.records(events,state,IDBKeyRange.lowerBound(frame.seq,true))
  const current=tail.reduce(project,frame)
  if(current.seq!==header.seq)throw Error('Inconsistent event head')
  return current
 }
 async init(){
  try{
   await this.upgrade()
   await this.refresh()
   const raw=!this.sandbox&&localStorage.getItem(legacyKey)
   if(!this.saved&&raw){
    const original=migrate(JSON.parse(raw),day())
    if(original.remember)await this.enable(original)
    else this.frame={...freshFrame(day()),data:original}
   }
   if(typeof BroadcastChannel!=='undefined'){
    this.channel=new BroadcastChannel(this.name+':heads')
    this.channel.onmessage=()=>{if(this.saved)this.queue(()=>this.refresh()).catch(()=>{this.error='Could not refresh saves';this.onChange()})}
   }
  }catch{this.error='Local saves could not be opened. Existing data was left in place. This session is temporary.'}
 }
 private async refresh(){
  const result=await this.transaction('readonly',async(e,s)=>{
   const meta:Meta|undefined=await request(s.get('head'))
   if(!meta)return
   const frame=await this.load(e,s,meta)
   const rows:RecordV2[]=await this.records(e,s,IDBKeyRange.lowerBound(Math.max(1,frame.seq-249)))
   return {frame,meta,rows}
  })
  if(result){
   this.frame=result.frame;this.generation=result.meta.generation;this.history=result.rows.map(receipt)
  }else if(this.saved){
   this.frame=freshFrame(day());this.generation='';this.history=[];this.temp=[]
  }
  this.onChange()
 }
 private queue<T>(job:()=>Promise<T>){
  const result=this.tail.then(job,job);this.tail=result.catch(()=>{});return result
 }
 async enable(input?:Data){
  return this.queue(()=>exclusive(async()=>{
   if(this.error&&!input)throw Error('Storage unavailable. Export the session before reloading.')
   if(this.saved)return
   const data=validate({...input??this.data,remember:true})
   const id=crypto.randomUUID()
   const rec:RecordV2={version:2,op:{type:'start',value:data},at:Date.now(),seq:1,source:'storage'}
   const frame=project(freshFrame(day()),rec)
   const sealed=await start(await newKey(),frame,rec)
   const added=await this.transaction('readwrite',async(e,s)=>{
    if(await request(s.get('head')))return false
    putStart(s,e,id,sealed);return true
   })
   if(!added){
    if(input){await this.refresh();return}
    throw Error('A save exists in another tab. Export this temporary session and reload.')
   }
   this.frame=frame;this.generation=id;this.history=[receipt(rec)];this.temp=[];this.trace=[]
   // Only retire v1 after the IDB transaction has committed.
   if(input)if(!this.sandbox)try{localStorage.removeItem(legacyKey)}catch{this.error='The original save may still exist.'}
   this.changed()
  }))
 }
 private changed(){
  if(this.saved)this.channel?.postMessage({seq:this.frame.seq})
  this.onChange()
 }
 async commit(op:Action,source:string,expected=this.frame.seq){
  const generation=this.generation
  return this.queue(async()=>{
   if(generation!==this.generation)throw Error('Storage changed. Please reopen this tool.')
   const started=Date.now()
   const run=(before:Frame)=>{
    if(op.type!=='note'&&op.type!=='post'&&op.type!=='stop'&&op.type!=='find'&&before.seq!==expected)throw Error('Another change arrived. Reopen this tool before editing.')
    const rec:RecordV2={version:2,op,at:started,seq:before.seq+1,source}
    const frame=project(before,rec)
    return {frame,rec}
   }
   const trace=['Command · '+source,'Validate · '+op.type]
   let result
   if(this.saved){
    result=await exclusive(()=>this.transaction('readwrite',async(e,s)=>{
     const meta:Meta|undefined=await request(s.get('head'))
     if(meta?.generation!==generation)throw Error('This save was cleared or replaced in another tab.')
     const prev=meta.seq===this.frame.seq?this.frame:await this.load(e,s,meta)
     const next=run(prev)
     const key:CryptoKey=await request(s.get('key'))
     e.add(await active(s,seal(key,'event',next.rec)));s.put({...meta,seq:next.frame.seq},'head')
     if(this.sandbox&&this.quotaFault)throw new DOMException('Injected before commit','QuotaExceededError')
     if(next.frame.seq%cadence===0)s.put(await active(s,seal(key,'frame',next.frame)),'snapshot')
     return next
    }))
   }else{result=run(this.frame);this.temp.push(result.rec)}
   this.trace=[...trace,this.saved?'IndexedDB · committed':'Memory · appended','Projection · '+result.frame.seq]
   this.frame=result.frame;this.history=[...this.history.slice(-249),receipt(result.rec)];this.changed()
  })
 }
 // Privacy boundary. Deletion, reset and restore start a new history so
 // time travel cannot resurrect erased notes or replace an earlier backup.
 async replace(data:Data,keep:boolean,expected=this.frame.seq,erase=false){
  const generation=this.generation
  return this.queue(()=>exclusive(async()=>{
   if(generation!==this.generation||expected!==this.frame.seq)throw Error('Save changed. Reopen this screen.')
   const rec:RecordV2={version:2,seq:1,at:Date.now(),op:{type:'start',value:validate({...data,remember:keep})},source:'storage'}
   const frame=project(freshFrame(day()),rec)
   const id=keep?crypto.randomUUID():''
   const sealed=keep?await start(await newKey(),frame,rec):null
   if(this.saved||keep||erase){
    await this.transaction('readwrite',async(e,s)=>{
     const meta:Meta|undefined=await request(s.get('head'))
     if((meta?.generation||'')!==generation||(meta&&meta.seq!==expected))throw Error('Save changed in a different tab.')
     e.clear();s.clear()
     if(sealed)putStart(s,e,id,sealed)
    })
    if(!this.sandbox)try{localStorage.removeItem(legacyKey)}catch{this.error='Check browser site storage to finish removing the legacy copy.'}
    this.channel?.postMessage({seq:1})
   }
   this.frame=frame;this.generation=id;this.temp=keep?[]:[rec];this.history=[receipt(rec)];this.trace=[]
   this.onChange()
  }))
 }
 async inspect(seq:number){
  const rows:RecordV2[]=this.saved?await this.transaction('readonly',async(e,s)=>this.records(e,s,IDBKeyRange.upperBound(seq))):this.temp.filter(r=>r.seq<=seq)
  const frame=rows.reduce(project,freshFrame(day()))
  return {seq:frame.seq,stops:frame.data.stops.length,notes:frame.data.entries.length,cards:frame.data.cards.length}
 }
 close(){this.channel?.close();this.db?.close()}
}
