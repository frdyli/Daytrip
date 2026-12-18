import {db,tools,panel,still} from './shell.ts'
import {pets,type Data} from '../domain/model.ts'
import {btn,div,el,row,h,p,textBox,pic,say} from './kit.ts'
import {set,primary,shortcut} from './tools.ts'
import {objectPath} from './icons.ts'
import {send} from './studio.ts'
import {tone} from '../audio/sound.ts'

const choices=['Bunny','Puppy','Bear']
const companion=()=>db.data.pet??{kind:'bunny',name:'Mochi',follow:true,bow:true}
export function placeCompanion(main:HTMLElement){
 const sprite=pic(''),tag=el('span','petname')
 let last=0,home=0
 const friend=btn('Companions',()=>tools.pets(),'companion',sprite,tag)
 main.append(friend)
 function reset(){clearTimeout(home);friend.style.translate='0px 0px'}
 function paint(){
  const pet=companion()
  const src=objectPath(pet.kind)
  if(sprite.getAttribute('src')!==src)sprite.src=src
  tag.textContent=pet.name
  friend.title='Visit '+pet.name
  friend.classList.toggle('stay',!pet.follow)
  if(still()||!pet.follow)reset()
 }
 const pointer=matchMedia('(hover:hover) and (pointer:fine)')
 main.addEventListener('pointermove',e=>{
  if(!pointer.matches||e.buttons||!companion().follow||still()||main.clientWidth<900||main.classList.contains('overview'))return
  const now=performance.now();if(now-last<145)return
  last=now
  if((e.target as Element).closest('button,header,footer,.object'))return
  const w=friend.offsetWidth,h=friend.offsetHeight
  const x=Math.max(12,Math.min(main.clientWidth-w-12,e.clientX+(e.clientX>main.clientWidth*.65?-w-34:34)))
  const y=Math.max(86,Math.min(main.clientHeight-h-117,e.clientY+20))
  const next=document.elementFromPoint(x+w/2,y+h/2)
  if(!next?.closest('.object,.how,.centrekey')){
   friend.style.translate=(x-friend.offsetLeft)+'px '+(y-friend.offsetTop)+'px'
  }
 })
 main.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('.companion'))reset()})
 let touch:{x:number;y:number}|undefined
 main.addEventListener('pointerdown',e=>{
  touch=e.pointerType==='touch'&&!(e.target as Element).closest('button,.object,header,footer')?{x:e.clientX,y:e.clientY}:undefined
 })
 main.addEventListener('pointerup',e=>{
  if(!touch||Math.hypot(touch.x-e.clientX,touch.y-e.clientY)>8||!companion().follow||still()||!friend.offsetWidth)return
  touch=undefined
  const w=friend.offsetWidth,h=friend.offsetHeight
  const x=Math.max(w/2,Math.min(main.clientWidth-w/2,e.clientX))
  const y=Math.max(90+h/2,Math.min(main.clientHeight-h/2-145,e.clientY))
  if([[-.42,0],[.42,0],[0,-.4],[0,.4],[0,0]].some(([a,b])=>document.elementFromPoint(x+w*a,y+h*b)?.closest('button,.object,.how')))return
  friend.style.translate=(x-w/2-friend.offsetLeft)+'px '+(y-h/2-friend.offsetTop)+'px'
  home=window.setTimeout(reset,4600)
 })
 main.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')reset()})
 window.addEventListener('resize',reset)
 paint();return paint
}
tools.pets=()=>{
 const {body,d}=panel('Companions')
 const pet={...companion()}
 const name=textBox('Companion name',pet.name);name.maxLength=16
 const text=p('A little company for your day.')
 const choose=div('petPicks')
 function draw(){
  choose.replaceChildren(...pets.map((kind,i)=>{
   const b=btn(choices[i],()=>{
    pet.kind=kind
    d.dispatchEvent(new CustomEvent('changeobject',{detail:kind}))
    draw()
   },'petPick',pic(objectPath(kind)),choices[i])
   b.setAttribute('aria-pressed',String(pet.kind===kind));return b
  }))
 }
 const play=()=>{
  send(d,'play');tone(590,.24);tone(813,.43,.15)
  text.textContent=(name.value.trim()||'Mochi')+' did a little twirl. ✧'
 }
 const follow=btn('Follow me',()=>{pet.follow=!pet.follow;follow.setAttribute('aria-pressed',String(pet.follow))},'chip')
 follow.setAttribute('aria-pressed',String(pet.follow))
 const ribbon=btn('Wear a bow',()=>{pet.bow=!pet.bow;ribbon.setAttribute('aria-pressed',String(pet.bow));d.dataset.bow=pet.bow?'on':'off';send(d,'refresh')},'chip')
 ribbon.setAttribute('aria-pressed',String(pet.bow))
 d.addEventListener('device',play)
 draw()
 body.append(text,choose,name,row(follow,ribbon),row(btn('Play together',play),btn('Nap',()=>{text.textContent=(name.value.trim()||'Mochi')+' is taking a cosy nap.';send(d,'nap');pet.follow=false;follow.setAttribute('aria-pressed','false')})),
 primary('Keep companion',async()=>{
  const value:NonNullable<Data['pet']>={...pet,name:name.value.trim()||'Mochi'}
  await set('pet',value,'pets');d.close();say(value.name+' is on your desk.')
 }),el('small','','Move your mouse or tap an open spot on the desk to call your friend over. With reduced motion they stay put. Your pet is always okay when you come back.'),h('A little help'),row(shortcut('assistant'),shortcut('pantry')))
}
