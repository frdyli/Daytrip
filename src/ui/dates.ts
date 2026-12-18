import {db,open} from './shell.ts'
import {day} from '../storage/store.ts'
import {btn,div,el} from './kit.ts'
import {icon} from './icons.ts'
import type {Entry,Stop} from '../domain/model.ts'

let pointer:Date|undefined
export const readingPaused=()=>db.data.until>Date.now()
export const date=()=>pointer?new Date(pointer):new Date()
export const key=()=>day(date())
export const sameDay=(e:Entry,d=date())=>(e.key??day(new Date(e.t)))===day(d)
export function entries(d=date()){return readingPaused()?[]:db.data.entries.filter(e=>sameDay(e,d))}
export function dateStamp(){
 const n=new Date(),v=date();v.setHours(n.getHours(),n.getMinutes(),n.getSeconds(),n.getMilliseconds())
 return v.getTime()
}
export function after(d:Date,k:number){
 const r=new Date(d);r.setHours(12,0,0,0);r.setDate(r.getDate()+k);return r
}
export const dateName=(n=date())=>n.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})
export function select(d:Date){
 pointer=day(d)===day()?undefined:new Date(d)
 updateDate()
}
export function updateDate(){
 const value=dateName().replace(/,? \d{4}$/,'')
 for(const el of document.querySelectorAll('.nowdate'))el.textContent=value
 const dock=document.querySelector('.dock .today span');if(dock)dock.textContent=key()===day()?'Today':'Plan'
}
export function homeDate(){
 return div('datebar',btn('Yesterday or previous date',()=>select(after(date(),-1)),'datearrow',icon('left',16)),
  btn('Calendar',()=>open('calendar'),'datechip',icon('today',16),el('span','nowdate'),icon('down',14)),
  btn('Tomorrow or next date',()=>select(after(date(),1)),'datearrow',icon('right',16)))
}
export function stops(d=date()):Stop[]{
 const k=day(d)
 return k===db.data.day?db.data.stops:db.data.routes?.[k]??[]
}
export function dateControls(change:()=>void){
 const step=(n:number)=>{select(n?after(date(),n):new Date());change()}
 return div('turnDay',btn('Previous day',()=>step(-1),'',icon('left',17)),
 btn('Choose date',()=>open('calendar'),'',dateName(),icon('down',15)),btn('Next day',()=>step(1),'',icon('right',17)),
 btn('Go to today',()=>step(0),'todayButton','Today'))
}
export function month(view:Date,choose:(d:Date)=>void){
 const shell=div('month')
 const cursor=new Date(view);cursor.setHours(12,0,0,0);cursor.setDate(1)
 function draw(){
  const nav=(n:number)=>{cursor.setMonth(cursor.getMonth()+n);draw()}
  const label=cursor.toLocaleDateString('en-GB',{month:'long',year:'numeric'})
  const days=div('monthgrid')
  for(const s of ['Mo','Tu','We','Th','Fr','Sa','Su'])days.append(el('span','',s))
  const offset=(cursor.getDay()+6)%7
  const num=after(new Date(cursor.getFullYear(),cursor.getMonth()+1,1),-1).getDate()
  const marks=new Set<string>([...(db.data.meals??[]).map(m=>m.date),...(readingPaused()?[]:db.data.entries.map(e=>e.key??day(new Date(e.t))))])
  for(let i=0;i<Math.ceil((offset+num)/7)*7;i++){
   const d=after(cursor,i-offset),id=day(d)
   const b=btn(dateName(d),()=>choose(d),'datecell',String(d.getDate()))
   b.classList.toggle('outside',d.getMonth()!==cursor.getMonth())
   if(marks.has(id)||stops(d).length)b.classList.add('marked')
   const events=readingPaused()?[]:db.data.entries.filter(e=>sameDay(e,d))
   const flags=[(db.data.meals??[]).some(m=>m.date===id)?'plan':'',...events.map(e=>e.type==='Food'?'food':e.type==='Movement'||e.type==='Movement plan'?'move':e.type==='Body'?'body':e.type==='Journal'?'journal':'')].filter(Boolean)
   if(flags.length){
    const indicators=[...new Set(flags)]
    b.append(div('dayMarks',...indicators.map(name=>el('i',name))))
    b.title=indicators.join(' · ');b.setAttribute('aria-description',b.title)
   }
   if(id===day())b.setAttribute('aria-current','date')
   b.setAttribute('aria-pressed',String(id===key()))
   if(id===key())b.dataset.selected='true'
   days.append(b)
  }
  shell.replaceChildren(div('monthbar',btn('Previous month',()=>nav(-1),'',icon('left',16)),el('strong','',label),btn('Next month',()=>nav(1),'',icon('right',16))),days)
 }
 draw()
 return shell
}
