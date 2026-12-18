import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json','.png':'image/png','.webp':'image/webp'}
createServer(async(q,r)=>{
 let path=new URL(q.url,'http://localhost').pathname
 if(path==='/')path='/index.html'
 try{
  if(!/^\/[a-zA-Z0-9._/-]+$/.test(path)||path.includes('..'))throw Error()
  const b=await readFile('dist'+path)
  r.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-cache'});r.end(b)
 }catch{r.writeHead(404);r.end()}
}).listen(8040,'127.0.0.1',()=>console.log('Daytrip · http://127.0.0.1:8040'))
