import {db,open} from './shell.ts'
import {btn,div,p,el,mono,row,h,textBox,say,pic} from './kit.ts'
import {primary,shortcut,log} from './tools.ts'
import {objectPath,icon} from './icons.ts'
import {date,entries,readingPaused,after} from './dates.ts'
import {mode,recordsList,link,logMoment,moment} from './daydata.ts'
import {chooseMove,activities} from '../domain/movement.ts'
import {timeline} from './daily.ts'
import type {Entry} from '../domain/model.ts'
export function moveView(root:HTMLElement,redraw:()=>void){
 const feed=entries(),plans=feed.filter(e=>e.type==='Movement plan')
 const hidden=mode()==='hidden'
 const votes=readingPaused()?[]:db.data.entries.flatMap(e=>e.type==='Movement'&&e.movement?[e.movement]:[])
 const main=div('hubPrimary'),rail=div('hubAside'),idea=div('suggestion')
 let goal='Unwind',kit='None',time='Flexible'
 const lengths=hidden?['Brief','Flexible','Longer']:['5 min','10 min','15 min','Flexible']
 const suggest=()=>{
  const {base,choice,valid}=chooseMove(goal,kit,time==='Brief'?5:parseInt(time)||15,votes)
  const render=(v:typeof choice)=>{
   const title=textBox('Or name your own activity',v.title);title.maxLength=90
   const add=primary('Add to plan',async()=>{
    const label=title.value.trim();if(!label)return say('Choose a name first.')
    add.disabled=true
    try{await logMoment(moment('Movement plan',label,{movement:{title:label,goal,kit,length:time}}));redraw()}finally{add.disabled=false}
   })
   idea.replaceChildren(title,...v.steps.map(s=>p(s)),row(add,btn('Another idea',()=>render(valid[(valid.indexOf(v)+1)%valid.length]??base))),el('small','','First match · '+base.title+'. Suggestions use only the choices above and your feedback. Rest is always available.'))
  }
  render(choice)
 }
 suggest()
 const box=div('flowBox',h('Make a plan'),mono('What sounds good?'),recordsList(goal,['Unwind','Outside','Mobility'],v=>{goal=v;suggest()}),mono('Available'),recordsList(kit,['None','Chair','Mat'],v=>{kit=v;suggest()}),recordsList(time,lengths,v=>{time=v;suggest()}),idea)
 const list=div('flowBox',h('Movement & rest'))
 for(const item of plans){
  const done=feed.some(e=>e.ref==='move:'+item.t)
  const finish=async(score:number)=>{
   const movement={...item.movement!,score}
   await logMoment(moment('Movement',item.note,{ref:'move:'+item.t,movement}));redraw()
  }
  const entry=div('taskNote',h(item.note),el('small','',item.movement!.goal+' · '+item.movement!.kit+(hidden?'':' · '+item.movement!.length)))
  if(!done)entry.append(btn('How did it go?',()=>entry.replaceChildren(h(item.note),p('Was this a good fit for you?'),row(btn('Yes',()=>finish(1)),btn('Not for me',()=>finish(-1)),btn('Just log',()=>finish(0))),btn('Back',redraw))))
  else entry.append(el('small','','Logged in your day'))
  list.append(entry)
 }
 list.append(row(btn('Record movement',()=>log(2)),btn('Rest today',async()=>{await logMoment(moment('Movement','Rest',{tags:['Rest']}));redraw()})))
 main.append(list,box)
 const body=div('flowBox',h('How you’ve felt'),row(btn('Body check-in',()=>log(5)),shortcut('sleep')))
 const trail=div('feelingTrail')
 for(let i=-6;i<=0;i++){
  const d=after(date(),i),tags=entries(d).filter(e=>e.type==='Body'||e.type==='Sleep').flatMap(e=>e.tags)
  trail.append(div('feelDay',el('span','',d.toLocaleDateString('en-GB',{weekday:'short'})),el('span','',tags.join(' · ')||'—')))
 }
 if(!readingPaused())body.append(trail)
 const video=div('flowBox',h('Guided breaks'),el('small','','Optional NHS resources open in a new tab.'))
 for(const [label,slug] of [['Chair-based Pilates','pilates-and-yoga/chair-based-pilates-exercise-video/'],['Sitting exercises','sitting-exercises/']]){
  const a=el('a','textLink',label,icon('open',16));a.href='https://www.nhs.uk/live-well/exercise/'+slug;a.target='_blank';a.rel='noopener noreferrer';video.append(a)
 }
 rail.append(link('kit','Explore the gym bag','sport'),body,video,div('flowBox',h('Today’s notes'),timeline(feed.filter(e=>['Movement','Body','Sleep'].includes(e.type)),redraw)))
 root.append(div('titleline',el('h2','','Move & Body'),btn('Choose date',()=>open('calendar'),'actionBtn',icon('today',16),'Plan')),div('dailyColumns',main,rail))
}
