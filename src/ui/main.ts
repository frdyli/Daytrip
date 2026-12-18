import {effects} from '../rendering/fx.ts'
import {workerURL} from '../rendering/policy.ts'
import {observe,rollover} from './tools.ts'
import './organize.ts'
import {features,scenes} from '../domain/registry.ts'
import {zoomLevel,wrap,type View} from '../simulation/machine.ts'
import {sound,tone,waves} from '../audio/sound.ts'
import {el,div,pic,btn,mono,say,report} from './kit.ts'
import {icon,objectPath} from './icons.ts'
import {db,world,quality,ui,still,pref,open,rescue,menu,tools,restored} from './shell.ts'

const toys=['arcade','quest','paint','thread','disc','chord','tide','tv','phone','sudo','gravity off','gravity on','xyzzy']
async function souvenir(id:string){const game=await import('./play.ts');await game.find(id)}
for(const name of toys)tools[name]=async()=>{await import('./play.ts');return tools[name]()}
for(const id of ['learn','blueprint'])tools[id]=async()=>{const lab=await import('./blueprint.ts');lab.blueprint(id==='learn'?'Learning lab':'Atlas')}

const main=document.querySelector('main')!,field=div('field'),plane=div('plane'),fxSurface=div('atmosphere')
field.setAttribute('aria-label','Objects · drag to explore or use arrow keys')
field.setAttribute('role','region')
const displayDate=el('span','stamp'),time=el('span','dialtime'),action=el('span','dialaction')
const display=btn('Open my day',()=>inspect('day'),'display',div('lcdhead',displayDate,el('i','battery')),time,action)
const device=div('handheld',pic(objectPath('organizer'),'deviceart'),display)
const choices=[['day','Plan'],['quick','Record'],['focus','Focus']]
for(const [i,[id,name]] of choices.entries()){
 const b=btn(name+' on organizer',()=>inspect(id),'hardware k'+i,'')
 b.title=name;device.append(b)
}
device.append(btn('Change case',()=>open('style'),'casekey',''))
let previousTime=''
function showTime(){
 const now=new Date(),active=ui.inFocus
 const mark=active?ui.focus:now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false})
 if(previousTime===mark+active+now.getDate())return
 previousTime=mark+active+now.getDate()
 displayDate.textContent=active?'FOCUS TIMER':now.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).toUpperCase()
 time.textContent=mark
 display.classList.toggle('timing',active)
 action.replaceChildren(active?'Open timer':'My day',icon('open',12))
 const label=active?'Open timer':'Open my day'
 display.setAttribute('aria-label',label)
 display.onclick=()=>{tone();inspect(active?'focus':'day')}
}
const logo=btn('Daytrip home',()=>ui.home(),'logo',pic(objectPath('spark')),'Daytrip')
const music=btn('Sound',()=>{sound.on=!sound.on;if(!sound.on)waves(false);else tone();ui.refresh()},'utility')
const theme=btn('Change theme',async()=>{
 const mode=lighting()==='night'?'day':'night'
 await db.commit({type:'set',key:'light',value:mode},'settings')
},'utility')
const menuKey=btn('Menu',menu,'menukey','Menu',icon('menu',18))
const top=el('header','',el('h1','',logo),div('utils',music,theme,menuKey))
const pins=div('pins')
const dock=el('nav','dock')
dock.setAttribute('aria-label','Daily tools')
for(const [name,id,svg] of [['Today','day','today'],['Logbook','book','book'],['Record','quick','plus'],['Meals','meals','meals'],['Explore','map','grid']]){
 const b=btn(name,()=>id==='map'?ui.overview():open(id),'dockitem '+id,icon(svg,19),el('span','',name))
 dock.append(b)
}
const zoom=(direction:number)=>world.zoom(world.target.z*(direction>0?1.26:1/1.26),0,0,still())
const home=btn('Centre on organizer',()=>ui.home(),'tiny',icon('center',19))
const zoomOut=btn('Zoom out',()=>zoom(-1),'tiny',icon('minus',17)),zoomIn=btn('Zoom in',()=>zoom(1),'tiny',icon('plus',17))
const zooms=div('zooms',zoomOut,home,zoomIn)
const foot=el('footer','',rescue(),dock,zooms)
const hint=btn('How to explore',()=>open('help'),'how',icon('move',14),el('span','','Drag to explore'))
const returnKey=btn('Back to centre',()=>ui.home(),'centrekey',icon('center',16),'Centre')
returnKey.hidden=true
field.append(plane,pins);main.append(fxSurface,field,top,hint,returnKey,foot)
const item=(id:string,art:string,label:string,x:number,y:number,size:number,altX=x,altY=y)=>({id,art,label,x,y,size,altX,altY})
// Open plane. Home objects and distant objects share the same coordinate space.
const items=[
 item('day','organizer','My day',0,0,1),
 item('journal','journal','Journal',-.277,-.26,.89,-.257,-.351),
 item('focus','headphones','Focus',.269,-.252,.9,.247,-.351),
 item('phone','phone','Check in',-.26,.23,.85,-.248,.291),
 item('disc','disc','Mixtape',.272,.227,.786,.249,.293),
 item('meals','calendar','Meal planner',-.773,-.292,1.05,-.78,-.215),
 item('mail','letter','Letters',-.781,.282,1.04,-.781,.219),
 item('passport','camera','Passport',-.394,.758,1.02),
 item('paint','pencils','Doodle',0,.765,.99),
 item('blueprint','laptop','Blueprint',.391,.753,1.055),
 item('arcade','game','Star ferry',.765,.28,1.01,.765,.232),
 item('radio','stereo','Radio',.77,-.29,1.1,.77,-.245),
 item('tape','tape','Loop studio',.399,-.751,.998),
 item('quiet','moon','Quiet space',0,-.759,.94),
 item('quest','charm','Side quests',-.393,-.753,.91)
]
const nodes=items.map((it,i)=>{
 const tag=el('span','objectname',it.label,icon('open',13))
 const control=i===0?device:btn(it.label,()=>inspect(it.id),'product',pic(objectPath(it.art),'render'),tag)
 const holder=div('object obj-'+it.art,control)
 holder.dataset.id=it.id
 plane.append(holder)
 return {...it,control,holder,tag,X:it.x,Y:it.y,px:0}
})
const sparkles=[[-.167,-.265,43],[.159,.179,32],[-.188,.11,16],[.182,-.204,15],[.568,.414,38],[-.56,.402,43],[.582,-.52,27],[-.629,-.38,26]].map(([x,y,size])=>{
 const star=pic(objectPath('spark'),'spark');pins.append(star);return {x,y,size,star}
})
let W=0,H=0,cy=0,spanX=0,spanY=0,upper=0,lower=0,portrait=false,dirty=true,active='',prior:View|undefined
const aim=(id:string)=>nodes.find(n=>n.id===id)??nodes[0]
function measure(){
 W=main.clientWidth;H=main.clientHeight;portrait=W/H<.96||(W<695&&W/H<1.18)
 main.classList.toggle('portrait',portrait)
 upper=top.getBoundingClientRect().bottom
 lower=dock.getBoundingClientRect().top
 const usable=Math.max(lower-upper-(portrait?27:16),130)
 cy=(upper+lower)*.5-(portrait?2:6)
 spanX=Math.min(W,portrait?H*.82:H*1.902)
 spanY=Math.min(usable,portrait?W*1.83:W*.74)
 const large=portrait?Math.min(spanX*.682,spanY*.406):Math.min(spanX*.363,spanY*.748)
 const side=portrait?Math.min(spanX*.406,spanY*.253):Math.min(spanX*.207,spanY*.361)
 for(const n of nodes){
  n.X=portrait?n.altX:n.x;n.Y=portrait?n.altY:n.y
  n.px=n.id==='day'?large:side*n.size
  n.holder.style.width=n.px+'px'
 }
 dirty=true
 if(active){
  if(portrait||W<=910||still()){
   delete plane.dataset.active;main.classList.remove('inspecting')
   if(prior)world.set(prior.x,prior.y,prior.z,true)
  }else showObject(aim(active))
 }
}
function showObject(n:typeof nodes[number]){
 const target=Math.min(2.65,Math.min(W*.37,H*.56)/n.px)
 if(!portrait&&W>910&&!still()){
  main.classList.add('inspecting')
  world.set(n.X+Math.min(265,W*.2)/target/spanX,n.Y,target,false,true)
  plane.dataset.active=n.id
  n.holder.classList.add('featured')
 }
}
function inspect(id:string){
 if(dragging||performance.now()<blockClick)return
 if(id!=='quick'&&!prior){
  const n=aim(id);active=n.id;prior={...world.now}
  showObject(n);dirty=true
 }
 open(id)
}
ui.restore=()=>{
 if(!prior)return
 const v=prior
 prior=undefined;active='';delete plane.dataset.active;main.classList.remove('inspecting')
 for(const n of nodes)n.holder.classList.remove('featured')
 world.set(v.x,v.y,v.z,still());dirty=true
}
ui.home=()=>{ui.restore();world.home(still());dirty=true}
ui.overview=()=>{
 ui.restore()
 if(world.target.z<.59)ui.home()
 else{world.set(0,0,.493,still());dirty=true}
}
ui.go=i=>{
 ui.restore()
 const n=aim(['day','passport','radio','arcade','quiet'][i])
 world.set(n.X,n.Y,1,still());dirty=true
}
let previous:View={x:0,y:0,z:0}
function draw(v:View){
 if(!dirty&&v.x===previous.x&&v.y===previous.y&&v.z===previous.z)return
 previous=v;dirty=false
 const overview=v.z<.645
 const shift=portrait?Math.min(31,Math.max(0,cy-spanY*.43-upper-7))*Math.max(0,Math.min(1,(1-v.z)*2)):0
 const extent=Math.max(Math.abs(wrap(v.x)),Math.abs(wrap(v.y)),Math.max(0,1-v.z))
 const reveal=Math.max(0,Math.min(1,(extent-.025)*7))
 main.classList.toggle('overview',overview)
 const moved=Math.abs(wrap(v.x))>.07||Math.abs(wrap(v.y))>.07||Math.abs(v.z-1)>.08
 hint.hidden=moved;returnKey.hidden=!moved
 zoomIn.disabled=v.z>=2.39;zoomOut.disabled=v.z<=.48
 const map=dock.querySelector('.map')!
 map.setAttribute('aria-pressed',String(overview))
 let best=10,closest='day'
 for(const n of nodes){
  const dx=wrap(n.X-v.x),dy=wrap(n.Y-v.y)
  const x=W*.5+dx*spanX*v.z,y=cy-shift+dy*spanY*v.z
  const score=Math.hypot(dx,dy)
  if(score<best){best=score;closest=n.id}
  const size=n.px*v.z
  const distant=Math.max(Math.abs(n.X),Math.abs(n.Y))>.5
  const distanceFade=distant?reveal:1
  const edge=Math.max(0,Math.min(1,(y-upper+size*.2)/(size*.52),(lower-y+size*.2)/(size*.52)))
  const alpha=active===n.id?1:edge*distanceFade
  const visible=alpha>0&&x>-size*.5&&x<W+size*.5
  n.holder.hidden=!visible
  n.holder.inert=!visible||alpha<.5||x<12||x>W-12||y<upper||y>lower
  if(!visible)continue
  n.control.style.opacity=String(alpha)
  n.tag.hidden=y+size*.5>lower-9||y<upper||x<22||x>W-22
  n.holder.style.transform='translate3d('+(x-n.px/2).toFixed(2)+'px,'+(y-n.px/2).toFixed(2)+'px,0) scale('+v.z.toFixed(4)+')'
  n.tag.style.transform='translate(-50%,0) scale('+(1/Math.pow(v.z,.76)).toFixed(3)+')'
 }
 world.scene=features.find(f=>f.id===closest)?.anchor??scenes[0]
 for(const n of sparkles){
  n.star.hidden=portrait||overview||(!moved&&Math.abs(n.x)>.5)
  if(n.star.hidden)continue
  const dx=wrap(n.x-v.x),dy=wrap(n.y-v.y)
  n.star.style.transform='translate3d('+(W*.5+dx*spanX*v.z-24)+'px,'+(cy-shift+dy*spanY*v.z-24)+'px,0) scale('+(v.z*n.size/48)+')'
 }
 field.style.backgroundPosition=(-v.x*spanX*v.z*.48)+'px '+(-v.y*spanY*v.z*.48)+'px'
}
function lighting(){
 const h=new Date().getHours(),s=db.data
 return s.light&&s.light!=='clock'?s.light:s.dark?'night':s.sunset?'sunset':h>=20||h<6?'night':h>=17?'sunset':'day'
}
let light=''
ui.refresh=()=>{
 light=lighting();document.body.dataset.light=light
 document.body.dataset.tint=String(db.data.decor??0)
 document.body.dataset.shell=String(db.data.caseColor??0)
 document.body.classList.toggle('lite',still())
 music.replaceChildren(icon(sound.on?'music':'mute',18),el('span','',sound.on?'Sound on':'Sound off'))
 music.setAttribute('aria-pressed',String(sound.on))
 theme.replaceChildren(icon(light==='night'?'sun':'moon',19))
 theme.title=light==='night'?'Use light mode':'Use charcoal mode'
 if(still()&&!active){const c=world.target;world.set(c.x,c.y,c.z,true)}
 dirty=true
}
const fx=effects(main,fxSurface,world,quality,still,ui)
let last=0,clockCheck=0
function loop(t:number){
 const dt=t-last;last=t
 if(!document.hidden){
  quality.add(dt);fx(t,db.data.weather??'clear')
  draw(world.advance(dt))
  if(t-clockCheck>=330){
   if(ui.inFocus)display.style.setProperty('--progress',String(ui.height*100)+'%')
   clockCheck=t;showTime()
   if(lighting()!==light)ui.refresh()
   if(world.quiet)fxSurface.style.setProperty('--wave',String(still()?0:.5+Math.cos(world.time*.72)*.5))
  }
 }
 requestAnimationFrame(loop)
}
const points=new Map<number,{x:number;y:number}>()
let dragging=false,blockClick=0,startX=0,startY=0,lastX=0,lastY=0,pinch=0
field.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 startX=lastX=e.clientX;startY=lastY=e.clientY
 if(points.size===2){const [a,b]=Array.from(points.values());pinch=Math.hypot(a.x-b.x,a.y-b.y);dragging=true}
})
field.addEventListener('pointermove',e=>{
 if(!points.has(e.pointerId))return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(!dragging&&Math.hypot(startX-e.clientX,startY-e.clientY)<6)return
 field.setPointerCapture(e.pointerId);dragging=true;field.classList.add('moving')
 if(points.size===2){
  const [a,b]=Array.from(points.values()),dist=Math.hypot(a.x-b.x,a.y-b.y)
  if(pinch)world.zoom(zoomLevel(world.now.z*dist/pinch),((a.x+b.x-W)/2)/spanX,((a.y+b.y)/2-cy)/spanY,true)
  pinch=dist
 }else world.drag((e.clientX-lastX)/spanX,(e.clientY-lastY)/spanY)
 lastX=e.clientX;lastY=e.clientY
})
for(const name of ['pointercancel','pointerup'] as const)window.addEventListener(name,e=>{
 if(!points.delete(e.pointerId))return
 pinch=0
 if(points.size){const n=Array.from(points.values())[0];lastX=n.x;lastY=n.y;return}
 if(dragging){blockClick=performance.now()+140;world.mode='idle'}
 dragging=false;field.classList.remove('moving')
})
field.addEventListener('click',e=>{if(performance.now()<blockClick){e.stopPropagation();e.preventDefault()}},true)
field.addEventListener('wheel',e=>{
 if(e.ctrlKey&&!e.deltaY)return
 e.preventDefault()
 if(e.ctrlKey||e.metaKey||e.shiftKey)world.zoom(world.target.z*Math.exp(-e.deltaY*.007),(e.clientX-W/2)/spanX,(e.clientY-cy)/spanY,still())
 else{
  const {x,y,z}=world.target,k=(e.deltaMode?17:1)/z
  world.set(x+e.deltaX*k/spanX,y+e.deltaY*k/spanY,z,still())
 }
},{passive:false})
let combo=''
window.addEventListener('keydown',e=>{
 if(e.isComposing)return
 const key=e.key.toLowerCase(),form=(e.target as HTMLElement).matches('input,textarea,select,[contenteditable]')
 if((e.ctrlKey||e.metaKey)&&key==='k'){e.preventDefault();if(!e.repeat)menu();return}
 if(e.ctrlKey||e.metaKey||(form&&!e.altKey))return
 const dialog=document.querySelector('dialog[open]')
 if(!dialog&&!form&&!e.repeat){
  combo=(combo+key.replace('arrow','')).slice(-40)
  if(combo.endsWith('upupdowndownleftrightleftrightba')){void souvenir('Pixel star').catch(report);open('sudo');return}
  if(combo.endsWith('leftrightleftrightb'))return
 }
 const f=features.find(f=>f.command===key)
 if(f&&(['h','g','l'].includes(key)||!dialog)){e.preventDefault();if(!e.repeat)open(f.id);return}
 if(dialog)return
 if(key==='escape'||key==='0'||key==='home')ui.home()
 if(key==='/'||key==='k'){e.preventDefault();menu()}
 if(key==='+'||key==='=')zoom(1)
 if(key==='-')zoom(-1)
 if(key==='e')ui.overview()
 const i=['arrowleft','arrowup','arrowright','arrowdown'].indexOf(key)
 if(i>=0){
  e.preventDefault()
  const {x,y,z}=world.target
  world.set(x+[-1,0,1,0][i]*.235/z,y+[0,-1,0,1][i]*.235/z,z,still())
 }
})
db.onChange=ui.refresh;pref.onchange=ui.refresh
window.addEventListener('resize',measure)
measure();showTime();ui.refresh();ui.home();draw(world.now);requestAnimationFrame(loop)
await restored;ui.refresh();observe();main.dataset.ready='true'
rollover().catch(()=>say('Please reopen My day'))
if(db.error)say(db.error)
if('serviceWorker' in navigator)navigator.serviceWorker.register(workerURL('cache')).catch(()=>say('Offline mode unavailable'))
