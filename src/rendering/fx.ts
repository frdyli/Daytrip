import {workerURL} from './policy.ts'
import {Quality,World} from '../simulation/machine.ts'
type Status={worker:string;trace:string[];crash:()=>void}
export function effects(main:HTMLElement,night:HTMLElement,w:World,q:Quality,still:()=>boolean,s:Status){
 let worker:Worker|undefined,layer:HTMLCanvasElement|undefined,busy=false,blocked=false,last=0,prev='',retries=0
 const field=document.createElement('div');field.className='weather';field.setAttribute('aria-hidden','true');main.prepend(field)
 const trace=(msg:string)=>{s.worker=msg;s.trace.push(msg);if(s.trace.length>18)s.trace.shift()}
 function stop(){worker?.terminate();layer?.remove();worker=undefined;busy=false}
 function failed(){
  stop();trace('CSS fallback');blocked=true
  if(++retries<=2)setTimeout(()=>{blocked=false;trace('Retry ready')},2200)
 }
 function start(){
  if(!('Worker' in window)||!('transferControlToOffscreen' in HTMLCanvasElement.prototype)){blocked=true;trace('CSS only');return}
  try{
   layer=document.createElement('canvas')
   const ratio=Math.min(devicePixelRatio,2)*.65
   layer.width=Math.min(1680,Math.round(innerWidth*ratio));layer.height=Math.min(1300,Math.round(innerHeight*ratio))
   layer.className='lights';night.prepend(layer)
   const surface=layer.transferControlToOffscreen()
   worker=new Worker(workerURL('lights'),{type:'module'})
   worker.onerror=e=>{e.preventDefault();failed()}
   worker.onmessage=e=>{if(e.data==='lost')failed();else if(e.data==='painted')busy=false;else trace(e.data)}
   trace('Start · '+surface.width+'×'+surface.height)
   busy=true;worker.postMessage({surface,seconds:w.time,light:0},[surface])
  }catch{failed()}
 }
 s.crash=()=>{
  if(!worker){blocked=false;start()}
  if(worker)worker.postMessage({fail:true});else failed()
 }
 function weather(mode:string){
  const k=mode+q.tier+still()
  if(prev===k)return
  prev=k;field.replaceChildren();field.className='weather '+mode
  main.dataset.quality=q.label
  if(still()||!q.tier||mode==='clear')return
  for(let i=0;i<q.tier*14;i++){
   const n=document.createElement('i')
   n.style.left=((i*31.17)%100)+'%';n.style.animationDelay=-(i%13)+'s';n.style.animationDuration=(mode==='rain'?1.1+i%2:7+i%6)+'s';field.append(n)
  }
 }
 return (t:number,mode:string)=>{
  weather(mode)
  if(still()||!q.tier){if(worker){stop();trace('Calm · CSS')}return}
  if(w.target!==4||blocked||busy||t-last<(q.tier===2?32:62))return
  last=t
  if(!worker)start()
  else{busy=true;worker.postMessage({seconds:w.time,light:(1-Math.cos(w.time*.72))*.22})}
 }
}
