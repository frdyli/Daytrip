import {db,ui,panel,tools,open} from './shell.ts'
import {btn,el,div,p,h,row,mono,textBox,say} from './kit.ts'
import {date,select,after,key,stops,entries,month,dateName,dateControls,readingPaused} from './dates.ts'
import {day} from '../storage/store.ts'
import {shortcut,primary,rollover,set} from './tools.ts'
import {mealPlanner} from './organize.ts'
import {shoppingRows} from './kitchen.ts'
import {features} from '../domain/registry.ts'
import type {Stop} from '../domain/model.ts'
import {suggest} from '../domain/pantry.ts'
import {icon} from './icons.ts'

const savePlan=(value:Stop[],seq=db.frame.seq,d=key())=>db.commit({type:'plan',date:d,value},'day',seq)
export function listPlan(redraw:()=>void){
 const seq=db.frame.seq,which=key(),list=stops().slice(),n=div('itinerary')
 const update=async()=>{await savePlan(list,seq,which);redraw()}
 function edit(i=-1){
  const name=textBox('One thing for this day',list[i]?.[0]);name.maxLength=70
  const form=div('taskeditor')
  const save=primary('Save stop',async()=>{
   const title=name.value.trim();if(!title)return say('Add a few words first.')
   if(i<0)list.push([title,5,'custom'])
   else list[i]=[title,...list[i].slice(1)] as Stop
   await update()
  })
  name.onkeydown=e=>{if(e.key==='Enter')save.click()}
  form.append(name,row(...['Call a friend','Read a chapter','Study'].map(label=>btn(label,()=>{name.value=label}))),row(save,btn('Cancel',redraw)))
  if(i>=0){
   const move=async(j:number)=>{const [a]=list.splice(i,1);list.splice(j,0,a);await update()}
   const options=row()
   if(i)options.append(btn('Move earlier',()=>move(i-1)))
   if(i<list.length-1)options.append(btn('Move later',()=>move(i+1)))
   options.append(btn('Remove stop',()=>{list.splice(i,1);return update()}))
   form.append(options)
  }
  n.replaceChildren(form);name.focus()
 }
 list.forEach(([title,id,act,done],i)=>{
  const tick=btn((done?'Reopen ':'Complete ')+title,async()=>{list[i]=[title,id,act,!done];await update()},'tick',done?icon('ok',19):'')
  tick.setAttribute('aria-pressed',String(!!done))
  n.append(div('stop',tick,btn(title,()=>features.some(f=>f.id===act)?open(act):edit(i),'link',title),btn('Edit '+title,()=>edit(i),'edit',icon('pencil',16))))
 })
 n.append(primary('Add a stop',()=>edit()))
 return n
}
function recap(){
 const summary=div('dayrecap')
 const meals=(db.data.meals??[]).filter(m=>m.date===key())
 if(meals.length)summary.append(h('On the menu'),...meals.map(m=>btn('Edit '+m.text,()=>open('meals'),'agenda',mono(m.slot),m.text)))
 const notes=entries().slice().sort((a,b)=>a.t-b.t)
 if(notes.length)summary.append(h('Moments'),...notes.map(e=>btn('Read '+e.type,()=>{
  if(e.type==='Journal'){ui.pageAt(e.t);open('journal')}else if(e.type==='Food')open('food');else if(e.type.startsWith('Movement')||e.type==='Body')open('move');else open('book')
 },'agenda',mono(db.data.options?.mode==='hidden'?'':new Date(e.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})),div('moment',el('strong','',e.type),document.createTextNode(e.note.slice(0,50)||e.tags.join(' · ')||(e.page?.voice?'Voice note':e.page?.photo?'Photo':e.page?.stamps.length?'Stickers':''))))))
 if(!meals.length&&!notes.length&&!readingPaused())summary.append(p('Plans, check-ins and journal pages for this date will appear here.'))
 return summary
}
tools.day=async()=>{
 await rollover()
 const {body,d}=panel('My day')
 function draw(){
  body.replaceChildren(dateControls(draw),h(key()===day()?(db.data.name?'Hello, '+db.data.name:'Today’s route'):'My plan'),listPlan(draw),
  row(shortcut('quick'),shortcut('journal'),shortcut('meals'),shortcut('book')),row(shortcut('assistant'),shortcut('pantry')),recap())
 }
 d.addEventListener('resume',draw);d.addEventListener('device',()=>open('calendar'));draw()
}
tools.calendar=async()=>{
 await rollover()
 const previous=[...document.querySelectorAll<HTMLDialogElement>('.work[open],.hub[open]')].at(-1)
 const {body,d,close}=panel('Calendar')
 function draw(){
  const pick=(v:Date)=>{select(v);if(previous&&['Journal','My day','Meal planner','Record','Day assistant','Today','Food','Move & Body'].includes(previous.ariaLabel??''))close();else draw()}
  const left=div('calLeft',month(date(),pick),row(btn('Today',()=>pick(new Date())),shortcut('book')))
  const right=div('calRight',mono(dateName()),row(shortcut('journal'),shortcut('food'),shortcut('move')),listPlan(draw),recap())
  body.replaceChildren(left,right)
 }
 d.addEventListener('resume',draw);draw()
}
tools.assistant=async()=>{
 await rollover()
 const {body,d}=panel('Day assistant')
 function draw(){
  const plan=stops(),next=plan.find(v=>!v[3]),yesterday=after(date(),-1)
  const unfinished=stops(yesterday).filter(v=>v[2]==='custom'&&!v[3]&&!plan.some(p=>p[0]===v[0]))
  const ideas=suggest(db.data.pantry??'')
  const line=textBox('Add a reminder to this day');line.maxLength=70
  const add=async(t:string)=>{
   if(!t.trim())return say('Write a reminder first.')
   await savePlan([...stops(),[t.trim(),5,'custom']]);draw()
  }
  line.onkeydown=e=>{if(e.key==='Enter')void add(line.value).catch(()=>say('Could not save. Try again.'))}
  const nextLink=next&&features.some(f=>f.id===next[2])?next[2]:'day'
  body.replaceChildren(dateControls(draw),mono('Up next'),h(next?.[0]??'What would you like time for?'),
  row(btn('Open next',()=>open(nextLink)),shortcut('focus'),shortcut('day')),
  line,row(primary('Add to plan',()=>add(line.value)),btn('Plan tomorrow',()=>{select(after(new Date(),1));draw()})))
  if(unfinished.length)body.append(h('Bring forward from the day before?'),...unfinished.map(t=>btn('Add '+t[0],()=>add(t[0]),'agenda',icon('plus',16),t[0])))
  body.append(h('From your pantry'))
  if(ideas.length)body.append(btn(ideas[0].title,()=>mealPlanner(ideas[0].title)))
  body.append(row(shortcut('pantry'),shortcut('meals'),shortcut('journal')),row(shortcut('pets'),shortcut('blueprint')),el('small','','Suggestions use your plan and pantry on this device. Reminders appear inside Daytrip.'))
 }
 d.addEventListener('resume',draw);draw()
}
tools.pantry=()=>{
 const {body,d}=panel('Pantry')
 const input=textBox('Rice, eggs, tomatoes…',db.data.pantry??'',true);input.maxLength=1200
 const results=div('recipeList')
 function draw(){
  const ideas=suggest(input.value)
  const shopping=db.data.shopping??[]
  results.replaceChildren()
  if(shopping.length)results.append(h('Shopping list'),shoppingRows(draw))
  if(!ideas.length&&input.value.trim())results.append(p('No recipe matches yet. Try a different ingredient or make your own menu.'),btn('Make my own',()=>mealPlanner(input.value.slice(0,300))))
  for(const {title,have,missing,method} of ideas){
   const go=row(primary('Plan this',()=>mealPlanner(title)))
   if(missing.length)go.append(btn('List missing items',async()=>{
    await set('shopping',[...new Set([...shopping,...missing])],'pantry');draw();say('Shopping list updated')
   }))
   results.append(div('paper',h(title),p(method),el('small','','On hand · '+have.join(', ')),el('small','',missing.length?'Also uses · '+missing.join(', '):'You have all the listed ingredients'),go))
  }
 }
 body.append(h('What’s on hand?'),p('Separate ingredients with commas.'),input,primary('Save & find ideas',async()=>{await set('pantry',input.value.trim(),'pantry');draw()}),
 row(shortcut('meals'),shortcut('ideas')),results)
 d.addEventListener('resume',draw);draw()
}
