'use strict'
const map=$('#map'),island=$('#island'),model=$('#model'),canvas=$('#world'),poster=$('#poster')
const pins=[...document.querySelectorAll('.pin')],walker=$('#walker'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(t,a,b)=>Math.min(b,Math.max(a,t))
let drawTown,loading=false,unavailable=false,baseW,midX,midY,frame,roomOrigin
let orbitStep=0,flight=0,entering=false,walkFrame,routeIndex=0,traveller=[0,-7.66,.78]
let current={x:0,y:0,z:1,a:0,p:0},goal={...current},flat=0,prevStamp=0,slowFrames=0
const lite=()=>!!(state.lite||motion.matches||navigator.connection?.saveData||navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2)
const dynamic=()=>!!drawTown&&!lite()&&!unavailable
const focusLabel=$('.dock button[aria-label=Focus]')
focusLabel.lastChild.remove();focusLabel.insertAdjacentHTML('beforeend','<span id="counter">Focus</span>')
function project([x,y,z],a=current.a,p=current.p){
 const c=Math.cos(a),s=Math.sin(a),b=38*Math.PI/180-p
 return [x*c-y*s,-((x*s+y*c)*Math.sin(b)+(z-1.52)*Math.cos(b))]
}
function layout(){
 midX=innerWidth/2;midY=innerHeight/2+(innerWidth<=760&&innerHeight>650?6:-16)
 baseW=Math.min(innerWidth*(innerWidth<520?1.34:innerWidth<761?1.09:.949),innerHeight*(innerHeight<501?1.28:1.43))
 island.style.width=baseW+'px';island.style.left=midX+'px';island.style.top=midY+'px'
 if(drawTown)sizeSurface()
 bound();paint(true)
}
function sizeSurface(){let res=Math.min(2048,Math.ceil(baseW*Math.min(2,devicePixelRatio*1.23)/16)*16)
 if(canvas.width!==res){canvas.width=res;canvas.height=res*.625}}
function bound(){
 const mx=Math.max(65,baseW*goal.z*.44-innerWidth*.25),my=Math.max(48,baseW*goal.z*.283-innerHeight*.16)
 goal.x=clamp(goal.x,-mx,mx);goal.y=clamp(goal.y,-my,my)
}
function anchor(node,pos){
 const [x,y]=project(pos)
 node.style.left=(50+x*100/32)+'%';node.style.top=(50+y*5)+'%'
}
function paint(redraw){
 const s=current.z
 island.style.transform=`translate3d(${current.x-baseW/2}px,${current.y-baseW*.3125}px,0)`
 model.style.transform=$('#shallows').style.transform=$('#markers').style.transform=`scale(${s})`
 if(!dynamic())current.a=current.p=0
 const live=dynamic()&&(Math.abs(current.a)+Math.abs(current.p)>.001)
 if(live&&redraw)drawTown(current.a,current.p)
 model.classList.toggle('live',live)
 pins.forEach((el,i)=>{
  anchor(el,venues[i][2]);el.style.transform='translate(-50%,-100%) scale('+1/s+')'
 })
 const [u,v]=project(traveller)
 walker.style.left=(50+u*s*100/32)+'%';walker.style.top=(50+v*s*5)+'%'
 walker.style.setProperty('--size',Math.min(1.8,s))
 $('#drift').style.transform=`translate(${current.x*.09-current.a*110}px,${current.y*.08+current.p*180}px)`
}
function animate(now){
 frame=0
 let again=false,redraw=false
 const dt=now-prevStamp
 prevStamp=now
 const k=lite()?1:1-Math.exp(-clamp(dt||16,8,33)/(entering?95:60))
 for(const f in goal){
  const delta=goal[f]-current[f]
  if(delta&&(f==='a'||f==='p'))redraw=true
  current[f]+=delta*k
  if(Math.abs(goal[f]-current[f])<(f==='x'||f==='y'?.23:.00045))current[f]=goal[f];else again=true
 }
 if(redraw&&dynamic()){
  slowFrames=dt>60&&dt<450?slowFrames+1:Math.max(0,slowFrames-1)
  if(slowFrames>7){unavailable=true;goal.a=goal.p=0;$('#orbit').hidden=true}
 }
 paint(redraw)
 if(again)wake()
}
function wake(){if(!frame)frame=requestAnimationFrame(animate)}
function zoomBy(amount,x=midX,y=midY){
 const before=goal.z
 goal.z=clamp(before*amount,.88,2.75)
 goal.x=x-midX-(x-midX-goal.x)*goal.z/before
 goal.y=y-midY-(y-midY-goal.y)*goal.z/before
 bound();wake()
}
function rotateMap(){
 if(!dynamic()){toast('3D rotation is unavailable in this view');return}
 orbitStep=(orbitStep+1)%3;goal.a=[0,-.24,.24][orbitStep];goal.p=0;wake()
}
function resetView(){
 roomOrigin=null;orbitStep=0;goal={x:0,y:0,z:1,a:0,p:0};wake()
}
function leaveVenue(){
 clearTimeout(flight);entering=false
 if(roomOrigin){goal=roomOrigin;roomOrigin=null;bound();wake()}
}
function visit(i){
 clearTimeout(flight)
 if(!roomOrigin)roomOrigin={...goal}
 const [x,y]=project(venues[i][2],0,0)
 goal={x:-x*baseW*1.67/32,y:-(y+1.6)*baseW*1.67/32,z:1.67,a:0,p:0}
 entering=true
 if(!lite())wake()
 const open=()=>{entering=false;venue(i)}
 if(dlg.open||lite())open();else flight=setTimeout(open,315)
}
function pip(){
 const hat=state.hat===2?'<path fill="#b69be2" d="M8 15Q14 -4 38 10L36 17Z"/>':state.hat===1?'<circle cx="35" cy="12" r="7" fill="#ff9d96"/><circle cx="35" cy="12" r="3" fill="#fff6a5"/>':'<path fill="none" stroke-width="4" d="M6 23Q3 3 24 3Q45 3 42 23"/><rect x="2" y="16" width="8" height="14" rx="4" fill="#ae96df"/><rect x="38" y="16" width="8" height="14" rx="4" fill="#ae96df"/>'
 walker.innerHTML=`<svg viewBox="0 0 48 53" stroke="#57392f" stroke-width="1.9" fill="#fff9e7"><ellipse cx="24" cy="48" rx="15" ry="3" stroke="none" fill="#38211455"/><rect x="12" y="25" width="24" height="22" rx="9"/><path fill="#ed7038" d="M12 31L35 31L34 40H14Z"/><path d="M7 18L10 6L19 11H29L38 6L41 18Q47 34 24 34Q1 34 7 18Z"/><path stroke-width="3" stroke-linecap="round" d="M17 21V23M31 21V23"/><path stroke-width="1.4" d="M21 25Q24 29 27 25"/>${hat}</svg>`
}
const paths=[[0,-7.66],[0,-6.65],[3.77,-6.35],[3.89,-3.31],[2.34,-1.68],[1.68,.45],[-1.26,.64],[-3.81,-.59],[-3.82,-3.37],[-4.12,-6.21],[-2.58,-6.56],[0,-6.65]]
function walk(x,y){
 let dest=0,min=Infinity
 paths.forEach(([a,b],i)=>{
  const [dx,dy]=project([a,b,.78]),dd=Math.hypot(dx-x,dy-y)
  if(dd<min){min=dd;dest=i}
 })
 if(min>4.1){toast('Tap a path to move Pip');return}
 cancelAnimationFrame(walkFrame)
 if(dest===routeIndex&&Math.hypot(x-project(traveller)[0],y-project(traveller)[1])<.83){mail();return}
 let last=performance.now();walker.classList.add('walk')
 function step(now){
  const i=routeIndex===dest?dest:routeIndex+Math.sign(dest-routeIndex)
  const [a,b]=paths[i],l=Math.hypot(a-traveller[0],b-traveller[1])
  const m=lite()?1:Math.min(1,(now-last)*.012/(l||.001));last=now
  traveller[0]+=(a-traveller[0])*m;traveller[1]+=(b-traveller[1])*m
  if(m===1)routeIndex=i
  paint(false)
  if(routeIndex===dest&&m===1)walker.classList.remove('walk')
  else walkFrame=requestAnimationFrame(step)
 }
 walkFrame=requestAnimationFrame(step)
}
function tap(x,y){
 x=(x-midX-current.x)*32/baseW/current.z;y=(y-midY-current.y)*32/baseW/current.z
 let best=-1,d=Infinity
 for(let i=0;i<6;i++){
  const [u,v]=project(venues[i][2]),gap=Math.hypot((u-x)/(i===2?1.12:2.35),(v+1.65-y)/(i===2?2.82:1.64))
  if(gap<1&&gap<d){best=i;d=gap}
 }
 if(best!==-1)visit(best);else walk(x,y)
}
const pointers=new Map()
let drag=false,down
function dist(){let [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
map.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||entering)return
 map.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size===1){drag=false;down=[e.clientX,e.clientY]}else drag=true
}
map.onpointermove=e=>{
 if(entering||dlg.open)return
 const x=e.clientX,y=e.clientY,start=pointers.get(e.pointerId)
 if(!start){
  if(e.pointerType==='mouse'&&dynamic()&&!orbitStep&&!pointers.size){
   goal.a=(x/innerWidth-.5)*.061;goal.p=(y/innerHeight-.5)*.031;wake()
  }
  return
 }
 if(!drag&&Math.hypot(down[0]-x,down[1]-y)<5)return
 drag=true;map.classList.add('drag')
 const distance=pointers.size===2?dist():0
 pointers.set(e.pointerId,[x,y])
 if(distance){const [a,b]=[...pointers.values()];zoomBy(dist()/distance,(a[0]+b[0])/2,(a[1]+b[1])/2)}
 else if(e.shiftKey&&dynamic()){goal.a=clamp(goal.a+(x-start[0])*.003,-.27,.27);orbitStep=1;wake()}
 else{goal.x+=x-start[0];goal.y+=y-start[1];bound();wake()}
}
map.onpointerup=map.onpointercancel=e=>{
 if(!pointers.delete(e.pointerId))return
 if(!pointers.size){map.classList.remove('drag');if(!drag&&e.type==='pointerup')tap(e.clientX,e.clientY)}
}
map.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return
 e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?15:1),-140,140)*.0018),e.clientX,e.clientY)
},{passive:false})
document.addEventListener('keydown',e=>{
 const key=e.key.toLowerCase()
 if((e.metaKey||e.ctrlKey)&&key==='k'&&!dlg.open){e.preventDefault();palette();return}
 if(dlg.open||e.ctrlKey||e.metaKey||e.altKey)return
 const action={'/':palette,'?':guide,'d':()=>route(),j:journal,l:low,h:()=>support(),f:focusRoom,r:rotateMap,'0':resetView,'=':()=>zoomBy(1.25),'+':()=>zoomBy(1.25),'-':()=>zoomBy(.8),escape:leaveVenue}[key]
 if(action){e.preventDefault();action();return}
 if(key.startsWith('arrow')){e.preventDefault();goal.x+=key==='arrowleft'?85:key==='arrowright'?-85:0;goal.y+=key==='arrowup'?70:key==='arrowdown'?-70:0;bound();wake()}
})
function refreshMap(){
 pip();document.body.classList.toggle('still',lite())
 $('#orbit').hidden=!dynamic()
 if(lite()){goal.a=goal.p=0;orbitStep=0}
 if(!loading&&!lite()&&!unavailable&&!drawTown){
  loading=true
  const start=async()=>{
   if(lite()){loading=false;return}
   const art=new Image();art.src='assets/harbour.webp'
   try{
    await art.decode();poster.src=art.src
    sizeSurface()
    const {prepare}=await import('./renderer.js')
    drawTown=await prepare(canvas,art);$('#orbit').hidden=!dynamic()
   }catch{unavailable=true}
  }
  if('requestIdleCallback'in window)requestIdleCallback(start,{timeout:1500})
  else setTimeout(start,450)
 }
 wake()
}
function drift(){
 const gull=(x,y,w,r)=>`<svg class="gulls" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}px;rotate:${r}deg;animation-delay:-${r/6}s" viewBox="0 0 120 65"><g fill="#fffdfa"><path d="M0 20Q14 10 25 24Q33 8 53 15Q40 13 27 31Q13 19 0 20"/><path d="M73 11Q87 5 93 16Q102 5 119 12Q101 11 93 22Q82 11 73 11M37 53Q49 47 55 55Q63 46 75 50Q63 51 55 61Q48 53 37 53"/></g></svg>`
 $('#drift').innerHTML=gull(77,18,86,18)+gull(12,67,62,-19)+gull(41,6,54,11)+Array.from({length:66},(_,j)=>`<i class="spark" style="left:${j*71.8%100}%;top:${j*41.23%100}%;width:${5+j%11}px;height:${7+j%13}px;animation-delay:-${j*.89}s"></i>`).join('')
}
canvas.addEventListener('webglcontextlost',()=>{unavailable=true;goal.a=goal.p=0;refreshMap()})
window.addEventListener('resize',layout)
motion.addEventListener('change',refreshMap)
drift();layout();render()
for(const btn of document.querySelectorAll('.dock .add,#music .disc')){
 btn.addEventListener('pointermove',e=>{
  if(lite()||e.pointerType!=='mouse')return
  const box=btn.getBoundingClientRect()
  btn.style.translate=(e.clientX-box.left-box.width/2)*.17+'px '+(e.clientY-box.top-box.height/2)*.17+'px'
 })
 btn.addEventListener('pointerleave',()=>{btn.style.translate=''})
}
