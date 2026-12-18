import {db,tools,panel} from './shell.ts'
import {el,btn,div,h,row,p,say,report} from './kit.ts'
import {date,dateName,readingPaused} from './dates.ts'
import {logMoment,moment,mode} from './daydata.ts'
import {day} from '../storage/store.ts'
type Segment={id:string;start:number;end:number}
type Bridge={
 isNativePlatform:()=>boolean
 getPlatform:()=>string
 nativePromise:(plugin:string,method:string,args:object)=>Promise<{rows?:Segment[];id?:string}|undefined>
}
const cap=(window as Window&{Capacitor?:Bridge}).Capacitor
const ios=cap?.isNativePlatform()&&cap?.getPlatform()==='ios'
const invoke=(method:string,args:object={})=>cap!.nativePromise('DaytripHealth',method,args)
export async function cancelReminder(){if(ios)await invoke('cancelReminder')}
function field(type:string,label:string){
 const input=el('input')
 input.type=type;input.setAttribute('aria-label',label)
 return {input,wrap:el('label','stack',label,input)}
}
if(ios)tools.apple=()=>{
 const {body,d}=panel('Apple Health & reminders')
 const preview=div('stack'),feedback=el('output')
 feedback.setAttribute('role','status')
 const when=date()
 const fmt=(n:number)=>new Date(n).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 const load=async(kind:'workouts'|'sleep')=>{
  if(readingPaused())return say('Review is paused.')
  const type=kind==='workouts'?'Movement':'Sleep'
  preview.replaceChildren(p('Checking Apple Health…'))
  try{
   const result=await invoke('preview',{kind,day:when.getTime()})
   if(!d.open)return
   const list=result?.rows??[]
   preview.replaceChildren(p(list.length?'Choose individual records to copy. Sources and sleep stages may overlap.':'No records visible. You can check access in Health.'))
   for(const record of list){
    if(!record.id||day(new Date(record.end))!==day(when))continue
    const exists=()=>db.data.entries.some(e=>e.remoteId===record.id)
    const save=btn(exists()?'Already imported':'Import entry',async()=>{
     if(exists())return
     save.disabled=true
     try{
      await logMoment(moment(type,type==='Sleep'?'Sleep interval':'Workout',{tags:['Apple Health'],remoteId:record.id,t:record.end,key:day(when)}))
      save.textContent='Imported';save.setAttribute('aria-label','Imported')
     }catch(e){save.disabled=false;report(e)}
    })
    save.disabled=exists()
    preview.append(div('paper',h(type),p(fmt(record.start)+' – '+fmt(record.end)),save))
   }
  }catch(e){preview.replaceChildren();report(e)}
 }
 const a=field('datetime-local','Fell asleep'),b=field('datetime-local','Woke up'),confirm=div('stack')
 const review=btn('Review sleep interval',()=>{
  const start=a.input.valueAsNumber,end=b.input.valueAsNumber
  const from=new Date(a.input.value).getTime(),to=new Date(b.input.value).getTime()
  if(!Number.isFinite(start+end+from+to)||to<=from||to>Date.now()||to-from>86400000)return say('Choose a past sleep interval of up to one day.')
  const send=btn('Write this interval to Apple Health',async()=>{
   send.disabled=true
   try{
    await invoke('saveSleep',{confirmed:true,start:from,end:to})
    confirm.replaceChildren(p('Saved in Apple Health. Manage or erase this copy in Health.'))
    a.input.value='';b.input.value=''
   }catch(e){send.disabled=false;report(e)}
  },'primary')
  confirm.replaceChildren(h('Confirm times'),p(fmt(from)+' – '+fmt(to)),p('This creates a new record in Health. Check for overlapping sleep before saving.'),send,btn('Cancel',()=>confirm.replaceChildren()))
 })
 a.input.oninput=b.input.oninput=()=>confirm.replaceChildren()
 const time=field('time','Daily reminder')
 time.input.value='09:00'
 const reminder=btn('Enable reminder',async()=>{
  const [hour,minute]=time.input.value.split(':').map(Number)
  if(!Number.isInteger(hour)||!Number.isInteger(minute))return say('Choose a time.')
  await invoke('reminder',{hour,minute});feedback.textContent='Reminder set for '+time.input.value
 })
 body.append(h('A moment for yourself'),p('That’s the entire reminder. No personal details appear on the lock screen.'),time.wrap,row(reminder,btn('Turn reminder off',async()=>{await cancelReminder();feedback.textContent='Reminder off.'})),feedback,
 h('Apple Health · '+dateName(when)),p('Nothing syncs automatically. Request access for each type, then review the times before copying. Deleting your Daytrip data leaves your Health records intact.'))
 if(mode()==='hidden'||readingPaused()){body.append(p('Record review is unavailable while numbers are hidden or review is paused.'));return}
 body.append(row(btn('Preview workouts',()=>load('workouts')),btn('Preview sleep intervals',()=>load('sleep'))),preview,h('Write a sleep interval'),a.wrap,b.wrap,review,confirm)
}
