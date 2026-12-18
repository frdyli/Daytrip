import {db,ui,tools,open,panel,rescue,menu} from './shell.ts'
import {div,el,btn,p,pic,mono,row,h,say,textBox,report} from './kit.ts'
import {icon,objectPath} from './icons.ts'
import {date,dateName,select,after,key,entries,stops,readingPaused} from './dates.ts'
import {day} from '../storage/store.ts'
import {primary,rollover,shortcut} from './tools.ts'
import {listPlan} from './plan.ts'
import {viewMode,opts,mode,detailed,link,logMoment,moment,planned,facts} from './daydata.ts'
import {foodLog,type DayDraft} from './foodlog.ts'
import {moveView} from './movement.ts'
import './kitchen.ts'
import './community.ts'
import './library.ts'
import './engine-ui.ts'
import './native.ts'
import type {Entry} from '../domain/model.ts'
import {normal} from '../domain/food.ts'
import {desk} from './studio.ts'

const brand=()=>div('wordmark',pic(objectPath('spark')),'Daytrip')
export function accepted(){try{return sessionStorage.getItem('daytrip.here')||localStorage.getItem('daytrip.adult')}catch{return null}}
export async function verifyAge(){
 const saved=accepted()
 if(saved==='yes')return
 await new Promise<void>(resolve=>{
  const age=el('input')
  age.type='number';age.inputMode='numeric';age.min='1';age.max='120';age.step='1';age.placeholder='Your age';age.setAttribute('aria-label','Your age in years')
  const err=el('span','ageError');err.setAttribute('role','status')
  const card=div('helloText')
  const art=div('coverArt',...['journal','plate','phone','sport','spark','spark'].map(x=>pic(objectPath(x))))
  const gate=div('welcome',div('welcomeTitle',brand(),btn('Privacy',()=>open('privacy'))),div('hello',card,art),rescue())
  const advance=()=>{
   const n=Number(age.value)
   if(!Number.isInteger(n)||n<=0||n>120){err.textContent='Enter your age in whole years.';age.focus();return}
   age.value=''
   if(n<18){
    try{sessionStorage.setItem('daytrip.here','declined')}catch{}
    decline();return
   }
   try{localStorage.setItem('daytrip.adult','yes')}catch{}
   gate.remove();resolve()
  }
  function decline(){card.replaceChildren(h('Daytrip is for adults.'),p('This app is available from age 18. You can still use Grounding and Support below.'))}
  if(saved==='declined')decline()
  else card.append(mono('Your daily companion'),el('h1','','A little space',el('em','',' for today.')),p('Plan meals, keep a journal and make room for movement or rest.'),el('label','ageLine',el('strong','','How old are you?'),age),primary('Open Daytrip',advance),err,el('small','','Adults only. This browser remembers that you’re 18 or older. Your age is discarded.'))
  age.onkeydown=e=>{if(e.key==='Enter')advance()}
  document.body.append(gate)
 })
}
tools.privacy=()=>{
 const {body}=panel('Privacy')
 body.append(h('Your data stays here'),p('Daytrip is for adults. It is not medical care or emergency response. Estimates may be incomplete. You can always choose Gentle.'),p('Age is checked on this device. Only a confirmation of adulthood is retained. A session starts in memory. Choose Save on this device to keep it in this browser.'),p('Saved records, ink, media and the plan are encrypted in IndexedDB. The same browser profile can use the key. Use a separate profile on shared devices. There is no account or automatic sync.'),p('Files you select are read here. Voice starts only after a recording action. A label photo is used locally for reading. Journal images and voice clips are included in saved pages and backups.'),p('The app downloads static assets from GitHub Pages. Hosting providers can receive normal web request metadata. There is no tracking or remote model. Video links leave Daytrip. Shared cards include only what you type in the card and may be forwarded by recipients.'),p('Settings has passphrase-protected export, restore and deletion. Erasure does not reach copies or cards you shared. Clearing site data can permanently remove this copy.'),el('small','','Open Menu → Settings for storage controls.'))
}
const sections=[['today','Today','organizer'],['food','Food','plate'],['move','Move & Body','sport'],['journal','Journal','journal']]
let current:((id:string)=>void)|undefined
const shortDate=(d:Date)=>d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
function week(redraw:()=>void){
 const nav=div('weekLens')
 const jump=(n:number)=>{select(after(date(),n));redraw()}
 nav.append(btn('Previous week',()=>jump(-7),'edgeBtn',icon('left',16)))
 const start=-(date().getDay()+6)%7
 for(let i=0;i<7;i++){
  const d=after(date(),start+i)
  const b=btn(dateName(d),()=>{select(d);redraw()},'weekDay',el('span','',d.toLocaleDateString('en-GB',{weekday:'short'})),el('strong','',String(d.getDate())))
  if(entries(d).length||stops(d).length||db.data.meals?.some(m=>m.date===day(d)))b.classList.add('filled')
  b.setAttribute('aria-pressed',String(key()===day(d)))
  if(day(d)===day())b.setAttribute('aria-current','date')
  nav.append(b)
 }
 nav.append(btn('Next week',()=>jump(7),'edgeBtn',icon('right',16)))
 return nav
}
function read(e:Entry){
 if(e.type==='Journal'){ui.pageAt(e.t);open('journal');return}
 const {body}=panel(e.type)
 body.append(mono(dateName()),h(e.note||e.type),p([...e.tags,...e.mood,...e.helped].join(' · ')))
 if(e.estimate)body.append(facts(e.estimate))
 body.append(row(shortcut('journal'),shortcut('book')))
}
export function timeline(list:Entry[],redraw:()=>void){
 const line=div('dailyList')
 for(const e of list.slice().sort((a,b)=>a.t-b.t)){
  const b=btn('Read '+e.type+' '+e.note.slice(0,50),()=>read(e),'lineEntry',icon(e.type==='Journal'?'book':e.type==='Food'?'meals':e.type==='Sleep'?'moon':'heart',18),div('byline',el('strong','',e.note||e.tags.join(' · ')||(e.page?.voice?'Voice note':e.type)),el('small','',e.type+(mode()==='hidden'?'':' · '+new Date(e.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})))),icon('right',15))
  line.append(b)
 }
 if(!line.childElementCount)line.append(p(readingPaused()?'Review is paused. You can keep adding moments.':'Your notes will appear here as you go.'))
 return line
}
function today(root:HTMLElement,redraw:()=>void,draft:DayDraft){
 const feed=entries(),food=feed.filter(e=>e.type==='Food'),meals=(db.data.meals??[]).filter(m=>m.date===key())
 const name=db.data.name
 const title=key()===day()?(name?'Hello, '+name:'Today'):shortDate(date())
 const main=div('hubPrimary'),rail=div('hubAside')
 const quick=textBox('What did you have?',draft.quick??'');quick.maxLength=300
 quick.oninput=()=>{draft.quick=quick.value}
 const log=primary('Add',async()=>{
  if(!quick.value.trim())return quick.focus()
  log.disabled=true
  try{await logMoment(moment('Food',quick.value.trim()));draft.quick='';redraw();say('Added to your day')}finally{log.disabled=false}
 })
 quick.onkeydown=e=>{if(e.key==='Enter')log.click()}
 const form=div('quickLine',icon('meals',20),quick,log)
 const head=div('plateSummary',div('plateText',mono('Food journal'),h('On my plate'),p(food.length?food.map(e=>e.note||e.tags[0]||'Meal').join(' · '):'A quick note is enough.'),btn('Open Food',()=>launch('food'),'textLink','Food journal',icon('right',15))),btn('Rotate plate',()=>open('tray'),'plateArt',pic(objectPath('plate'))))
 const plans=div('foodPlans')
 for(const m of meals){
  const exists=food.some(e=>e.ref===planned(m)||!e.ref&&e.note&&normal(e.note)===normal(m.text))
  const b=btn(exists?'Recorded '+m.text:'Add '+m.text+' to log',async()=>{
   if(exists){open('food');return}
   b.disabled=true
   try{await logMoment(moment('Food',m.text,{tags:[m.slot],ref:planned(m)}));redraw();say('Added to food journal')}finally{b.disabled=false}
  },'planLine',div('byline',el('small','',m.slot),el('strong','',m.text)),icon(exists?'ok':'plus',18))
  plans.append(b)
 }
 if(!meals.length)plans.append(btn('Plan a meal',()=>open('meals'),'emptyLine',icon('plus',17),'Plan a meal'))
 main.append(div('dayCard',head,form,div('sectionTop',h('On the menu'),btn('Edit plan',()=>open('meals'),'textLink','Meal planner',icon('right',15))),plans),div('flowBox',div('sectionTop',h('Your day'),btn('All entries',()=>open('book'),'textLink','Logbook',icon('right',14))),timeline(feed,redraw)))
 const pet=db.data.pet??{kind:'bunny',name:'Mochi'}
 rail.append(div('petNote',btn('Visit '+pet.name,()=>open('pets'),'petImage',pic(objectPath(pet.kind))),div('',mono('A little company'),h(pet.name),btn('Day assistant',()=>open('assistant'),'textLink','Plan with me',icon('star',15)))),
 div('flowBox',h('Up next'),listPlan(redraw)),div('jumpList',link('quick','Quick check-in','phone'),link('move','Movement & rest','sport'),link('table','Our table','letter')))
 root.append(div('titleline',el('h2','',title),btn('Record',()=>open('quick'),'actionBtn',icon('plus',18),'Record')),week(redraw),div('dailyColumns',main,rail))
}
export function launch(id:string){
 if(current&&document.querySelector('.hub[open]:not([inert])')){current(id);return}
 const {d,body,cap}=panel('Daytrip','hub')
 cap.remove()
 d.classList.add('work')
 const header=div('hubTop'),nav=el('nav','hubNav')
 nav.setAttribute('aria-label','Daytrip sections')
 const section=div('dayContent')
 const host=div('hubContent',nav,section)
 body.replaceWith(header,host)
 let area=id
 const drafts=new Map<string,DayDraft>()
 function go(target:string){
  if(target==='journal'){open('journal');return}
  area=target;paint();section.scrollTop=0
 }
 function showDesk(){
  desk()
  ui.home()
 }
 function paint(){
  const refresh=()=>paint()
  header.replaceChildren(btn('Open desk',showDesk,'logoBtn',brand()),div('datePick',btn('Calendar',()=>open('calendar'),'',icon('today',18),shortDate(date()),icon('down',13)),...(key()===day()?[]:[btn('Return to today',()=>{select(new Date());paint()},'nowLink','Today')])),div('topActions',btn('Settings',()=>open('settings'),'roundBtn',icon('gear',19)),btn('Menu',menu,'roundBtn',icon('menu',19))))
  nav.replaceChildren(...sections.map(([target,label,art])=>{
   const b=btn(label,()=>go(target),'hubNavItem',pic(objectPath(art)),el('span','',label))
   if(target===area)b.setAttribute('aria-current','page')
   return b
  }),btn('Explore desk',showDesk,'hubNavItem deskBtn',icon('grid',17),'Explore desk'),btn('Privacy',()=>open('privacy'),'safeLink'))
  const inner=div('hubPage')
  section.replaceChildren(inner)
  d.setAttribute('aria-label',area==='today'?'Today':area==='food'?'Food':'Move & Body')
  if(!db.saved&&db.data.entries.length)inner.append(btn('Keep this session',()=>open('settings'),'keepSession',icon('disk',16),'Temporary session',el('span','','Save on this device')))
  const draft=drafts.get(key())??{}
  drafts.set(key(),draft)
  if(area==='today')today(inner,refresh,draft)
  if(area==='food')foodLog(inner,refresh,draft)
  if(area==='move')moveView(inner,refresh)
  inner.append(div('localHint',btn('Storage settings',()=>open('settings'),'',icon('disk',15),db.saved?'Saved in this browser':'Temporary · Save on this device'),btn('Explore objects',showDesk,'','Explore desk',icon('open',15))))
 }
 current=go
 d.addEventListener('resume',paint)
 d.addEventListener('close',()=>{if(current===go)current=undefined})
 d.addEventListener('keydown',e=>{if(e.key==='Escape')showDesk()})
 paint()
 header.querySelector('button')?.focus({preventScroll:true})
}
for(const id of ['today','move','food'])tools[id]=()=>launch(id)
tools.tray=()=>{
 const {body,close}=panel('Plate')
 body.append(h('A place at the table'),p('Take a look at the plate from any angle.'),primary('Open food journal',()=>{close();launch('food')}),row(shortcut('meals'),shortcut('pantry')))
}
tools.kit=()=>{
 const {body}=panel('Gym bag')
 body.append(h('Make it your own'),p('A change of scene, a gentle stretch or a day of rest.'),row(shortcut('move'),shortcut('focus')))
}
