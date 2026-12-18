import {Store} from '../storage/store.ts'
import {features} from '../domain/registry.ts'
const store=new Store()
await store.init()
const main=document.querySelector('main')!
function draw(){
 main.textContent=''
 const heading=document.createElement('h1')
 heading.textContent='Pocket World · Engine check'
 main.append(heading)
 for(const f of features){
  const el=document.createElement('p')
  el.textContent=f.anchor+' / '+f.label+' — '+f.purpose
  main.append(el)
 }
 const add=document.createElement('button')
 add.textContent='Add a test stop'
 add.onclick=()=>store.commit({type:'stop',stop:['Test stop',5,'custom']},'day')
 main.append(add,' '+store.data.stops.length+' stops · '+store.frame.seq+' events')
}
store.onChange=draw;draw()
