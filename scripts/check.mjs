import fs from 'node:fs'
import path from 'node:path'
const allow={domain:[],storage:['domain'],simulation:['domain'],audio:[],rendering:['domain','simulation'],ui:['domain','storage','simulation','rendering','audio']}
for(const f of fs.readdirSync('src',{recursive:true}).filter(x=>x.endsWith('.ts'))){
 const layer=f.split('/')[0],src=fs.readFileSync('src/'+f,'utf8')
 for(const [,mod] of src.matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"]+)['"]/g)){
  const target=path.normalize(path.join(path.dirname(f),mod)).split('/')[0]
  if(target!==layer&&!allow[layer].includes(target))throw Error(f+' cannot import '+mod)
 }
 if(['domain','simulation'].includes(layer)&&/\b(document|window|localStorage|indexedDB|navigator|performance|fetch|Date|setInterval|WebSocket|crypto)\b/.test(src))throw Error(f+' requires purity')
 if(/\bfetch\b/.test(src)&&f!=='rendering/mesh.ts')throw Error(f+' cannot load network resources')
 if(/\bgetUserMedia\b/.test(src)&&f!=='ui/media.ts')throw Error(f+' cannot capture audio')
 if(/\b(innerHTML|outerHTML|eval|sendBeacon|WebSocket|XMLHttpRequest)\b/.test(src))throw Error(f+' uses a restricted API')
}
