import {icon,objectPath} from './icons.ts'
import {btn,el,div,pic} from './kit.ts'
import {still,db,ui,open} from './shell.ts'
import {renderer,type Pose} from '../rendering/mesh.ts'

const pi=Math.PI
const keyNames=['Food','Mood','Movement','Water','Sleep','Body','Journal','Calendar','Logbook','Fold','Voice','Stop']
type Rig=NonNullable<Awaited<ReturnType<typeof renderer>>>
export function mountViewer(host:HTMLElement,name:string,owner:HTMLDialogElement){
 const phone=name==='phone',book=name==='journal'&&owner.classList.contains('diary'),clock=name==='organizer'
 const fallback=pic(objectPath(name),'modelstill')
 const canvas=el('canvas','liveMesh')
 canvas.setAttribute('aria-label','3D '+name+'. Drag to rotate or use the arrow keys.')
 canvas.setAttribute('role','img');canvas.tabIndex=0
 const box=div('viewport',fallback,canvas),controls=div('viewkeys')
 const pet=['bunny','pup','bear'].includes(name)
 const hint=el('span','rotatehint','Drag to rotate')
 host.replaceChildren(box,controls)
 let dead=false,rig:Rig|undefined,req=0,clockId=0,drag=false,down=false,sx=0,sy=0
 let baseX=0,baseY=0,serial=0
 const start=phone?0:book?-.28:pet?-.17:-.24,tilt=phone?0:book?.19:.13
 const state:Pose={yaw:start,pitch:tilt,fold:phone?pi:0,key:0,bow:db.data.pet?.bow??true,finish:db.data.caseColor??0}
 const normal=()=>{state.yaw=start;state.pitch=tilt}
 const fire=(n:number)=>owner.dispatchEvent(new CustomEvent('device',{detail:n}))
 const screen=()=>phone?(owner.dataset.screen||'Hello!'):ui.inFocus?ui.focus:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
 const hit:HTMLButtonElement[]=[]
 const keys=phone?[
  ...keyNames.map((name,i)=>({x:(i%3-1)*.66,y:-1.19-Math.floor(i/3)*.409,z:.42,k:10+i,name:'Key '+'123456789*0#'[i]+' · '+name,w:.6,h:.375})),
  ...['Previous date','Next date','Open logbook','Voice recorder','Stop recording'].map((n,i)=>({x:[-.762,.762,-.762,0,.762][i],y:[-.304,-.304,-.676,-.49,-.676][i],z:.455,k:22+i,name:n,w:.53,h:i===3?.54:.3}))
 ]:clock?['My day','Record','Focus'].map((n,i)=>({x:(i-1)*1.03,y:i===1?-1.863:-1.755,z:.67,k:30+i,name:n+' key',w:.72,h:.7})):[]
 function paint(){
  if(dead||!rig)return
  state.bow=owner.dataset.bow?owner.dataset.bow==='on':db.data.pet?.bow??true;state.finish=db.data.caseColor??0
  const span=rig.draw(state,screen())
  const co=Math.cos(state.yaw),si=Math.sin(state.yaw),a=Math.cos(state.pitch),b=Math.sin(state.pitch)
  keys.forEach(({x,y,z,w,h},i)=>{
   const t=hit[i]
   t.hidden=state.fold>.08||co*a<.58
   if(!t.hidden)Object.assign(t.style,{left:(.5+(co*x+si*z)/span)*100+'%',top:(.5-(a*y-b*(co*z-si*x))/span)*100+'%',width:w*100/span+'%',height:h*100/span+'%'})
  })
 }
 function animate(ms:number,fn:(t:number)=>void,finish?:()=>void){
  const ticket=++serial,t0=performance.now()
  function frame(){
   if(dead||serial!==ticket)return
   const t=still()?1:Math.min(1,(performance.now()-t0)/ms)
   fn(t*t*(3-2*t));paint()
   if(t<1)req=requestAnimationFrame(frame);else finish?.()
  }
  frame()
 }
 let target=phone?pi:0
 function hinge(fold:number,then?:()=>void){
  target=fold
  const from=state.fold,x=state.yaw,y=state.pitch
  const run=(t:number)=>{state.fold=from+(fold-from)*t;state.yaw=x*(1-t);state.pitch=y*(1-t)}
  if(!rig){run(1);then?.()}else animate(690,run,then)
  if(phone){
   const title=fold?'Flip open':'Fold phone'
   flip.replaceChildren(icon('down',16),title);flip.setAttribute('aria-label',title)
   owner.dataset.fold=fold?'closed':'open'
  }
 }
 const flip=btn('Flip open',()=>hinge(target?0:pi),'foldbtn')
 function handle(k:number){
  if(drag){drag=false;return}
  state.key=k;paint()
  setTimeout(()=>{state.key=0;paint()},135)
  if(k===19)hinge(pi)
  else if(k===30&&owner.ariaLabel==='My day')open('calendar')
  else if(k>=30)open(['day','quick','focus'][k-30])
  else fire(k)
 }
 for(const k of keys){
  const t=btn(k.name,()=>handle(k.k),'keyhit','');t.title=k.name;t.hidden=true
  hit.push(t);box.append(t)
 }
 const rotate=(by:number)=>{serial++;state.yaw+=by;paint()}
 const reset=()=>{serial++;normal();state.fold=target;paint()}
 controls.append(btn('Rotate left',()=>rotate(-pi/6),'turn','↶'),hint,btn('Rotate right',()=>rotate(pi/6),'turn','↷'),btn('Reset view',reset,'turn',icon('center',17)))
 if(phone){controls.append(flip);hinge(pi)}
 function bookOpen(){hinge(pi,()=>fire(100))}
 if(book)controls.append(btn('Open journal',bookOpen,'foldbtn','Open journal',icon('open',16)))
 const command=(e:Event)=>{
  const s=(e as CustomEvent<string>).detail
  if(s==='open'&&(!phone||target))phone?hinge(0):bookOpen()
  if(s==='close')hinge(book?0:pi)
  if(s==='play')animate(930,t=>{state.yaw=start+2*pi*t;state.pitch=tilt-.41*Math.sin(t*pi)})
  if(s==='nap')animate(780,t=>{state.yaw=start+.3*t;state.pitch=tilt+.43*t})
  if(s==='refresh')paint()
 }
 owner.addEventListener('pose',command)
 box.onpointerdown=e=>{
  if(e.button!==0)return
  sx=e.clientX;sy=e.clientY;baseX=state.yaw;baseY=state.pitch;down=true;drag=false
 }
 box.onpointermove=e=>{
  if(!down||!rig)return
  if(Math.hypot(e.clientX-sx,e.clientY-sy)<5&&!drag)return
  if(!drag){box.setPointerCapture(e.pointerId);drag=true;serial++;state.fold=target}
  state.yaw=baseX+(e.clientX-sx)*.015
  state.pitch=baseY+(e.clientY-sy)*.012
  paint()
 }
 box.onpointerup=box.onpointercancel=()=>{down=false;setTimeout(()=>{if(!down)drag=false},0)}
 box.onclick=e=>{
  if(drag||(e.target as Element).closest('button'))return
  if(phone&&target)hinge(0)
  else if(book)bookOpen()
  else if(pet)fire(101)
  else if(clock)fire(102)
 }
 canvas.onkeydown=e=>{
  const i=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','Enter'].indexOf(e.key)
  if(i===-1)return
  e.preventDefault();e.stopPropagation()
  if(i<2)rotate(i?pi/9:-pi/9)
  else if(i<4){state.pitch+=i===2?.21:-.21;paint()}
  else if(i===4)reset()
  else if(phone)hinge(target?0:pi)
  else if(book)bookOpen()
 }
 const observer=new ResizeObserver(paint);observer.observe(box)
 function flat(){
  if(dead)return
  host.dataset.mode='still'
  controls.querySelectorAll('.turn,.rotatehint').forEach(n=>n.remove())
  if(phone){flip.remove();owner.dataset.fold='open'}
  canvas.hidden=true;fallback.hidden=false
  for(const key of hit)key.hidden=true
 }
 canvas.addEventListener('webglcontextlost',flat)
 if(db.data.lite)flat()
 else void renderer(canvas,name).then(r=>{
  if(!r||dead){r?.dispose();flat();return}
  rig=r;paint();host.dataset.mode='3d';fallback.hidden=true
  if(clock)clockId=window.setInterval(paint,1000)
 }).catch(e=>{console.warn('3D unavailable',e?.message);flat()})
 return ()=>{
  dead=true;observer.disconnect();clearInterval(clockId);cancelAnimationFrame(req)
  owner.removeEventListener('pose',command);rig?.dispose()
 }
}
