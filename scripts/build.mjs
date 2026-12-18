import {stripTypeScriptTypes} from 'node:module'
import {readFileSync as read,writeFileSync as write,cpSync,rmSync,mkdirSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const sha=b=>createHash('sha256').update(b).digest('hex')
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true});cpSync('type.css','dist/type.css')
for(const file of readdirSync('src',{recursive:true}).filter(x=>x.endsWith('.ts'))){
 const target='dist/'+file.replace(/\.ts$/,'.js')
 mkdirSync(target.slice(0,target.lastIndexOf('/')),{recursive:true})
 let js=stripTypeScriptTypes(read('src/'+file,'utf8')).replaceAll(".ts'",".js'")
 write(target,js)
}
if(process.env.DAYTRIP_PREVIEW!=='1')await import('./reader.mjs')
const entries=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>(e.parentPath+'/'+e.name).slice(5)).sort()
const manifest=entries.map(file=>({file,hash:sha(read('dist/'+file)),bytes:read('dist/'+file).length}))
const budget=manifest.reduce((n,e)=>n+e.bytes,0)
const meshBytes=manifest.filter(a=>a.file.endsWith('.mesh')).reduce((n,e)=>n+e.bytes,0)
const readers=manifest.filter(e=>e.file.startsWith('reader/')).reduce((n,e)=>n+e.bytes,0)
if(meshBytes>1850000||readers>13000000||budget-meshBytes-readers>2150000||manifest.some(a=>!a.file.startsWith('reader/')&&a.bytes>520000))throw Error('Asset budget exceeded')
const sw=read('scripts/sw.js','utf8'),version=sha(JSON.stringify(manifest)+sw).slice(0,16)
write('dist/preload.json',JSON.stringify({version,manifest},null,2))
write('dist/sw.js',"const cacheName='daytrip-pocket-"+version+"',assets="+JSON.stringify(manifest)+";\n"+sw)
console.log(version,budget,'bytes, all assets')
