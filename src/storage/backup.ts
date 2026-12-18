import {migrate,type Data} from '../domain/model.ts'
const bytes=new TextEncoder(),text=new TextDecoder(),tag=bytes.encode('Daytrip:backup:2')
async function key(pass:string,salt:Uint8Array<ArrayBuffer>){
 if(!pass||pass.length<10)throw Error('Choose a passphrase of at least ten characters.')
 const source=await crypto.subtle.importKey('raw',bytes.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},source,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
export async function pack(data:Data,pass:string){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const result=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:tag},await key(pass,salt),bytes.encode(JSON.stringify(data)))
 return new Blob([tag,salt,iv,result],{type:'application/octet-stream'})
}
export async function unpack(file:Blob,pass:string){
 const raw=new Uint8Array(await file.arrayBuffer()),i=tag.length
 if(!tag.every((v,j)=>v===raw[j]))throw Error('Not a Daytrip v2 backup.')
 const value=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(i+16,i+28),additionalData:tag},await key(pass,raw.slice(i,i+16)),raw.slice(i+28))
 return migrate(JSON.parse(text.decode(value)),'')
}
