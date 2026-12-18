import {btn,div,el,h,mono,p,row,say,textBox,report} from './kit.ts'
import {db,tools,panel,open} from './shell.ts'
import {dateControls,dateStamp,key,dateName,select,date,after} from './dates.ts'
import {primary,shortcut,log,hidden} from './tools.ts'
import {names} from './content.ts'
import {icon} from './icons.ts'
import {audioPlayer,voice} from './media.ts'
import {send} from './studio.ts'

function phone(mood=false){
 const {body,d}=panel('Record','recordmenu')
 let clip='',note='',stamp=dateStamp(),dayKey=key(),onMenu=true
 const output=el('output','voicestatus')
 output.setAttribute('aria-live','polite')
 const screen=(s:string)=>{d.dataset.screen=s;send(d,'refresh')}
 const mic=voice(d,s=>{clip=s;review()},s=>{
  output.textContent=s
  if(s)screen(s.startsWith('Waiting')?'Allow mic':s.split(' · ')[1]+'   REC')
  else{if(clip)screen('Play back');else menu()}
 })
 function record(){
  if(clip)return review()
  if(!mic.busy()){
   stamp=dateStamp();dayKey=key();onMenu=false
   send(d,'open')
   body.replaceChildren(mono(dateName()),h('Voice note'),output,p('Up to 45 seconds. Listen before saving to your journal.'),primary('Stop recording',mic.stop))
  }
  return mic.toggle()
 }
 function review(){
  onMenu=false
  const n=textBox('Caption · optional',note);n.maxLength=300;n.oninput=()=>note=n.value
  const save=primary('Keep voice note',async()=>{
   if(!clip)return
   save.disabled=true
   try{
    await db.commit({type:'note',entry:{type:'Journal',t:stamp,key:dayKey,note,tags:[],helped:[],urges:[],mood:[],page:{stamps:[],voice:clip}}},'phone')
    clip=note='';menu();say('Voice note kept in Journal')
   }finally{save.disabled=false}
  })
  body.replaceChildren(mono(dateName(new Date(stamp))),h('Listen back'),audioPlayer(clip),n,save,btn('Discard clip',()=>{clip=note='';menu()}))
 }
 function form(i:number,initial:string[]=[]){
  if(db.data.hidden?.includes(i))return say('This shortcut is hidden in Settings.')
  onMenu=false;send(d,'open');screen(names[i])
  log(i,initial,'',{body,close:menu})
 }
 function menu(){
  onMenu=true;screen('Hello!')
  const voiceKey=btn('Voice note',record,'voicelaunch',icon('music',20),'Voice note',mono('0'))
  const list=div('tilegrid',...names.map((n,i)=>btn(n,()=>form(i),'tile',mono(String(i+1)),icon(['meals','face','leaf','droplet','moon','heart'][i],23),n)).filter((_,i)=>!db.data.hidden?.includes(i)))
  body.replaceChildren(dateControls(menu),list,voiceKey,row(shortcut('journal'),shortcut('book'),shortcut('meals')),el('small','',db.saved?'Saved in this browser.':'Temporary · Turn on device saving in Settings to keep entries.'),btn('Choose quick logs',hidden))
  if(mood){
   const picks=row(...['Calm','Tired','Unsure','Hopeful','Lonely','Stressed'].map(s=>btn(s,()=>{
    screen(s);body.replaceChildren(h(s),primary('Review check-in',()=>form(1,[s])),btn('Choose again',menu))
   },'chip')))
   body.prepend(h('How do you feel?'),picks)
  }
  body.scrollTop=0
 }
 function press(k:number){
  if(clip)return review()
  if(mic.busy()){if([20,21,25,26].includes(k))mic.stop();return}
  if(k>=10&&k<=15)return form(k-10)
  if(k===16)return open('journal')
  if(k===17)return open('calendar')
  if(k===18||k===24)return open('book')
  if(k===20||k===25){void Promise.resolve(record()).catch(report);return}
  if(k===22||k===23){select(after(date(),k===22?-1:1));menu()}
  else menu()
 }
 d.addEventListener('device',e=>press((e as CustomEvent<number>).detail))
 d.addEventListener('keydown',e=>{
  if((e.target as Element).matches('input,textarea')||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
  const i='123456789*0#'.indexOf(e.key)
  if(i>=0){e.preventDefault();if(i===9)send(d,'close');else{send(d,'open');press(10+i)}}
 })
 let showing=key()
 d.addEventListener('resume',()=>{if(!clip&&!mic.busy()&&(onMenu||showing!==key()))menu();showing=key()})
 d.addEventListener('close',()=>{clip=note=''})
 menu()
}
tools.quick=()=>phone()
tools.phone=()=>phone(true)
