import {el,btn,div,say,row,mono} from './kit.ts'
import {icon} from './icons.ts'
import type {Ink} from '../domain/health.ts'
// Normalized vectors are resolution independent. Canvas is only the display surface.
export function pencil(surface:HTMLElement,strokes:Ink[],changed:()=>void){
 const canvas=el('canvas','inkCanvas')
 canvas.setAttribute('aria-label','Page drawing. Choose Pen, then use Apple Pencil, a finger or a mouse.')
 surface.append(canvas)
 const palette=['#354363','#3e6a6c','#985268','#8674a7','#bb803a','#36333c']
 let tone=0,width=2.8,enabled=false,active=-1,count=strokes.reduce((n,s)=>n+s.points.length,0)
 const removed:Ink[]=[],paint=canvas.getContext('2d')!
 const limit=83000
 function segment(a:number[],b:number[],stroke:Ink){
  const c=paint,w=canvas.width,h=canvas.height
  c.lineCap='round';c.strokeStyle=c.fillStyle=palette[stroke.tone]
  c.lineWidth=stroke.width*(.35+1.25*b[2])*w/410
  c.beginPath()
  if(a===b){c.arc(a[0]*w,a[1]*h,c.lineWidth/2,0,Math.PI*2);c.fill();return}
  c.moveTo(a[0]*w,a[1]*h);c.lineTo(b[0]*w,b[1]*h);c.stroke()
 }
 function draw(){
  canvas.width=1120;canvas.height=Math.max(300,Math.round(1120*(surface.offsetHeight||320)/(surface.offsetWidth||410)))
  for(const s of strokes)s.points.forEach((p,i)=>segment(s.points[i-1]??p,p,s))
 }
 function sample(e:PointerEvent){
  const stroke=strokes.at(-1)
  if(!stroke||e.pointerId!==active||stroke.points.length>=4000||count>=limit)return
  const r=canvas.getBoundingClientRect()
  const pt=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,e.pressure||.42].map(x=>Math.max(0,Math.min(1,Math.round(x*4000)/4000)))
  segment(stroke.points.at(-1)??pt,pt,stroke);stroke.points.push(pt);count++
 }
 canvas.onpointerdown=e=>{
  if(!enabled||active!==-1||e.button!==0)return
  if(strokes.length>=850||count>=limit)return say('Start a new page for more ink.')
  e.preventDefault();canvas.setPointerCapture(e.pointerId);active=e.pointerId;removed.length=0
  strokes.push({width,tone,points:[]});sample(e);changed()
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==active)return
  const list=e.getCoalescedEvents?.()??[]
  if(list.length)list.forEach(sample);else sample(e)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===active)active=-1}
 const toolbar=div('inkTools'),swatches=div('inkColours')
 const toggle=btn('Pen',()=>{
  enabled=!enabled;surface.classList.toggle('inkActive',enabled)
  toggle.setAttribute('aria-pressed',String(enabled));toolbar.hidden=!enabled
 },'bookkey',icon('pencil',16),'Pen')
 toggle.setAttribute('aria-pressed','false')
 const palettePaint=()=>{
  swatches.replaceChildren(...palette.map((c,i)=>{
   const b=btn(['Indigo','Jade','Rose','Lavender','Ochre','Graphite'][i]+' ink',()=>{tone=i;palettePaint()},'swatch','')
   b.style.backgroundColor=c;b.setAttribute('aria-pressed',String(i===tone));return b
  }))
 }
 palettePaint()
 const size=el('input');size.type='range';size.min='1';size.max='9';size.step='.2';size.value=String(width)
 size.setAttribute('aria-label','Pen width');size.oninput=()=>width=Number(size.value)
 function edit(undo:boolean){
  if(active!==-1)return
  const out=undo?strokes:removed,into=undo?removed:strokes
  const s=out.pop();if(s){into.push(s);count+=s.points.length*(undo?-1:1);draw();changed()}
 }
 toolbar.append(swatches,size,btn('Undo ink',()=>edit(true),'','↶'),btn('Redo ink',()=>edit(false),'','↷'))
 toolbar.hidden=true
 requestAnimationFrame(draw)
 return {toolbar,toggle}
}
