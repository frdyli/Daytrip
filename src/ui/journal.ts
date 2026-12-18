import {pencil} from './ink.ts'
import {decals,type Overlay,type Entry} from '../domain/model.ts'
import {db,ui,panel,tools,open,still} from './shell.ts'
import {date,select,after,dateName,dateStamp,month,key,entries,readingPaused} from './dates.ts'
import {el,div,p,h,mono,row,btn,pic,drag,slider,report,say} from './kit.ts'
import {icon,objectPath} from './icons.ts'
import {primary,cover} from './tools.ts'
import {voice,photo,audioPlayer} from './media.ts'
import {send} from './studio.ts'
import {day} from '../storage/store.ts'

let requested:number|undefined
ui.pageAt=t=>{
 requested=t
 const chosen=db.data.entries.find(e=>e.t===t)?.key
 if(!chosen){select(new Date(t));return}
 const [year,month,day]=chosen.split('-').map(Number)
 const onDate=new Date(year,month-1,day,12)
 select(Number.isFinite(onDate.getTime())?onDate:new Date(t))
}
type Page=NonNullable<Entry['page']>
const blank=():Page=>({stamps:[]})
const drafts=new Map<string,{page:Page;text:string;index:number;source:number}>()
let epoch=0
ui.eraseDrafts=()=>{drafts.clear();requested=undefined;epoch++}
tools.journal=()=>{
 const initial=epoch
 const {body,d}=panel('Journal','diary')
 if(!readingPaused())d.classList.add('review')
 let dateKey=key(),index=0,current:Entry|undefined,pages:Entry[]=[],loaded=0
 let writing=false,busy=false,value='',page=blank(),dirty=false,chosen=-1
 let message=el('span'),recButton=el('button'),saveButton=el('button')
 const mic=voice(d,s=>{page.voice=s;changed();draw()},s=>{
  recButton.textContent=s?'Stop':'Voice'
  recButton.setAttribute('aria-label',s?'Stop recording':'Record voice')
  message.textContent=s||'Clip ready to review'
 })
 function reload(){
  if(!readingPaused())d.classList.add('review')
  pages=entries().filter(e=>e.type==='Journal').sort((a,b)=>a.t-b.t)
  dateKey=key()
 }
 function sync(){
  if(initial===epoch&&dirty)drafts.set(dateKey,{page:structuredClone(page),text:value,index,source:current?.t??0})
 }
 function changed(){
  dirty=true;message.textContent='Draft · this tab'
 }
 function load(i:number){
  index=Math.min(pages.length,Math.max(0,i))
  current=pages[index];page=structuredClone(current?.page??blank());value=current?.note??''
  loaded=db.frame.seq;chosen=-1;dirty=false
 }
 function resumePage(){
  reload()
  const draft=readingPaused()?undefined:drafts.get(dateKey)
  const jump=requested;requested=undefined
  if(jump!==undefined)load(pages.findIndex(e=>e.t===jump))
  else if(draft){
   const from=pages.findIndex(e=>e.t===draft.source)
   load(draft.source&&from>=0?from:pages.length)
   page=structuredClone(draft.page);value=draft.text;dirty=true
  }else load(Math.max(0,pages.length-1))
 }
 function readable(){return !readingPaused()||!current}
 function free(){
  if(busy||mic.busy()){say('Finish the recording or save first.');return false}
  return true
 }
 async function save(){
  if(!free())return false
  if(!value.trim()&&!page.photo&&!page.voice&&!page.stamps.length&&!page.ink?.length&&!page.links?.length){say('Write something or add a keepsake first.');return false}
  if(!readable())return false
  busy=saveButton.disabled=true
  try{
   const t=current?.t??dateStamp()
   const entry:Entry={mood:[],urges:[],tags:[],helped:[],...current,t,type:'Journal',key:dateKey,note:value,page:structuredClone(page)}
   if(current){
    if(loaded!==db.frame.seq&&!db.data.entries.includes(current))throw Error('This page changed elsewhere. Reopen it before saving.')
    const i=db.data.entries.indexOf(current)
    if(i===-1)throw Error('This page has changed. Please reopen it.')
    await db.commit({type:'editPage',index:i,entry},'journal')
   }else await db.commit({type:'note',entry},'journal')
   dirty=false;drafts.delete(dateKey);reload()
   if(readingPaused()){load(0);draw();say('Page saved. Review is paused.');return true}
   load(pages.findIndex(e=>e.t===t));draw();message.textContent=db.saved?'Saved on this device':'Saved for this session'
   return true
  }finally{busy=saveButton.disabled=false}
 }
 function turn(fn:()=>void,dir=1){
  if(!free())return
  const leaf=body.querySelector('.sheet')
  if(leaf&&!still()){
   const ghost=div('pageCurl');leaf.parentElement!.append(ghost)
   ghost.style.transformOrigin=dir>0?'left':'right'
   const a=ghost.animate([{transform:'rotateY(0deg)',opacity:1},{transform:'rotateY('+(-128*dir)+'deg)',opacity:.27}],{duration:450,easing:'ease-out'})
   a.onfinish=()=>ghost.remove()
   fn()
   const next=body.querySelector('.sheet')
   if(next)next.parentElement!.append(ghost)
  }else fn()
 }
 async function flip(i:number){
  if(!free()||i===index)return
  if(dirty&&!await save())return
  const dir=i<index?-1:1
  turn(()=>{load(i);draw()},dir)
 }
 function moveDay(v:Date){
  turn(()=>{sync();select(v);resumePage();draw()},v<date()?-1:1)
 }
 function showCover(){
  if(!free())return
  sync();writing=false;d.classList.remove('writing');send(d,'close')
  const total=pages.length
  body.replaceChildren(mono(dateName()),h('Your journal'),p(total?total+(total===1?' page':' pages')+' on this date.':'A fresh page for this day.'),primary('Write inside',()=>send(d,'open')),
   row(btn('Choose date',()=>open('calendar')),btn('Logbook',()=>open('book'))),
   btn('Decorate journal cover',()=>open('disc'),'miniCD',cover(),'Decorate cover'))
 }
 function draw(){
  writing=true;d.classList.add('writing')
  const paper=div('sheet'),surface=div('writingSurface'),stickers=div('stampLayer'),options=div('stickerOptions')
  const text=el('textarea','handwriting')
  text.setAttribute('aria-label','Journal page');text.placeholder='Dear me, …';text.value=value;text.maxLength=6000
  text.oninput=()=>{value=text.value;changed()}
  const left=div('leftSheet',mono('DAYTRIP   /   JOURNAL'),month(date(),moveDay))
  const guide=readingPaused()?'Review is paused. Write a new page any time.':'Tap a date to open that day.'
  left.append(el('small','',guide),row(btn('Today',()=>moveDay(new Date())),btn('Logbook',()=>open('book'))))
  const dates=div('pageDate',btn('Previous date',()=>moveDay(after(date(),-1)),'',icon('left',17)),btn('Journal date',()=>open('calendar'),'',dateName(),icon('down',13)),btn('Next date',()=>moveDay(after(date(),1)),'',icon('right',17)))
  function decorate(){
   stickers.replaceChildren()
   options.replaceChildren()
   const art=page.stamps
   function paint(b:HTMLButtonElement,o:Overlay){
    Object.assign(b.style,{left:o.x+'%',top:o.y+'%',width:o.size+'%',rotate:o.angle+'deg'})
   }
   art.forEach((o,i)=>{
    const b=btn('Page sticker '+(i+1),()=>{chosen=i;decorate();stickers.querySelectorAll('button')[i]?.focus({preventScroll:true})},'placed',pic(objectPath(o.art)))
    b.setAttribute('aria-pressed',String(chosen===i))
    paint(b,o)
    const move=(dx:number,dy:number)=>{
     o.x=Math.max(6,Math.min(94,o.x+dx));o.y=Math.max(7,Math.min(93,o.y+dy));paint(b,o);changed()
    }
    drag(b,(x,y)=>move(100*x/surface.offsetWidth,100*y/surface.offsetHeight))
    b.onkeydown=e=>{
     const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
     if(i>=0){e.preventDefault();move([-3,0,3,0][i],[0,-3,0,3][i])}
    }
    stickers.append(b)
   })
   const target=art[chosen]
   if(!target)return
   const b=stickers.querySelectorAll('button')[chosen]
   options.append(slider('Size',8,37,target.size,v=>{target.size=v;paint(b,target);changed()}),
    slider('Turn',-180,180,target.angle,v=>{target.angle=v;paint(b,target);changed()}),
    btn('Remove sticker',()=>{art.splice(chosen,1);chosen=-1;changed();decorate()},'remove','Remove'),
    btn('Finish sticker',()=>{chosen=-1;decorate()},'remove','Done'))
  }
  const stickerTray=div('stickerTray',...decals.map((s,i)=>btn('Add '+s,()=>{
   if(page.stamps.length>=20)return say('Remove a sticker to make space.')
   const at=page.stamps.length
   page.stamps.push({art:s,size:20,angle:(at%3-1)*12,x:80-at%4*20,y:22+at%3*23})
   chosen=at;changed();decorate()
  },'decal',pic(objectPath(s)))))
  stickerTray.hidden=true
  const toggle=btn('Stickers',()=>{stickerTray.hidden=!stickerTray.hidden;toggle.setAttribute('aria-expanded',String(!stickerTray.hidden))},'bookkey',icon('star',16),'Stickers')
  const input=el('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,image/heic';input.hidden=true
  input.setAttribute('aria-label','Choose a photo')
  input.onchange=async()=>{
   const file=input.files?.[0];if(!file||!free())return
   busy=true
   try{page.photo=await photo(file);changed();if(d.open)draw()}catch(e){report(e)}finally{busy=false}
  }
  if(page.photo)surface.append(div('polaroid',pic(page.photo),btn('Remove photo',()=>{delete page.photo;changed();draw()},'remove',icon('close',15))))
  text.classList.toggle('withPhoto',!!page.photo)
  surface.append(text,stickers);decorate()
  const media=div('audioRow')
  if(page.voice)media.append(audioPlayer(page.voice),btn('Remove voice note',()=>{delete page.voice;changed();draw()},'remove',icon('close',14)))
  recButton=btn('Record voice',mic.toggle,'bookkey',icon('music',16),'Voice')
  message=el('span','pageStatus',dirty?'Draft · this tab':db.saved?'On this device':'Temporary session')
  message.setAttribute('role','status')
  saveButton=primary('Save page',save)
  const previous=btn('Previous page',()=>index?flip(index-1):moveDay(after(date(),-1)),'',icon('left',17))
  const next=btn('Next page',()=>index+1<pages.length?flip(index+1):moveDay(after(date(),1)),'',icon('right',17))
  const pager=div('pager',previous,mono('Page '+(index+1)+' / '+Math.max(index+1,pages.length)),next,btn('New page',async()=>{
   if(!free())return
   if(!dirty&&!current){text.focus();return}
   if(dirty&&!await save())return
   turn(()=>{load(pages.length);draw()})
  },'newpage',icon('plus',14),'Page'))
  // A sideways swipe on the lower margin turns pages without taking over writing or sticker gestures.
  let finger:PointerEvent|undefined
  pager.onpointerdown=e=>{if(!(e.target as HTMLElement).closest('button')){finger=e;pager.setPointerCapture(e.pointerId)}}
  pager.onpointercancel=()=>{finger=undefined}
  pager.onpointerup=e=>{
   if(!finger||finger.pointerId!==e.pointerId)return
   const dx=e.clientX-finger.clientX,dy=e.clientY-finger.clientY;finger=undefined
   if(Math.abs(dx)>34&&Math.abs(dy)<Math.abs(dx)*.55)(dx<0?next:previous).click()
  }
  pager.title='Swipe the page number to turn the page'
  const pen=pencil(surface,page.ink??=[],changed)
  const related=entries().filter(e=>['Movement plan','Movement','Food'].includes(e.type))
  const links=div('pageLinks')
  if(related.length){
   const picker=el('select')
   picker.setAttribute('aria-label','Link meal or movement')
   function choices(){
    const notes=related.filter(e=>!page.links?.includes(e.t))
    const placeholder=el('option','','Link a meal or movement…');placeholder.value=''
    picker.replaceChildren(placeholder,...notes.map(e=>{
     const option=el('option','',e.type+' · '+(e.note||e.tags.join(' · ')).slice(0,58))
     option.value=String(e.t);return option
    }))
    links.replaceChildren(...(notes.length?[picker]:[]),...related.filter(e=>page.links?.includes(e.t)).map(e=>btn('Unlink '+e.type,()=>{
     page.links=page.links?.filter(t=>t!==e.t);changed();choices()
    },'chip',(e.note||e.type).slice(0,24),icon('close',12))))
   }
   picker.onchange=()=>{if(picker.value){(page.links??=[]).push(Number(picker.value));changed();choices()}}
   choices()
  }
  paper.append(dates,links,surface,pen.toolbar,media,options,stickerTray,div('journaltools',pen.toggle,toggle,btn('Add photo',()=>input.click(),'bookkey',icon('today',16),'Photo'),input,recButton,saveButton),pager,message)
  const spread=div('spread',left,paper)
  body.replaceChildren(div('bookback',btn('Close cover',showCover,'',icon('book',17),'Cover'),btn('Journal calendar',()=>open('calendar'),'',icon('today',16),'Calendar'),btn('Save settings',()=>open('settings'),'',db.saved?'Saved locally':'Keep on device')),spread)
 }
 d.addEventListener('device',()=>draw())
 d.addEventListener('keydown',e=>{
  if(!writing||!['PageUp','PageDown'].includes(e.key)||(e.target as Element).matches('input,textarea'))return
  e.preventDefault()
  body.querySelector<HTMLButtonElement>(e.key==='PageUp'?'.pager button:first-child':'.pager button:nth-of-type(2)')?.click()
 })
 d.addEventListener('suspend',sync)
 d.addEventListener('resume',()=>{
  if(key()!==dateKey||!readable()){sync();resumePage();if(writing)draw();else showCover()}
  else if(!writing)showCover()
  else if(!dirty){resumePage();draw()}
 })
 d.addEventListener('close',()=>{sync()})
 const jump=requested!==undefined
 resumePage()
 if(jump)draw();else showCover()
}
