import {icon} from './icons.ts'
import {features,scenes} from '../domain/registry.ts'
import {Store} from '../storage/store.ts'
import {World,Quality} from '../simulation/machine.ts'
import {btn,el,div,p,mono,textBox,report} from './kit.ts'
export const db=new Store(),world=new World(),quality=new Quality()
let ready=false
export async function restore(){await db.init();ready=true}
export const pref=matchMedia('(prefers-reduced-motion: reduce)')
export const still=()=>pref.matches||!!db.data.lite||!!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData
export const tools:Record<string,()=>unknown>={}
export const ui={eraseDrafts:()=>{},pageAt:(_t:number)=>{},mount:(_d:HTMLDialogElement,_title:string)=>false,go:(_i:number)=>{},refresh:()=>{},home:()=>{},overview:()=>{},restore:()=>{},inFocus:false,worker:'Resting',trace:[] as string[],crash:()=>{},height:0,focus:''}
export function open(id:string){
 if(id==='menu')return menu()
 if(id==='home'){ui.home();return}
 if(!ready&&!['support','ground','low','privacy'].includes(id))return
 const f=features.find(x=>x.id===id)
 if(!tools[id]){report(Error('Please reopen '+(f?.label??'this tool')+'.'));return}
 try{Promise.resolve(tools[id]()).catch(report)}catch(e){report(e)}
}
export function rescue(){
 const n=div('rescue')
 for(const [id,name,mark] of [['support','Support','heart'],['ground','Grounding','ground'],['low','Low energy','moon']]){
  const b=btn(name,()=>{if(document.querySelector('dialog[open]:last-of-type')?.getAttribute('aria-label')!==name)open(id)},'',icon(mark,17),name)
  b.title=name+' · '+features.find(f=>f.id===id)?.command.toUpperCase();n.append(b)
 }
 return n
}
export function panel(title:string,cls=''){
 document.querySelector('.toast')?.remove()
 const d=el('dialog',cls),body=div('panelbody'),close=()=>d.close()
 d.setAttribute('aria-label',title)
 const nested=[...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1)
 const cap=div('cap',el('h2','',title),btn('Close',close,'close',icon('close')))
 if(nested)cap.prepend(btn('Back',close,'close',icon('left')))
 d.append(cap,body,rescue())
 const last=document.activeElement as HTMLElement|null
 const main=document.querySelector('main')!
 d.onclose=()=>{
  d.remove()
  const prev=[...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1)
  if(!prev){main.inert=false;ui.restore()}
  else{
   prev.inert=false
   prev.dispatchEvent(new Event('resume'))
  }
  if(last?.isConnected&&!last.closest('[inert]'))last.focus({preventScroll:true})
 }
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
 nested?.dispatchEvent(new Event('suspend'))
 document.body.append(d)
 if(!document.querySelector('dialog:modal')&&(cls==='hub'||ui.mount(d,title))){
  main.inert=true;if(nested)nested.inert=true
  d.show();cap.querySelector('button')?.focus({preventScroll:true})
 }else d.showModal()
 return {d,cap,body,close}
}
export function menu(){
 const {body,close,d}=panel('Menu','palette'),input=textBox('Search tools and objects…'),list=div('commands')
 const first=['today','food','move','calendar','day','journal','quick','assistant','meals','pantry','pets','book','settings','focus','passport','quest','blueprint','help']
 const rank=(id:string)=>first.includes(id)?first.indexOf(id):first.length
 const commands=features.slice().sort((a,b)=>rank(a.id)-rank(b.id))
 const draw=()=>{
  const q=input.value.toLowerCase().trim()
  if(['sudo','gravity off','gravity on','xyzzy'].includes(q)){list.replaceChildren(btn('Run '+q,()=>{close();open(q)},'command','↳  '+q));return}
  list.replaceChildren()
  if(!q)list.append(div('navshortcuts',btn('Show all objects',()=>{close();ui.overview()},'',icon('grid',17),'All objects'),btn('Return to centre',()=>{close();ui.home()},'',icon('center',17),'Centre')))
  for(const f of commands)if((f.id+' '+f.label+' '+f.purpose).toLowerCase().includes(q))
   list.append(btn(f.label,()=>{close();open(f.id)},'command',f.label,mono(f.command.toUpperCase()||f.anchor),icon('open',14)))
  scenes.forEach((s,i)=>{if(q&&s.toLowerCase().includes(q))list.append(btn('Find '+s,()=>{close();ui.go(i)},'command','Find '+s,icon('center')))})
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
 body.append(div('findbox',icon('search',18),input),list);draw();input.focus()
}
