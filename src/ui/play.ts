import {btn,div,el,pic,mono,p,h,row,say,textBox,drag,slider,report} from './kit.ts'
import {tools,db,open,ui,panel,still} from './shell.ts'
import {set,primary,shortcut,log,card,download} from './tools.ts'
import {tone,sound} from '../audio/sound.ts'
import {groups} from './content.ts'
import type {Sticker} from '../domain/model.ts'

const clamp=(x:number,min=0,max=100)=>Math.max(min,Math.min(x,max))
const quests=[
 ['Wish','Touch the dangling star on the console.'],
 ['Moon key','Walk through the meadow door at night. You can set the light.'],
 ['Octave','Play the word “Pip” on the cloud piano.'],
 ['Feather','The command “gravity off” makes things lighter.'],
 ['Pearl','Drop three stars into the tide.'],
 ['Butterfly','Take Pip on a butterfly chase.'],
 ['Arcade ribbon','Give the star a lift in Star ferry.'],
 ['Pixel cat','Try the old Konami code with the windows closed.']
]
export async function find(id:string){
 if(db.data.finds?.includes(id))return
 await db.commit({type:'find',id},'quest')
 tone(776,.4);tone(988,.6,.16);say('Souvenir · '+id+' ✦')
}
tools.quest=()=>{
 const {body}=panel('A little side quest?')
 body.append(p('These can wait forever. Your souvenirs live in Passport.'),...quests.map(([id,hint])=>db.data.finds?.includes(id)?h('✦  '+id):p('◇  '+hint)),row(shortcut('arcade'),shortcut('chord'),shortcut('tide'),shortcut('pet')))
}
tools.pet=()=>{
 const {body}=panel('Pip’s garden')
 const cat=pic('pip'+db.data.hat+'.svg','pip'),poem=p(db.data.entries.length?'“I’m glad you stopped by again.”':'“There’s room for two in this patch of sun.”')
 const garden=div('garden',cat)
 function act(i:number){
  const action=['prrr…','A butterfly! Let’s follow it.','An excellent place for a tiny nap.'][i]
  poem.textContent=action
  if(i===1){void find('Butterfly').catch(report);garden.classList.add('flutter')}
  if(!still())cat.animate([{transform:'none'},{transform:['rotate(-10deg) scale(1.12)','translate(46px,-45px) rotate(12deg)','rotate(-28deg) scale(1,.77)'][i]},{transform:'none'}],{duration:900})
  tone(600+120*i,.32)
 }
 body.append(garden,poem,row(...['Ear rub','Chase','Nap'].map((s,i)=>btn(s,()=>act(i)))),shortcut('passport'))
}
tools.phone=()=>{
 const {body,close}=panel('Pip’s phone')
 const replies=['Calm','Tired','Unsure','Hopeful','Lonely','Stressed']
 const display=div('chat',mono('PIP  •  NOW'),p('What’s the weather like in your head?'))
 body.append(div('phonecase',display,div('keys',...replies.map((s,i)=>btn(s,()=>{
  tone(390+i*60,.23);display.replaceChildren(mono('YOU  ·  '+s),p('Pip  ♥  I’m here. Thanks for telling me.'),
  btn('Review check-in',()=>{close();log(1,[s])}))
 },'',mono('0'+(i+1)),s)))),p('Replies stay here unless you save a check-in.'))
}
tools.tv=()=>{
 const {body,close}=panel('Mood TV'),moods=groups[1][1]
 let ch=0
 const title=h(''),eye=div('eye',el('i')),screen=div('tvglass',eye,title)
 const tune=()=>{title.textContent='CH '+(ch+1)+'  ·  '+moods[ch];screen.style.background='hsl('+(ch*45+35)+' 90% 81%)';eye.style.rotate=ch*8-20+'deg';tone(340+ch*51)}
 const dial=slider('Channel',1,moods.length,1,v=>{ch=v-1;tune()})
 body.append(div('crt',screen,dial),primary('Use this mood',()=>{close();log(1,[moods[ch]])}));tune()
}
const notes=[262,294,330,392,440,524,588,660]
function melody(keys:number[]){
 if(!sound.on){say('Turn on sound to hear your melody.');return}
 keys.slice(0,18).forEach((n,j)=>tone(notes[n%notes.length],.44,j*.16))
}
tools.chord=()=>{
 const {body}=panel('Cloud piano'),input=textBox('A word to play','Meadow'),line=div('score')
 const play=()=>{
  const seq=Array.from(input.value.toLowerCase()).map(s=>s.charCodeAt(0)%8).slice(0,18)
  line.replaceChildren(...seq.map(n=>{const k=btn('Play note '+(n+1),()=>tone(notes[n],.45),'note','♪');k.style.marginBottom=n*7+'px';return k}))
  melody(seq)
  if(input.value.toLowerCase()==='pip')return find('Octave')
 }
 input.maxLength=18
 body.append(p('Each letter plays one of eight notes. Nothing is saved.'),input,line,primary('Play word',play),btn('Enable sound',()=>{sound.on=true;tone();ui.refresh()}))
}
tools.disc=()=>{
 const {body}=panel('Mixtape')
 let seq=db.frame.seq
 const stickers:Sticker[]=structuredClone(db.data.stickers??[])
 let current=stickers.length-1
 const disc=div('cd'),controls=div('stack')
 function draw(){
  disc.replaceChildren(...stickers.map((s,i)=>{
   const b=btn('Sticker '+(i+1),()=>{current=i;draw();disc.querySelectorAll('button')[i]?.focus()},'sticker',s.glyph)
   b.setAttribute('aria-pressed',String(i===current))
   function locate(){Object.assign(b.style,{left:s.x+'%',top:s.y+'%',rotate:s.angle+'deg',fontSize:s.size+'cqw'})}
   function shift(x:number,y:number){s.x=clamp(s.x+x,9,91);s.y=clamp(s.y+y,9,91);locate()}
   drag(b,(dx,dy)=>shift(100*dx/disc.offsetWidth,100*dy/disc.offsetHeight))
   b.onkeydown=e=>{const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key);if(i>=0){e.preventDefault();shift([-3,0,3,0][i],[0,-3,0,3][i])}}
   locate();return b
  }))
  const s=stickers[current]
  controls.replaceChildren()
  if(!s)return
  const n=disc.querySelectorAll('button')[current]
  controls.append(slider('Size',7,25,s.size,v=>{s.size=v;n.style.fontSize=v+'cqw'}),slider('Turn',-180,180,s.angle,v=>{s.angle=v;n.style.rotate=v+'deg'}),btn('Remove sticker',()=>{stickers.splice(current,1);current=stickers.length-1;draw()}))
 }
 const glyphs=['✿','♥','✦','☻','☾','★',...(db.data.finds??[]).map((_,j)=>['☀','❀','♬','◉','✧','❋','♫','✪'][j%8])]
 body.append(disc,row(...glyphs.map((glyph,j)=>btn('Add sticker '+(j+1),()=>{
  if(stickers.length>=18)return say('Make room by removing a sticker.')
  const r=stickers.length*2.4
  stickers.push({glyph,x:50+Math.cos(r)*31,y:50+Math.sin(r)*31,size:16,angle:0});current=stickers.length-1;draw()
 },'glyph',glyph))),p('Drag a sticker or move it with the arrow keys.'),controls,row(btn('Spin & play',()=>{
  if(!still())disc.animate([{rotate:'0deg'},{rotate:'1080deg'}],{duration:2400,easing:'ease-out'})
  sound.on=true;ui.refresh();melody(stickers.length?stickers.map(s=>s.glyph.charCodeAt(0)%8):[1,4,3,5,2,4,6])
 }),primary('Use as journal cover',async()=>{await set('stickers',structuredClone(stickers),'disc',seq);seq=db.frame.seq;say('Your cover is in Journal.')})))
 draw()
}
tools.arcade=()=>{
 const {body,d}=panel('Star ferry')
 let lane=2,y=0,star=1,won=false
 const sky=div('game'),hint=p('Steer left or right. Give a falling star a ride. Nothing is lost if it drifts past.')
 function draw(){
  const a=el('span','','✦'),b=pic('pip'+db.data.hat+'.svg','catcher')
  a.style.left=(star*20+10)+'%';a.style.top=(8+y*13)+'%';b.style.left=(lane*20+10)+'%'
  sky.replaceChildren(a,b)
 }
 function step(){
  if(won)return
  y++
  if(y>=6){
   if(lane===star){
    won=true;hint.textContent='A passenger! Press Next star whenever you like.';void find('Arcade ribbon').catch(report)
   }else{y=0;star=(star+3)%5}
  }
  draw()
 }
 function steer(n:number){lane=clamp(lane+n,0,4);draw()}
 d.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();e.key==='ArrowDown'?step():steer(e.key==='ArrowLeft'?-1:1)}}
 if(!still()){const timer=setInterval(step,640);d.addEventListener('close',()=>clearInterval(timer))}
 body.append(sky,hint,row(btn('Left',()=>steer(-1)),btn('Step',step),btn('Right',()=>steer(1)),btn('Next star',()=>{won=false;y=0;star=(star+3)%5;hint.textContent='A star is on its way.';draw()})));draw()
}
function canvasTool(type:'paint'|'tide'|'thread'){
 const {body}=panel({paint:'Doodle card',tide:'Star tide',thread:'Star thread'}[type])
 const canvas=el('canvas','artboard');canvas.width=1000;canvas.height=530;canvas.tabIndex=0;canvas.setAttribute('aria-label','Draw with a pointer or arrows and Space')
 const ctx=canvas.getContext('2d')!
 let x=500,y=260,color=type==='paint'?'#5235af':'#fff9ab',last:number[]|undefined,down=false,count=0
 const bg=ctx.createLinearGradient(0,0,0,530)
 bg.addColorStop(0,type==='paint'?'#fffdf2':'#171950');bg.addColorStop(1,type==='paint'?'#fff2dd':type==='thread'?'#643697':'#078fc3')
 function clear(){ctx.fillStyle=bg;ctx.fillRect(0,0,1000,530);last=undefined;count=0}
 function dot(){
  ctx.lineCap='round';ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=type==='paint'?10:3
  if(last&&type!=='tide'){ctx.beginPath();ctx.moveTo(last[0],last[1]);ctx.lineTo(x,y);ctx.stroke()}
  last=[x,y];count++
  if(type==='paint'){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}
  else{
   ctx.shadowBlur=23;ctx.shadowColor='#fff6c9';ctx.font='48px serif';ctx.fillText('✦',x-20,y+17);ctx.shadowBlur=0;tone(notes[count%8],.5)
   if(type==='tide'){for(let i=1;i<5;i++){ctx.beginPath();ctx.ellipse(x,y+20,i*27,i*6,0,0,2*Math.PI);ctx.stroke()}
    if(!still())canvas.animate([{filter:'brightness(1.23)'},{filter:'none'}],{duration:800})
    if(count===3)void find('Pearl').catch(report)
   }
  }
 }
 const mark=(e:PointerEvent)=>{const rect=canvas.getBoundingClientRect();x=(e.clientX-rect.left)*1000/rect.width;y=(e.clientY-rect.top)*530/rect.height;dot()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=true;mark(e)}
 canvas.onpointermove=e=>{if(down&&type==='paint')mark(e)}
 canvas.onlostpointercapture=()=>{down=false;if(type==='paint')last=undefined}
 const pos=el('output','','Centre')
 canvas.onkeydown=e=>{
  if(e.key===' '){e.preventDefault();dot();return}
  const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
  if(i>=0){e.preventDefault();x=clamp(x+[-25,0,25,0][i],0,1000);y=clamp(y+[0,-25,0,25][i],0,530);pos.textContent=Math.round(x/10)+'%, '+Math.round(y/5.3)+'%'}
 }
 clear()
 body.append(canvas,row(pos,...['#ff6974','#ffcf45','#5942b9','#65dace','#188752'].map((c,i)=>{
  const b=btn(['Berry','Sun','Iris','Sky','Leaf'][i],()=>{color=c;last=undefined;say(b.getAttribute('aria-label')!+' selected')},'swatch','');b.style.background=c;return b
 })),p(type==='thread'?'Connect the stars to invent a constellation.':'Tap to leave a mark. Keyboard users can move with the arrows and press Space.'),
 row(btn('Clear',clear),btn('Save PNG',()=>canvas.toBlob(b=>{if(b)download(b,'Daytrip-art.png')})),primary('Keep in Passport',async()=>{await db.commit({type:'post',card:{...card('',type),art:canvas.toDataURL()}},type);say('Saved to Passport')})))
}
tools.paint=()=>canvasTool('paint');tools.tide=()=>canvasTool('tide');tools.thread=()=>canvasTool('thread')
tools.sudo=()=>{
 const {body,cap,d}=panel('DaytripOS 98','os')
 let x=0,y=0
 drag(cap,(dx,dy)=>{x=clamp(x+dx,-innerWidth*.21,innerWidth*.21);y=clamp(y+dy,-innerHeight*.08,innerHeight*.08);d.style.translate=x+'px '+y+'px'})
 const grid=div('mine'),label=p('Find a flower. Nearby petals give clues.')
 const goal=Math.floor(Math.random()*16)
 for(let k=0;k<16;k++){
  const b=btn('Square '+(k+1),()=>{b.textContent=k===goal?'✿':String(Math.abs(k%4-goal%4)+Math.abs(Math.floor(k/4)-Math.floor(goal/4)));b.setAttribute('aria-label',b.textContent+' steps to flower')
   if(k===goal){label.textContent='A flower for your desktop!';tone(900,.5)} },'','◇')
  grid.append(b)
 }
 body.append(mono('FLOWER.EXE'),label,grid,row(shortcut('paint'),shortcut('radio'),btn('System error',()=>{
  const popup=panel('Task failed successfully','os')
  popup.body.append(p('Permanently delete Monday?'),row(...['yass','maybe','nah'].map(k=>btn(k,()=>{popup.close();say('Monday politely declined.')}))))
 })))
}
tools['gravity off']=()=>{document.body.classList.add('float');return find('Feather')}
tools['gravity on']=()=>{document.body.classList.remove('float');say('Gravity restored.')}
tools.xyzzy=()=>open('thread')
