import {features,scenes} from '../domain/registry.ts'
import {Store} from '../storage/store.ts'
import {World,Quality} from '../simulation/machine.ts'
import {btn,el,div,p,mono,textBox,report} from './kit.ts'
export const db=new Store(),world=new World(),quality=new Quality()
let ready=false
export const restored=db.init().then(()=>{ready=true})
export const pref=matchMedia('(prefers-reduced-motion: reduce)')
export const still=()=>pref.matches||!!db.data.lite||!!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData
export const tools:Record<string,()=>unknown>={}
export const ui={go:(_i:number)=>{},refresh:()=>{},flash:()=>{},chime:()=>{},worker:'Resting',trace:[] as string[],crash:()=>{},height:0,focus:''}
export function open(id:string){
 if(id==='menu')return menu()
 if(!ready&&!['support','ground','low','help'].includes(id)){
  void restored.then(()=>open(id))
  return
 }
 const f=features.find(x=>x.id===id)
 if(!tools[id]){if(f)panel(f.label).body.append(p(f.purpose));return}
 try{Promise.resolve(tools[id]()).catch(report)}catch(e){report(e)}
}
export function rescue(){
 const n=div('rescue')
 for(const [id,name,mark] of [['support','Support','♡'],['ground','Grounding','✳'],['low','Low energy','☾']]){
  const b=btn(name,()=>{if(document.querySelector('dialog[open]:last-of-type')?.getAttribute('aria-label')!==name)open(id)},'',el('i','',mark),name)
  b.title=name+' · '+features.find(f=>f.id===id)?.command.toUpperCase();n.append(b)
 }
 return n
}
export function panel(title:string,cls=''){
 document.querySelector('.toast')?.remove()
 const d=el('dialog',cls),body=div('panelbody'),close=()=>d.close()
 d.setAttribute('aria-label',title)
 const cap=div('cap',el('h2','',title),btn('Close',close,'close','×'))
 d.append(cap,body,rescue());d.onclose=()=>d.remove()
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
 document.body.append(d);d.showModal()
 return {d,cap,body,close}
}
export function menu(){
 const {body,close,d}=panel('Menu','palette'),input=textBox('Search tools and places…'),list=div('commands')
 const first=['day','quick','book','settings','quest','passport','focus','journal']
 const rank=(id:string)=>first.includes(id)?first.indexOf(id):first.length
 const commands=features.slice().sort((a,b)=>rank(a.id)-rank(b.id))
 const draw=()=>{
  const q=input.value.toLowerCase().trim()
  if(['sudo','gravity off','gravity on','xyzzy'].includes(q)){list.replaceChildren(btn('Run '+q,()=>{close();open(q)},'command','↳  '+q));return}
  list.replaceChildren()
  for(const f of commands)if((f.id+' '+f.label+' '+f.purpose).toLowerCase().includes(q))
   list.append(btn(f.label,()=>{close();open(f.id)},'command',f.label,mono(f.command.toUpperCase()||f.anchor)))
  scenes.forEach((s,i)=>{if(s.toLowerCase().includes(q))list.append(btn('Visit '+s,()=>{close();ui.go(i)},'command','↗  '+s,mono('0'+(i+1))))})
  if(!list.children.length)list.append(p('No matches yet. Try a place or a tool.'))
 }
 input.oninput=draw;input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}}
 d.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const nodes=[input,...list.querySelectorAll('button')]
  const i=nodes.findIndex(b=>b===document.activeElement)
  nodes[(i+(e.key==='ArrowDown'?1:-1)+nodes.length)%nodes.length].focus()
 })
 body.append(input,list);draw();input.focus()
}
