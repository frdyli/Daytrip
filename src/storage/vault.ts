import type {Frame,RecordV2} from '../domain/model.ts'

type Box={seq:number;iv:Uint8Array<ArrayBuffer>;data:ArrayBuffer}
const enc=new TextEncoder(),dec=new TextDecoder()
export const newKey=()=>crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
const aad=(kind:string,seq:number)=>enc.encode('daytrip/v2/'+kind+'/'+seq)

// IDB can commit between tasks. Let the crypto operation finish inside a
// request callback, while another request for a small sentinel keeps it active.
export function active<T>(store:IDBObjectStore,work:Promise<T>):Promise<T>{
 return new Promise((resolve,reject)=>{
  let result:(()=>void)|undefined
  work.then(v=>result=()=>resolve(v),e=>result=()=>reject(e))
  function pump(){
   if(result)return result()
   try{
    const r=store.getKey('_pending')
    r.onsuccess=pump;r.onerror=()=>reject(r.error)
   }catch(e){reject(e)}
  }
  pump()
 })
}
export async function seal(key:CryptoKey,kind:'event'|'frame',record:RecordV2|Frame):Promise<Box>{
 const iv=crypto.getRandomValues(new Uint8Array(12)),seq=record.seq
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(kind,seq)},key,enc.encode(JSON.stringify(record)))
 return {seq,iv,data}
}
export async function unseal<T extends Frame|RecordV2>(key:CryptoKey,kind:'event'|'frame',box:Box):Promise<T>{
 const value=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv,additionalData:aad(kind,box.seq)},key,box.data)
 const record=JSON.parse(dec.decode(value))
 if(record.seq!==box.seq)throw Error('Damaged revision')
 return record as T
}
export async function start(key:CryptoKey,frame:Frame,event:RecordV2){
 const [snapshot,first]=await Promise.all([seal(key,'frame',frame),seal(key,'event',event)])
 return {key,snapshot,first}
}
export function putStart(state:IDBObjectStore,events:IDBObjectStore,id:string,data:Awaited<ReturnType<typeof start>>){
 state.put(data.key,'key');state.put(data.snapshot,'snapshot');events.add(data.first)
 state.put({generation:id,seq:1,format:1},'head')
}
