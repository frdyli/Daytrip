// One narrow policy for the two executable URLs. No HTML or script-text sink.
type Factory={createPolicy:(name:string,impl:{createScriptURL:(input:string)=>string})=>{createScriptURL:(url:string)=>unknown}}
const allowed=[new URL('../sw.js',import.meta.url).href,new URL('./lights.ts',import.meta.url).href]
const tt=(globalThis as typeof globalThis & {trustedTypes?:Factory}).trustedTypes
function accept(input:string){
 if(!allowed.includes(input))throw TypeError('Unrecognised worker')
 return input
}
const policy=tt?.createPolicy('daytrip-worker',{createScriptURL:accept})
export const workerURL=(kind:'lights'|'cache')=>{
 const url=allowed[kind==='lights'?1:0]
 return (policy?policy.createScriptURL(url):accept(url)) as string
}
