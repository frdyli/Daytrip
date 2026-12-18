import {planned} from './daydata.ts'
import {tools,db,world,panel,ui,open} from './shell.ts'
import {primary,shortcut,set,log,rollover} from './tools.ts'
import {tone,sound} from '../audio/sound.ts'
import {day} from '../storage/store.ts'
import {date as selected,select,stops,key} from './dates.ts'
import {icon,objectPath} from './icons.ts'
import {btn,el,div,p,h,mono,row,pic,say,textBox,slider} from './kit.ts'

const slots=['Anytime','Breakfast','Lunch','Dinner','Snack']
export function mealPlanner(suggestion=''){
 const {body,d}=panel('Meal planner')
 let editing=false
 const viewing=selected()
 viewing.setHours(12,0,0,0)
 function draw(){
  editing=false
  const seq=db.frame.seq,list=(db.data.meals??[]).slice(),date=day(viewing)
  const change=(offset:number)=>{viewing.setDate(viewing.getDate()+offset);select(viewing);draw()}
  const dateLabel=viewing.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})
  const edit=(index=-1,idea='')=>{
   editing=true
   body.replaceChildren(btn('Back to meal planner',draw,'backrecord',icon('left',16),'Meal planner'),h(index<0?'Add a meal idea':'Edit meal idea'))
   body.scrollTop=0
   const title=textBox('What sounds good?',list[index]?.text??idea,true)
   title.maxLength=300
   let slot=list[index]?.slot??slots[0]
   const options=row()
   function select(){
    options.replaceChildren(...slots.map(s=>{
     const b=btn(s,()=>{slot=s;select()},'chip')
     b.setAttribute('aria-pressed',String(s===slot));return b
    }))
   }
   select()
   const write=async()=>{await set('meals',list,'meals',seq);draw()}
   body.append(mono(dateLabel),title,options,primary('Save idea',async()=>{
    const text=title.value.trim()
    if(!text)return say('Write something to keep.')
    const meal={id:list[index]?.id??crypto.randomUUID(),date,text,slot}
    if(index<0)list.push(meal);else list[index]=meal
    await write()
   }))
   if(index>=0)body.append(btn('Remove idea',async()=>{list.splice(index,1);await write()}))
   title.focus()
  }
  const dates=div('dates',btn('Previous day',()=>change(-1),'',icon('left',17)),btn('Show today',()=>{viewing.setTime(Date.now());select(viewing);draw()},'',date===day()?'Today · '+dateLabel:dateLabel),btn('Next day',()=>change(1),'',icon('right',17)))
  const week=div('week')
  for(let i=-3;i<4;i++){
   const dt=new Date(viewing);dt.setDate(dt.getDate()+i)
   const jump=btn(dt.toDateString(),()=>change(i),'',el('span','',dt.toLocaleDateString(undefined,{weekday:'narrow'})),String(dt.getDate()))
   jump.setAttribute('aria-pressed',String(i===0));jump.classList.toggle('hasmeal',list.some(m=>m.date===day(dt)));week.append(jump)
  }
  body.replaceChildren(dates,week,row(shortcut('pantry'),btn('Full calendar',()=>open('calendar'))))
  const entries=list.map((m,i)=>({...m,i})).filter(m=>m.date===date).sort((a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot))
  if(!entries.length)body.append(div('empty',pic(objectPath('calendar')),p('Somewhere to put ideas for this day. Change your mind as often as you like.')))
  for(const m of entries){
   const actions=row(btn('Edit',()=>edit(m.i)),btn('Keep in jar',async()=>{await keep(m.text);draw()}))
   actions.append(btn('Record this',()=>{editing=true;log(0,m.slot==='Anytime'?[]:[m.slot==='Snack'?'Snack':'Meal'],m.text,{body,close:draw,ref:planned(m),back:'Back to meal planner'})}))
   body.append(div('paper',mono(m.slot),p(m.text),actions))
  }
  body.append(primary('Add a meal idea',()=>edit()),row(btn('Pick from jar',()=>jar(s=>{draw();edit(-1,s)})),btn('Food check-in',()=>{editing=true;log(0,[],'',{body,close:draw,back:'Back to meal planner'})})),el('small','','Ideas stay separate from your log. You choose what to record.'))
  if(suggestion){edit(-1,suggestion);suggestion=''}
 }
 d.addEventListener('resume',()=>{if(editing&&key()===day(viewing))return;viewing.setTime(selected().getTime());draw()})
 draw()
}
tools.meals=()=>mealPlanner()
async function keep(text:string){
 const ideas=db.data.ideas??[]
 if(!text.trim())return say('Add a few words first.')
 if(ideas.includes(text.trim()))return say('Already in your jar.')
 await set('ideas',[text.trim(),...ideas],'ideas')
 say('Kept in your jar')
}
function jar(choose?:(text:string)=>void){
 const {body,close}=panel('Idea jar')
 const draft=textBox('Something to try later')
 draft.maxLength=300
 const use=(s:string)=>{close();if(choose)choose(s);else mealPlanner(s)}
 function draw(){
  const list=db.data.ideas??[],seq=db.frame.seq
  const pick=(s:string)=>{
   const dialog=panel('From the jar')
   dialog.body.append(h(s),primary('Use in meal planner',()=>{dialog.close();use(s)}),btn('Add to my day',async()=>{
    await rollover();await db.commit({type:'plan',date:key(),value:[...stops(),[s.slice(0,60),5,'custom']]},'day')
    dialog.close();draw();say('Added to My day')
   }),btn('Remove from jar',async()=>{await set('ideas',list.filter(t=>t!==s),'ideas',seq);dialog.close();draw()}))
  }
  body.replaceChildren(p('Keep favourite meal ideas and little things you’d like to do.'),draft,primary('Keep in jar',async()=>{await keep(draft.value);draft.value='';draw()}))
  if(list.length)body.append(btn('Surprise me',()=>pick(list[Math.floor(Math.random()*list.length)])),...list.map(s=>btn(s,()=>choose?use(s):pick(s),'command',s,icon('open',16))))
 }
 draw()
}
tools.ideas=()=>jar()
async function unlock(id:string){const {find}=await import('./play.ts');await find(id)}
tools.style=()=>{
 const {body}=panel('Organizer case')
 const draw=()=>{
  const options=['Rose','Mist','Pearl'].map((name,i)=>{
   const b=btn(name,async()=>{await set('caseColor',i,'settings');draw();await unlock('Wish')},'chip')
   b.setAttribute('aria-pressed',String((db.data.caseColor??0)===i))
   return b
  })
  body.replaceChildren(pic(objectPath('organizer'),'previewcase'),row(...options),shortcut('settings'))
 }
 draw()
}
tools.tape=()=>{
 const {body,d}=panel('Loop studio')
 const notes=[659,494,392,294],pattern=[0,2,5,7,9,11,14,16,20,26,30],grid=div('loopgrid')
 const cells=Array.from({length:32},(_,i)=>{
  const b=btn(['E','B','G','D'][i>>3]+' · Beat '+(i%8+1),()=>{
   const on=b.getAttribute('aria-pressed')!=='true'
   b.setAttribute('aria-pressed',String(on))
   if(on)tone(notes[i>>3],.4)
  },'pad','')
  b.setAttribute('aria-pressed',String(pattern.includes(i)));return b
 })
 grid.append(...cells)
 let next=0,timer=0,beat=320
 const tick=()=>{
  cells.forEach((b,i)=>{
   const active=i%8===next
   b.classList.toggle('playing',active)
   if(active&&b.getAttribute('aria-pressed')==='true')tone(notes[i>>3],.45)
  })
  next=(next+1)%8;timer=window.setTimeout(tick,beat)
 }
 const stop=()=>{clearTimeout(timer);timer=next=0;cells.forEach(b=>b.classList.remove('playing'));play.textContent='Play loop';play.setAttribute('aria-label','Play loop')}
 const play=primary('Play loop',()=>{
  if(timer)return stop()
  sound.on=true;ui.refresh();play.textContent='Stop loop';play.setAttribute('aria-label','Stop loop');tick()
 })
 d.addEventListener('close',stop)
 body.append(pic(objectPath('tape'),'toolart'),p('Each row is a note. Tap a square to change the pattern.'),grid,slider('Tempo',65,170,94,v=>beat=30000/v),row(play,btn('Clear',()=>{stop();cells.forEach(b=>b.setAttribute('aria-pressed','false'))}),shortcut('chord')),el('small','','The loop ends when you close this window.'))
}
tools.quiet=()=>{
 const {body,d}=panel('Quiet space','quietpanel')
 world.quiet=true;document.body.classList.add('quietstate')
 d.addEventListener('close',()=>{world.quiet=false;document.body.classList.remove('quietstate')})
 const light=div('glow',pic(objectPath('moon')))
 const b=btn('Follow the light',async()=>{
  const on=light.classList.toggle('glowing')
  b.textContent=on?'Pause light':'Follow the light';b.setAttribute('aria-label',b.textContent)
  if(on)await unlock('Moon key')
 })
 body.append(light,h('Take a moment'),p('Let your eyes rest on the moon. Breathe at your own pace.'),b,row(shortcut('ground'),shortcut('tide'),shortcut('thread'),shortcut('sleep')),btn('Listen to waves',()=>open('radio')))
}
