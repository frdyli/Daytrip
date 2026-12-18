import {names,groups,letters} from './content.ts'
import {features} from '../domain/registry.ts'
import {seed,readModels,type Data,type Card,type Stop,type Change} from '../domain/model.ts'
import {day} from '../storage/store.ts'
import {waves,sound,tone} from '../audio/sound.ts'
import {btn,el,div,p,h,mono,row,pic,say,textBox,report,type Click} from './kit.ts'
import {db,panel,tools,open,ui,world} from './shell.ts'
import {icon,objectPath} from './icons.ts'
const motifs=['headphones','charm','moon']
const places=['Cloud Bay','Apricot Pier','Moonlit Cove'],hats=['Headphones','Star charm','Silver moon']
export const primary=(label:string,fn:Click)=>btn(label,fn,'primary')
export const shortcut=(id:string)=>btn(features.find(f=>f.id===id)?.label||id,()=>open(id))
export const follow=(id:string)=>()=>open(id)
const status=()=>el('small','',db.saved?'Saved on this browser in plain text.':'Temporary · Reloading clears this session.')
const ask=(title:string,msg:string,yes:string,fn:Click)=>{
 const {body,close}=panel(title)
 body.append(p(msg),primary(yes,async()=>{await fn();close()}),btn('Cancel',close))
}
export const set=(key:Extract<Change,{type:'set'}>['key'],value:Data[typeof key],source:string,seq=db.frame.seq)=>db.commit({type:'set',key,value},source,seq)
export function chips(title:string,options:string[],multi=true,initial:string[]=[]){
 const group=row()
 const all=options.map(name=>{
  const b=btn(name,()=>{
   const on=b.getAttribute('aria-pressed')==='true'
   if(!multi)all.forEach(k=>k.setAttribute('aria-pressed','false'))
   b.setAttribute('aria-pressed',String(!on))
  },'chip')
  b.setAttribute('aria-pressed',String(initial.includes(name)));return b
 })
 group.append(...all)
 return {node:el('fieldset','',el('legend','',title),group),get:()=>all.filter(n=>n.getAttribute('aria-pressed')==='true').map(n=>n.textContent!)}
}
const urgent='For chest pain, trouble breathing, fainting or blood in vomit, seek emergency medical care now. Daytrip cannot check your safety or call for help.'
function message(){
 const {body}=panel('Ask for company'),draft=textBox('Message draft','Hey, I’m having a hard moment. Could you keep me company for a bit? Just chatting about something ordinary would help.',true)
 body.append(p('You decide whether to share this. Nothing gets sent here.'),draft,primary('Select message',()=>{draft.focus();draft.select()}))
}
function care(){
 const {body}=panel('You still deserve care')
 body.append(p(urgent),p('If you’ve purged, please seek prompt medical advice. You don’t have to make up for eating.'),primary('Ask for company',message),shortcut('ground'))
}
function urge(){
 panel('Make a little space').body.append(h('“I’m noticing an urge. I can choose what happens next.”'),p('You can move to a shared space if that feels easier. If you’re hungry or it’s time to eat, you can eat now. There’s no timer to wait out.'),primary('Notice my surroundings',follow('ground')),btn('Ask for company',message))
}
tools.support=()=>{
 const {body}=panel('Support')
 body.append(h('I’m here with you.'),primary('I’m feeling an urge',urge),btn('Something already happened',care),shortcut('ground'),btn('Ask for company',message),el('small','',urgent))
}
tools.low=()=>{
 const {body,close}=panel('Low energy','lowpanel')
 body.append(p('One choice is enough. You don’t have to fill anything in.'),primary('Help me settle',follow('ground')),btn('I’m having an urge',urge),btn('I’d like company',message),btn('That’s enough for now',close))
}
tools.ground=()=>{
 const {body,close}=panel('Grounding')
 const steps=['Find a colour near you. Notice where it starts and ends.','Notice a sound, or the quiet between sounds.','Feel what’s supporting you, like a chair or the floor.','What might make the next moment easier?']
 let i=0
 const prompt=h(steps[0]);prompt.setAttribute('aria-live','polite')
 const cycle=primary('Next',()=>{prompt.textContent=steps[++i];if(i===3)cycle.replaceWith(btn('Ask for company',message))})
 body.append(pic(objectPath('spark'),'breathe'),prompt,cycle,btn('Stop here',close))
}
tools.help=()=>{
 const {body}=panel('How to explore')
 body.append(h('Start anywhere'),p('Drag the canvas or scroll in any direction. Pinch or Shift-scroll to zoom. Tap Explore or press E to see every object. Tap Centre or press 0 to come back. The three round keys on the organizer open Plan, Record and Focus. The little side switch changes its colour.'),
 p('Open Menu or press ⌘ / Ctrl + K to find a tool. Use Tab and Enter, arrow keys to travel and Esc to leave a window. Add Alt to the support shortcuts while typing.'),div('keymap',...features.filter(f=>f.command).map(f=>el('span','',el('kbd','',f.command.toUpperCase()),' '+f.label))),status(),shortcut('settings'))
}
const paused=()=>db.data.until>Date.now()
function demo(line:boolean){
 const {body}=panel(line?'Weight graph':'Calorie scan','review')
 if(paused()){body.append(p('Review is paused. You can still write.'));return}
 const preview=div('sample')
 const go=btn(line?'Show sample line':'Scan sample label',()=>{
  if(line){
   if(preview.childNodes.length){preview.replaceChildren();go.textContent='Show sample line';return}
   const n=el('canvas');n.width=600;n.height=130;n.setAttribute('aria-label','A fictional line with small fluctuations, without a goal or scale.')
   const c=n.getContext('2d')!;c.strokeStyle='#6049be';c.lineWidth=7;c.beginPath();[74,59,77,65,71,56,80,70].forEach((y,i)=>c.lineTo(10+i*82,y));c.stroke()
   preview.append(n);go.textContent='Hide line'
  }else preview.replaceChildren(h('Sample recognised'),p('Fictional label · 180 kcal. This stays out of your log.'))
 })
 if(!line)preview.append(div('barcode'))
 body.append(mono('FICTIONAL DEMO'),p('Only example data is used. No camera, personal measurements or daily targets.'),preview,go)
}
tools.scan=()=>demo(false);tools.graph=()=>demo(true)
export function cover(){
 const n=div('cd')
 for(const s of db.data.stickers??[]){
  const sticker=el('span','sticker',s.glyph);Object.assign(sticker.style,{left:s.x+'%',top:s.y+'%',rotate:s.angle+'deg',fontSize:s.size+'cqw'});n.append(sticker)
 }
 return n
}
export function log(i:number,initial:string[]=[],prefill=''){
 const journal=i===6,extra=[0,1,2,5].includes(i)
 const {body,close}=panel(journal?'Journal':i===5?'Body & weight':names[i]+' check-in')
 const kind=journal?null:chips(...groups[i],true,initial)
 const mood=extra&&i!==1?chips('Mood · Optional',groups[1][1],false):null
 const urges=extra?chips('What else is here?',['Urge to binge','Urge to purge','Urge to restrict','Pressure to exercise','I purged','No urge']):null
 const helped=journal?null:chips('What helped?',['Company','Rest','Music','Grounding','A change of scene'])
 const note=textBox(i===0?'Food names or a memory of the moment':journal?'What’s on your mind?':'Notes · Optional',prefill,true);note.maxLength=1600
 if(kind)body.append(kind.node);else if(tools.disc)body.append(btn('Decorate journal cover',follow('disc'),'miniCD',cover(),'Decorate cover'))
 if(i===0)body.append(note)
 for(const field of [mood,urges,helped])if(field)body.append(field.node)
 if(i!==0)body.append(note)
 const save=primary(journal?'Keep this note':'Save check-in',async()=>{
  const e={t:Date.now(),type:names[i]||'Journal',tags:kind?.get()??[],mood:i===1?kind!.get():mood?.get()??[],urges:urges?.get()??[],helped:helped?.get()??[],note:note.value.trim()}
  if(e.urges.includes('No urge')&&e.urges.length>1)return say('Choose “No urge” alone, or remove it.')
  if(![...e.tags,...e.mood,...e.urges,...e.helped,e.note].some(Boolean))return say('Pick a feeling or add a note first.')
  save.disabled=true
  try{await db.commit({type:'note',entry:e},journal?'journal':i===4?'sleep':'quick')}finally{save.disabled=false}
  close()
  if(e.urges.includes('I purged'))care()
  else if(e.urges.some(x=>x!=='No urge')||e.tags.some(t=>['I’m restricting','I feel driven to exercise','I felt out of control'].includes(t)))open('support')
  else say(db.saved?'Saved in this browser':'Kept for this session')
 })
 if(i===0)body.append(status(),save,shortcut('meals'))
 else body.append(status(),save)
 if([0,5].includes(i))body.append(shortcut(i===0?'scan':'graph'))
}
tools.journal=()=>log(6);tools.sleep=()=>log(4)
function hidden(){
 const {body}=panel('Choose quick logs')
 function draw(){
  const list=db.data.hidden??[],seq=db.frame.seq
  body.replaceChildren(p('Hide a shortcut while keeping its history.'),...names.map((name,i)=>btn(name+' · '+(list.includes(i)?'Hidden':'Shown'),async()=>{await set('hidden',list.includes(i)?list.filter(v=>v!==i):[...list,i],'settings',seq);draw()})))
 }
 draw()
}
tools.quick=()=>{
 const {body,close}=panel('Record','recordmenu')
 body.append(mono(new Date().toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})),
  div('tilegrid',...names.map((n,i)=>btn(n,()=>{close();log(i)},'tile',icon(['meals','face','leaf','droplet','moon','heart'][i],24),n)).filter((_,i)=>!db.data.hidden?.includes(i))),
  row(shortcut('journal'),shortcut('meals')),btn('Choose quick logs',hidden),status())
}
function pause(){
 const {body,close}=panel('Pause review')
 body.append(p('Hide your logbook, reflections and sample previews for a while. Meal plans and postcards will still be visible. You can still write and ask for support. You can’t end this early here. Browser data and device time can be changed.'),
 ...[1,24,72].map(n=>btn('Pause for '+n+(n===1?' hour':' hours'),async()=>{
  await set('until',Date.now()+n*3600000,'book');close();open('book')
 })))
}
function reflect(){
 if(paused())return
 const {body}=panel('What helped?','review')
 const matches=db.data.entries.filter(e=>e.helped.length&&(e.mood.length||e.urges.length)).slice(0,4)
 body.append(p('These appeared together in your notes. They can’t tell us what caused an urge.'),...matches.map(e=>div('paper',h([...e.mood,...e.urges].join(' · ')),p('You marked '+e.helped.join(' and ').toLowerCase()+' as helpful.'))))
 if(!matches.length)body.append(p('A mood or urge and something that helped will appear together here.'))
}
function removeItem(kind:'entries'|'cards',idx:number,seq:number,after:Click){
 const label=kind==='entries'?'note':'postcard'
 ask('Delete this '+label+'?','This also clears undo history. You can’t undo deletion.','Delete '+label,async()=>{
  await db.replace({...db.data,[kind]:db.data[kind].filter((_,j)=>idx!==j)},db.saved,seq);after()
 })
}
tools.book=()=>{
 const {body,close,d}=panel('Logbook'),seq=db.frame.seq
 body.append(row(shortcut('journal'),shortcut('quick')))
 if(paused()){body.append(p('Review is paused until '+new Date(db.data.until).toLocaleString()+'. You can still write.'));return}
 d.classList.add('review')
 const all=readModels(db.data).logbook.map((e,i)=>({e,i})).sort((a,b)=>b.e.t-a.e.t)
 if(!all.length)body.append(p('Your next check-in or journal note will appear here.'))
 body.append(row(btn('Pause review',pause),btn('What helped?',reflect)))
 if(!all.length)return
 const search=textBox('Find a note or feeling'),filters=row(),timeline=div('timeline')
 let count=0,type='All'
 const more=btn('Earlier notes',()=>draw(false))
 function draw(reset=true){
  if(reset){timeline.replaceChildren();count=0}
  const q=search.value.trim().toLowerCase()
  const list=all.filter(({e})=>(type==='All'||e.type===type)&&[e.note,e.type,...e.tags,...e.mood,...e.urges,...e.helped].join(' ').toLowerCase().includes(q))
  for(const {e,i} of list.slice(count,count+15)){
   count++
   const tags=[...new Set([...e.tags,...e.mood,...e.urges])]
   timeline.append(div('paper',mono(new Date(e.t).toLocaleString()),h(e.type),p(tags.join(' · ')),p(e.note),p(e.helped.length?'Helped · '+e.helped.join(', '):''),btn('Delete note',()=>removeItem('entries',i,seq,()=>{close();open('book')}))))
  }
  if(!list.length)timeline.append(p('No matching notes.'))
  more.hidden=count>=list.length
  for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===type))
 }
 for(const choice of new Set(['All',...all.map(({e})=>e.type)]))filters.append(btn(choice,()=>{type=choice;draw()},'chip'))
 search.oninput=()=>draw();body.append(search,filters,timeline,more);draw()
}
export async function rollover(){if(db.data.day!==day())await db.commit({type:'day',date:day()},'day')}
tools.day=async()=>{
 await rollover()
 const {body,close}=panel('My day')
 const redraw=()=>{
  const seq=db.frame.seq,stops=readModels(db.data).day.slice()
  const update=async()=>{await set('stops',stops,'day',seq);redraw()}
  const edit=(i=-1)=>{
   const modal=panel(i<0?'Add a stop':'Edit stop'),n=textBox('One thing for today',stops[i]?.[0]);n.maxLength=60
   modal.body.append(n,row(...['Call a friend','Tidy my desk','Study','Read a chapter'].map(s=>btn(s,()=>{n.value=s}))),
    primary('Save stop',async()=>{
     if(!n.value.trim())return say('Add a few words first.')
     if(i<0)await db.commit({type:'stop',stop:[n.value.trim(),5,'custom']},'day')
     else{const r:Stop=[...stops[i]];r[0]=n.value.trim();stops[i]=r;await update()}
     modal.close();redraw()
    }))
   if(i>=0){
    const move=async(j:number)=>{const [stop]=stops.splice(i,1);stops.splice(j,0,stop);await update();modal.close()}
    const r=row()
    if(i>0)r.append(btn('Move earlier',()=>move(i-1)))
    if(i<stops.length-1)r.append(btn('Move later',()=>move(i+1)))
    modal.body.append(r)
   }
   if(i>=0&&stops[i][2]==='custom')modal.body.append(btn('Remove from today',async()=>{stops.splice(i,1);await update();modal.close()}))
  }
  const list=div('itinerary')
  stops.forEach(([label,id,act,done],i)=>{
   const tick=btn((done?'Reopen ':'Complete ')+label,async()=>{stops[i]=[label,id,act,!done];await update()},'tick',done?icon('ok',18):'')
   tick.setAttribute('aria-pressed',String(!!done))
   list.append(div('stop',tick,btn(label,()=>features.some(f=>f.id===act)?open(act):edit(i),'link'),btn('Edit '+label,()=>edit(i),'edit',icon('pencil',16))))
  })
  body.replaceChildren(mono(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})),h(db.data.name?'Hello, '+db.data.name:'Today’s route'),list,primary('Add a stop',()=>edit()),row(shortcut('quick'),shortcut('focus'),shortcut('meals'),shortcut('ideas')),el('small','','The route resets each day. Take any stops you want.'),btn('Done',close))
 }
 redraw()
}
export function download(file:Blob,name:string){
 const a=el('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
export const postcard=(card:Card)=>{
 const n=div('cardview view'+card.place,pic(objectPath(motifs[card.hat]),'motif'),mono(places[card.place]),el('b','',card.stamp))
 if(card.art)n.replaceChildren(pic(card.art,'art'))
 return n
}
export function card(text='',stamp='Here today'):Card{
 return {place:db.data.place,hat:db.data.hat,date:new Date().toLocaleDateString(undefined,{weekday:'short',month:'long',day:'numeric'}),stamp,text}
}
async function png(c:Card){
 const canvas=el('canvas'),ctx=canvas.getContext('2d')!
 canvas.width=1200;canvas.height=900
 const scene=pic(c.art??objectPath(motifs[c.hat]))
 await scene.decode()
 ctx.fillStyle='#faf8f4';ctx.fillRect(0,0,1200,900)
 if(c.art)ctx.drawImage(scene,38,38,1124,570)
 else{
  ctx.fillStyle=['#c5d5df','#e2cac5','#b1b6ca'][c.place];ctx.fillRect(38,38,1124,570)
  ctx.fillStyle='#ffffff4d'
  for(let x=38;x<1162;x+=70)ctx.fillRect(x,38,Math.min(35,1162-x),570)
  for(let y=38;y<608;y+=70)ctx.fillRect(38,y,1124,Math.min(35,608-y))
  ctx.drawImage(scene,340,60,520,520)
 }
 ctx.fillStyle='#22233e';ctx.font='44px Fraunces';ctx.fillText(places[c.place]+'   ✦   '+c.stamp,46,673,1100)
 ctx.font='30px DM'
 const chunks=Array.from(c.text).slice(0,167)
 for(let i=0;i<3;i++)ctx.fillText(chunks.slice(i*56,i*56+56).join(''),46,729+i*43,1100)
 ctx.font='22px monospace';ctx.fillText('DAYTRIP    /    '+c.date,46,865)
 canvas.toBlob(b=>b?download(b,'Daytrip-postcard.png'):say('Couldn’t create the PNG.'))
}
export function post(text=''){
 const {body,close}=panel('Make a postcard')
 const stamps=chips('Pick a stamp',['Asked for help','Made space','Tried again','Just here','Small joy'],false)
 const note=textBox('A message to future me',text,true);note.maxLength=1600
 body.append(postcard(card()),stamps.node,note,primary('Add to passport',async()=>{
  await db.commit({type:'post',card:card(note.value.trim(),stamps.get()[0])},'post');close();open('passport')
 }),el('small','','Postcards remain visible during review pauses.'),status())
}
tools.post=()=>post()
tools.mail=()=>{
 const {body,close}=panel('Letters')
 let i=Math.floor(Date.now()/86400000)%letters.length
 function draw(){
  const l=letters[i]
  body.replaceChildren(postcard(card('',l[0])),p(l[1]),...[2,4].map(k=>btn(l[k],()=>body.replaceChildren(h(l[k]),p(l[k+1]),primary('Keep as a postcard',()=>{close();post(l[k+1])}),btn('Try the other path',draw)))),btn('Next letter',()=>{i=(i+1)%letters.length;draw()}))
 }
 draw()
}
tools.passport=()=>{
 const {body,close}=panel('Passport')
 function draw(){
  const seq=db.frame.seq
  const choices=(key:'place'|'hat'|'decor',items:string[])=>row(...items.map((s,i)=>{
   const b=btn(s,async()=>{await set(key,i,'passport',seq);draw()},'chip');b.setAttribute('aria-pressed',String((db.data[key]??0)===i));return b
  }))
  const window=postcard(card('','Daytrip'))
  window.classList.add('decor'+(db.data.decor??0))
  body.replaceChildren(window,h('Postcard motif'),choices('hat',hats),h('Destination'),choices('place',places),h('Canvas tint'),choices('decor',['Porcelain','Powder blue','Rose']),h('My postcards'),row(shortcut('post'),shortcut('mail')))
  if(db.data.finds?.length)body.append(p('Souvenirs · '+db.data.finds.join('  ✦  ')))
  readModels(db.data).passport.forEach((c,i)=>body.append(div('paper',postcard(c),mono(c.date),p(c.text),row(btn('Save PNG',()=>png(c)),btn('Delete postcard',()=>removeItem('cards',i,seq,()=>{close();open('passport')}))),...(c.text.length>167?[el('small','','The PNG includes the first 167 characters.')]:[]))))
 }
 draw()
}
let end=0,left=600,total=600,focusText='',rest=false
function reset(){end=0;left=total=600;focusText='';rest=false;ui.height=0;ui.inFocus=false}
function tick(){
 if(end){
  left=Math.max(0,Math.ceil((end-Date.now())/1000))
  if(!left){end=0;ui.inFocus=false;tone(825,.55);say('Time for a pause')}
 }
 ui.height=rest?left/total:1-left/total
 ui.focus=left?String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'):'Done'
 document.querySelectorAll('.clock').forEach(n=>{if(n.textContent!==ui.focus)n.textContent=ui.focus})
 document.querySelectorAll('.startclock').forEach(n=>{const label=end?'Pause':left?'Start':'Start again';n.textContent=label;n.setAttribute('aria-label',label)})
}
function radioButton(){
 const b=btn('Play ocean sounds',()=>{waves(!sound.radio);ui.refresh();update()})
 function update(){b.textContent=sound.radio?'Pause ocean sounds':'Play ocean sounds';b.setAttribute('aria-label',b.textContent)}
 update();return b
}
tools.radio=()=>panel('Coastal radio').body.append(pic(objectPath('stereo'),'toolart'),h('01 / Cloud Bay'),p('Waves made on your device.'),radioButton(),row(shortcut('tape'),shortcut('chord')))
tools.focus=()=>{
 const {body,close}=panel('Focus')
 const n=textBox('One thing for now',focusText);n.maxLength=70;n.oninput=()=>focusText=n.value
 const pick=(m:number,breakTime=false)=>{end=0;ui.inFocus=false;total=left=m*60;rest=breakTime;tick()}
 body.append(n,el('output','clock',ui.focus),row(...[5,10,25].map(m=>btn(m+' min',()=>pick(m))),btn('Break',()=>pick(5,true))),
 btn('Start',()=>{tick();if(end)end=0;else{if(!left)left=total;ui.inFocus=true;end=Date.now()+left*1000}tick()},'primary startclock'),btn('Show on organizer',()=>{ui.inFocus=true;close();ui.home()}),radioButton(),btn('End session',()=>{reset();tick();close()}),el('small','','For study or creative time. Leave this window and your timer keeps running in this tab.'))
 tick()
}
tick();setInterval(tick,500)
function storage(){
 const {body,close}=panel('Backup & restore')
 const pass=el('input');pass.type='password';pass.autocomplete='new-password';pass.placeholder='Passphrase · 10 or more characters';pass.setAttribute('aria-label','Passphrase')
 const file=el('input');file.type='file';file.setAttribute('aria-label','Backup file')
 body.append(p('Your backup includes your current notes, settings and postcards. Keep your passphrase somewhere safe. It can’t be recovered.'),pass,primary('Download encrypted backup',async()=>{
  const {pack}=await import('../storage/backup.ts');download(await pack(db.data,pass.value),'Daytrip.dt2')
 }),h('Restore a backup'),file,btn('Review backup',async()=>{
  const f=file.files?.[0];if(!f||f.size>64000000)return say('Choose a backup under 64 MB.')
  const {unpack}=await import('../storage/backup.ts')
  let data
  try{data=await unpack(f,pass.value)}catch{return say('Check the passphrase and backup file. Nothing changed.')}
  const seq=db.frame.seq,restored={...data,until:Math.max(data.until,db.data.until)}
  ask('Replace this session?',data.cards.length+' postcards and '+data.entries.length+' entries will replace your data and undo history. Your save mode stays the same.','Restore',async()=>{
   await db.replace(restored,db.saved,seq);close();say('Backup restored.')
  })
 }))
}
function settings(){
 const {body,close}=panel('Settings')
 const name=textBox('Your name',db.data.name);name.maxLength=22
 const draw=()=>{
  const seq=db.frame.seq
  const choose=(key:'light'|'weather',opts:string[],value:string)=>row(...opts.map(k=>{
   const b=btn(k,async()=>{await set(key,k,'settings',seq);draw()},'chip');b.setAttribute('aria-pressed',String(k===value));return b
  }))
  const history=(type:'undo'|'redo')=>{
   const b=btn(type==='undo'?'Undo':'Redo',async()=>{await db.commit({type},'settings',seq);name.value=db.data.name;draw()})
   b.disabled=!db.frame[type==='undo'?'past':'future'].length;return b
  }
  body.replaceChildren(status(),...(db.error?[p(db.error)]:[]),primary(db.saved?'Switch to temporary mode':'Save on this device',async()=>{
   if(db.saved)ask('Remove saved copy?','Keep the current session in memory and erase this browser’s stored copy. Other tabs will reset.','Switch to temporary',async()=>{await db.replace(db.data,false,seq);draw()})
   else{await db.enable();draw()}
  }),row(history('undo'),history('redo'),btn('Backup & restore',storage)),h('Appearance & motion'),btn('Organizer case',follow('style')),
  choose('light',['clock','day','sunset','night'],db.data.light??(db.data.dark?'night':db.data.sunset?'sunset':'clock')),
  choose('weather',['clear','petals','fireflies','rain','snow'],db.data.weather??'clear'),
  btn(db.data.lite?'Turn off Lightweight':'Lightweight mode',async()=>{await set('lite',!db.data.lite,'settings',seq);draw()}),
  h('How should we greet you?'),name,btn('Save name',async()=>{await set('name',name.value.trim(),'settings',seq);draw();say('Name saved')}),
  btn('Choose quick logs',hidden),h('Tools'),row(...features.filter(f=>['help','passport','radio','blueprint'].includes(f.id)).map(f=>shortcut(f.id))),
  p('Daytrip is not medical care or emergency response. Local saves are readable by anyone with access to this browser profile. Your phone and laptop have separate saves.'),
  btn('Erase everything',()=>ask('Erase everything?','Remove all Daytrip data from this browser, including postcards and preferences. You can’t undo this.','Erase all data',async()=>{
   await db.replace(seed(day()),false,seq,true);reset();waves(false);sound.on=false;ui.home();ui.refresh()
   document.querySelectorAll('dialog').forEach(n=>n.close());close();say('Session reset')
  })))
 }
 draw()
}
tools.settings=settings
export function observe(){
 const refresh=ui.refresh
 let generation=db.generation
 db.onChange=()=>{
  if(generation&&generation!==db.generation){
   document.querySelectorAll('dialog').forEach(d=>d.close());reset()
  }
  generation=db.generation
  if(paused())document.querySelectorAll<HTMLDialogElement>('dialog.review').forEach(d=>d.close())
  refresh();if(db.trace.length===4)db.trace.push('Render · '+world.scene)
 }
 setInterval(()=>{if(!document.querySelector('dialog[open]'))rollover().catch(report)},30000)
}
