import {workerURL} from '../rendering/policy.ts'
import {effects} from '../rendering/fx.ts'
import {observe,rollover} from './tools.ts'
import {features,scenes,type Scene} from '../domain/registry.ts'
import {sound,tone,waves} from '../audio/sound.ts'
import {el,div,pic,btn,mono,say} from './kit.ts'
import {db,world,quality,ui,still,pref,open,rescue,menu,tools,restored} from './shell.ts'
let combo=''
const toys=['arcade','quest','paint','thread','disc','chord','tide','pet','tv','phone','sudo','gravity off','gravity on','xyzzy']
async function souvenir(id:string){const game=await import('./play.ts');await game.find(id)}
for(const name of toys)tools[name]=async()=>{await import('./play.ts');return tools[name]()}
for(const id of ['learn','blueprint'])tools[id]=async()=>{const lab=await import('./blueprint.ts');lab.blueprint(id==='learn'?'Learning lab':'Atlas')}
const main=document.querySelector('main')!,stage=div('stage'),settings=el('header')
const logo=btn('Daytrip home',()=>ui.go(0),'logo',pic('./icon.svg'),'Daytrip')
const music=btn('Music',()=>{sound.on=!sound.on;if(!sound.on)waves(false);else tone();ui.refresh()},'glass')
const blue=btn('Blueprint',()=>open('blueprint'),'glass blue',el('i','','⌘'),el('span','','Blueprint'))
const menuBtn=btn('Menu',menu,'glass menub','Menu',el('i','','☰'))
settings.append(logo,music,blue,menuBtn)
const chapter=mono(''),prev=btn('Previous scene',()=>ui.go(world.target-1),'navkey','←'),next=btn('Next scene',()=>ui.go((world.target+1)%5),'navkey','→')
const dots=scenes.map((s,i)=>btn('Visit '+s,()=>ui.go(i),'dot',el('i')))
const route=div('route',prev,...dots,next)
const footer=el('footer','',rescue(),chapter,route)
main.append(stage,settings,footer)
const pages=scenes.map(name=>{const n=el('section',name.toLowerCase());n.setAttribute('aria-label',name);stage.append(n);return n})
const [pocket,meadow,picnic,sky,aurora]=pages
const pip=()=>pic('./pip0.svg','pip')
const stars=(n:number)=>div('glints',...Array.from({length:n},(_,i)=>el('i','tw t'+i,'✦')))
const linked=(s:Scene,ids:string[],cls:string)=>features.filter(f=>f.anchor===s&&ids.includes(f.id)).map(f=>btn(f.label,()=>open(f.id),cls+' '+f.id,f.label))
let cartridge=0
const picks=()=>features.filter(f=>!['support','ground','low'].includes(f.id))
function choose(d:number){
 if(world.power==='ready')world.boot(true)
 const all=picks();cartridge=(cartridge+all.length+1+d)%(all.length+1);screen()
}
function play(){
 if(world.power==='ready'){world.boot(still());[440,659,880].forEach((n,i)=>tone(n,.36,.1*i));screen()}
 else if(world.power==='playing'){if(cartridge)open(picks()[cartridge-1].id);else ui.go(1)}
}
function back(){if(world.power==='ready')menu();else{world.power='ready';cartridge=0;screen()}}
const lcd=btn('Power on',play,'lcd'),call=btn('Power on',play,'power')
const shell=div('console')
let powerState=''
function screen(){
 powerState=world.power
 const ready=powerState==='ready',booting=powerState==='booting'
 const name=cartridge?picks()[cartridge-1].label:'Meadow'
 const label=ready?'Power on':booting?'Starting…':cartridge?'Open '+name:'Enter world'
 for(const b of [call,lcd])b.setAttribute('aria-label',label)
 call.replaceChildren(el('span','powericon',ready?'':'→'),label)
 lcd.className='lcd '+powerState
 if(booting)lcd.replaceChildren(mono('DAYTRIP'),div('meter'))
 else if(ready)lcd.replaceChildren(div('tinyfield',pip(),stars(3)),el('strong','pixel','PRESS START'))
 else lcd.replaceChildren(mono('◂   '+(cartridge+1)+' / '+(picks().length+1)+'   ▸'),pip(),el('strong','pixel',name))
 shell.dataset.power=powerState
}
const dpad=div('dpad',...['Up','Right','Down','Left'].map((d,i)=>btn('D-pad '+d,()=>choose((i===0||i===3)?-1:1),'dir dir'+i,'▲')),el('i'))
const joy=div('joy',btn('B · Back',back,'key keyb','B'),btn('A · Choose',play,'key keya','A'))
const label=div('printed',el('b','','Daytrip'),el('em','','pocket'),el('sup','','™'))
const bead=div('chain',...Array.from({length:24},(_,i)=>{const t=i/23,n=el('i');n.style.left=(Math.sin(t*2.96)*65+t*18)+'%';n.style.top=(t*100)+'%';return n}))
const charm=btn('Star charm',()=>ui.flash(),'charm',bead,pic('./charm.svg'))
shell.append(charm,div('bezel',el('i','led'),lcd),label,dpad,joy,
 div('micro',btn('Select cartridge',()=>choose(1),'','SELECT'),btn('Start',play,'','START')),
 div('speaker',...Array.from({length:6},()=>el('i'))),el('span','heart','♥'))
screen()
const consoleRoot=div('device',shell)
const intro=div('intro',div('eyebrow',el('i'),' A POCKET WORLD',el('i')),el('h1','','A little',el('br'),el('em','','side quest?'),el('sup','','✦')),div('cta',call,pic('./loop.svg','loop')),
 btn('How to play',()=>open('help'),'how','How to play  ↗'))
pocket.append(div('rug'),div('vignette'),intro,consoleRoot,stars(6))
for(let i=0;i<9;i++)pocket.append(pic('./daisy.svg','daisy f'+i))
const door=btn('Open the door',()=>{ui.go(2);if(lighting()==='night')return souvenir('Moon key')},'door',el('i'),mono('Picnic ↗'))
const critter=btn('Visit Pip',()=>open('pet'),'critter',pip())
meadow.append(div('tint'),el('h2','sceneTitle','The meadow'),div('thoughts',...linked('Meadow',['day','quick','phone','tv'],'bubble')),door,critter,stars(5))
const board=div('board')
for(const b of linked('Picnic',['book','passport','post','journal','mail','disc'],'object')){
 const name=b.textContent!;b.replaceChildren(div('print',b.classList.contains('book')?pip():el('i','','✦')),el('span','caption',name));board.append(b)
}
picnic.append(div('rug'),board,stars(3))
const basket=btn('Float with Pip',()=>open('focus'),'balloon',div('globe',el('i','','✦')),pip(),div('basket'))
const counter=el('output','time','15:00')
sky.append(div('tint'),basket,div('flight',el('h2','','Above the clouds'),counter,...linked('Sky',['focus','radio','chord'],'bubble')),stars(4))
let breathing=false
const breathe=btn('Follow the light',()=>{
 breathing=!breathing;breathe.setAttribute('aria-pressed',String(breathing))
 breathe.textContent=breathing?'Stop following':'Follow the light'
 if(!breathing)nightTitle.textContent='Drift awhile'
},'bubble')
const nightTitle=el('h2','','Drift awhile')
const quiet=btn('Quiet light',()=>{main.classList.toggle('quiet')},'bubble','Quiet light')
aurora.append(div('ribbon'),div('ribbon ribbon2'),div('starscape'),div('nightdesk',pip(),nightTitle,div('choices',...linked('Aurora',['sleep','tide'],'bubble'),breathe,quiet)),stars(6))
let last=0,painted=-1,clock='',hold=0
ui.go=i=>{
 world.go(i,still());main.classList.remove('quiet')
 const idx=world.target
 if(idx!==4&&breathing)breathe.click()
 pages.forEach((n,j)=>{n.inert=j!==idx})
 chapter.textContent='0'+(idx+1)+'  /  '+world.scene.toUpperCase();main.dataset.scene=world.scene;main.classList.toggle('entering',idx===1&&world.pos<1)
 dots.forEach((n,j)=>n.setAttribute('aria-current',String(j===idx)));prev.disabled=idx===0
 paint(world.pos);tone(335,.14);document.title='Daytrip · '+world.scene
}
function paint(pos:number){
 if(painted===pos)return
 painted=pos
 pages.forEach((page,j)=>{
  const d=j-pos,off=Math.abs(d)>=.9999
  page.hidden=off
  if(!off){page.style.transform=d?'translate3d(0,'+(d*15)+'%,0) scale('+(1-d*.19)+')':''
   page.style.opacity=String(Math.min(1,1.48*(1-Math.abs(d))))}
 })
}
function lighting(){
 const h=new Date().getHours(),s=db.data
 return s.light&&s.light!=='clock'?s.light:s.dark?'night':s.sunset?'sunset':h>=20||h<6?'night':h>=17?'sunset':'day'
}
ui.refresh=()=>{
 clock=lighting();main.dataset.light=clock;document.body.dataset.light=clock;main.dataset.decor=String(db.data.decor??0);main.dataset.place=String(db.data.place)
 document.body.classList.toggle('lite',still())
 document.querySelectorAll<HTMLImageElement>('main .pip').forEach(n=>n.src='./pip'+db.data.hat+'.svg')
 music.textContent=sound.on?'♫  On':'♫  Off';music.setAttribute('aria-pressed',String(sound.on))
 if(still()){world.go(world.target,true);shell.style.transform='';critter.style.translate=''}
}
ui.flash=()=>{shell.animate(still()?[{opacity:.8},{opacity:1}]:[{rotate:'0deg'},{rotate:'-8deg'},{rotate:'6deg'},{rotate:'0deg'}],{duration:420});void souvenir('Wish').catch(()=>say('Star charm ✦'))}
const fx=effects(main,aurora,world,quality,still,ui)
function loop(t:number){
 const dt=t-last;last=t
 quality.add(dt);fx(t,db.data.weather??'clear')
 const pos=world.advance(dt)
 if(powerState!==world.power)screen()
 paint(pos)
 if(world.scene==='Meadow'&&!document.querySelector('dialog[open]')){
  if(!still()&&quality.tier)critter.style.translate=(Math.sin(world.time*.47)*15)+'vw 0'
  if(critter.dataset.state!==world.pip)critter.dataset.state=world.pip
 }
 if(world.scene==='Sky'){
  if(counter.textContent!==ui.focus)counter.textContent=ui.focus
  if(!still())basket.style.setProperty('--rise',String(ui.height))
 }
 if(world.scene==='Aurora'){
  const phase=world.time*.72
  if(!still()&&quality.tier>0)aurora.style.setProperty('--breath',String((1-Math.cos(phase))*.22))
  const label=still()?'At your own pace':Math.sin(phase)>=0?'Breathe in':'Breathe out'
  if(breathing&&nightTitle.textContent!==label)nightTitle.textContent=label
 }
 requestAnimationFrame(loop)
}
const points=new Map<number,[number,number]>()
let pinch=0,swipe=0,when=0
main.addEventListener('pointerdown',e=>{
 if((e.target as HTMLElement).closest('button'))return
 points.set(e.pointerId,[e.clientX,e.clientY]);swipe=e.clientY;when=performance.now()
 if(world.scene==='Aurora')hold=window.setTimeout(()=>main.classList.add('quiet'),520)
})
main.addEventListener('pointermove',e=>{
 if(!still()&&e.pointerType==='mouse'&&quality.tier>0){
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
  if(!world.target)shell.style.transform='perspective(1000px) rotateX('+(-y*10)+'deg) rotateY('+(x*12)+'deg) rotateZ(9deg)'
  if(world.scene==='Meadow'&&(e.target as HTMLElement).closest('.critter'))world.touch()
 }
 if(points.has(e.pointerId))points.set(e.pointerId,[e.clientX,e.clientY])
 if(points.size===2){
  const [a,b]=Array.from(points.values()),d=Math.hypot(a[0]-b[0],a[1]-b[1]);pinch||=d
  if(Math.abs(d-pinch)>54){ui.go(world.target+(d>pinch?-1:1));points.clear();pinch=0}
 }
})
for(const evt of ['pointerup','pointercancel'] as const)window.addEventListener(evt,e=>{
 clearTimeout(hold)
 if(points.has(e.pointerId)&&!pinch&&evt==='pointerup'&&Math.abs(swipe-e.clientY)>48&&performance.now()-when<750)ui.go(world.target+Math.sign(swipe-e.clientY))
 points.delete(e.pointerId);pinch=0
 if(e.target!==quiet)main.classList.remove('quiet')
})
let wheel=0
main.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)<10||performance.now()-wheel<850)return;wheel=performance.now();ui.go(world.target+Math.sign(e.deltaY))},{passive:true})
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.repeat)return
 const key=e.key.toLowerCase()
 if((e.ctrlKey||e.metaKey)&&key==='k'){e.preventDefault();menu();return}
 const form=(e.target as HTMLElement).matches('input,textarea,select,[contenteditable]')
 if(e.ctrlKey||e.metaKey||(form&&!e.altKey))return
 if(!form&&!document.querySelector('dialog[open]')){
  combo=(combo+key.replace('arrow','')).slice(-40)
  if(combo.endsWith('upupdowndownleftrightleftrightba')){void souvenir('Pixel cat');open('sudo');return}
 }
 const f=features.find(f=>f.command===key)
 if(combo.endsWith('leftrightleftrightb'))return
 if(f&&(['h','g','l'].includes(key)||!document.querySelector('dialog[open]'))){e.preventDefault();open(f.id);return}
 if(document.querySelector('dialog[open]'))return
 if(main.classList.contains('quiet')&&['escape','tab','enter',' '].includes(key)){main.classList.remove('quiet');if(key!=='tab'){e.preventDefault();return}}
 if(key==='escape'){main.classList.remove('quiet');if(!world.target&&world.power!=='ready')back()}
 if(key==='/'){e.preventDefault();menu()}
 if(key==='arrowdown'||key==='pagedown')ui.go(world.target+1)
 if(key==='arrowup'||key==='pageup')ui.go(world.target-1)
 if(key==='arrowleft'||key==='arrowright'){
  const d=key==='arrowleft'?-1:1
  if(world.target===0&&world.power==='playing')choose(d);else ui.go(world.target+d)
 }
 if(key==='enter'&&e.target===document.body&&world.target===0)play()
})
db.onChange=ui.refresh;pref.onchange=ui.refresh
ui.refresh();ui.go(0);requestAnimationFrame(loop)
setInterval(()=>{if(clock!==lighting())ui.refresh()},30000)
await restored;ui.refresh()
observe();main.dataset.ready='true';rollover().catch(()=>say('Please reopen My day'))
if(db.error)say(db.error)
if('serviceWorker' in navigator)navigator.serviceWorker.register(workerURL('cache')).catch(()=>say('Offline mode unavailable'))
