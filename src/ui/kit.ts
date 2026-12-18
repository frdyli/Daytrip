import {tone} from '../audio/sound.ts'
export type Click=()=>unknown
export function el<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',...nodes:(Node|string)[]){
 const n=document.createElement(tag);n.className=cls;n.append(...nodes);return n
}
export const div=(cls='',...c:(Node|string)[])=>el('div',cls,...c)
export const p=(...c:(Node|string)[])=>el('p','',...c)
export const h=(s:string)=>el('h3','',s)
export const mono=(s:string)=>el('span','mono',s)
export function pic(src:string,cls=''){const n=el('img',cls);n.src=src;n.alt='';n.draggable=false;return n}
export function btn(label:string,click:Click,cls='',...children:(Node|string)[]){
 const b=el('button',cls,...(children.length?children:[label]));b.type='button';b.setAttribute('aria-label',label)
 b.onclick=()=>{tone();try{Promise.resolve(click()).catch(report)}catch(e){report(e)}};return b
}
export const row=(...n:(Node|string)[])=>div('row',...n)
let timer=0
export function say(msg:string){
 const root=document.querySelector('dialog[open]:last-of-type')??document.body
 const tip=el('div','toast',msg);tip.setAttribute('role','status')
 document.querySelector('.toast')?.remove();root.append(tip)
 clearTimeout(timer);timer=window.setTimeout(()=>tip.remove(),4300)
}
export function report(e:unknown){say(e instanceof Error?e.message:'That didn’t work. Please try again.')}
export function slider(title:string,min:number,max:number,value:number,change:(v:number)=>void,step=1){
 const input=el('input');input.type='range';Object.assign(input,{min:String(min),max:String(max),step:String(step),value:String(value)})
 input.oninput=()=>change(+input.value);return el('label','range',title,input)
}
export function textBox(title:string,value='',multi=false){
 const n=multi?el('textarea'):el('input')
 n.value=value;n.placeholder=title;n.setAttribute('aria-label',title);n.autocomplete='off'
 return n
}
export function drag(handle:HTMLElement,move:(x:number,y:number)=>void){
 handle.style.touchAction='none'
 handle.addEventListener('pointerdown',ev=>{
  if((ev.target as HTMLElement).closest('button')&&!(handle instanceof HTMLButtonElement))return
  handle.setPointerCapture(ev.pointerId);let x=ev.clientX,y=ev.clientY
  handle.onpointermove=e=>{if(e.pointerId===ev.pointerId){move(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY}}
  handle.onlostpointercapture=()=>{handle.onpointermove=null}
 })
}
