'use strict'
Object.assign(lines,{
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 route:'M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0ZM9 6H17Q20 6 20 9Q20 12 17 12H7Q4 12 4 15Q4 18 7 18H15M21 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0Z',
 focus:'M8 3H16M12 3V6M20 6L18 8M20 14A8 8 0 1 1 4 14A8 8 0 1 1 20 14M12 10V14L15 16',
 post:'M3 5H21V19H3ZM3 6L12 13L21 6',
 record:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M6 12Q6 7 11 6M18 12Q18 17 13 18',
 coffee:'M3 9H17V13Q17 19 11 19H9Q3 19 3 13ZM17 10H19Q24 13 17 15M6 3L7 6M10 3L11 6M14 3L15 6M3 22H18',
 beacon:'M5 22H19M7 22L9 11M17 22L15 11M7 11H17M8 10V6L12 3L16 6V10M8 18L16 15M3 6L1 4M21 6L23 4M3 9H1M21 9H23',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M19 5L17.5 6.5M6.5 17.5L5 19',
 down:'M6 9L12 15L18 9',minus:'M5 12H19',
 locate:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 2V6M12 18V22M2 12H6M18 12H22M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
 orbit:'M6 8C-2 11 2 17 14 17C25 17 24 8 14 8M10 5L14 8L10 11M7 16L10 20M17 16L14 20',
 info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 5 15 5 15 9C15 12 12 11 12 14M12 17L12 17.2',
 setting:'M9 3L10 1.8H14L15 4L18 5L20 5L22 9L20 11V13L22 15L20 19L17 19L15 20L14 22H10L9 20L6 19L4 19L2 15L4 13V11L2 9L4 5L6 5L9 4ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',
 pen:'M4 16L17 3Q21 1 21 7L8 20L3 21ZM14 6L18 10M13 21H21'
})
const venues=[
 ['Home','home',[0,3.54,5.54],0,'Change decor',[['route','Plan my day',()=>route()],['moon','Log sleep',()=>log(4)],['passport','Dress Pip',()=>nav(2)]]],
 ['Library','book',[-7.15,2,7.46],3,'Focus timer',[['focus','Start a focus session',()=>focusRoom()],['pen','Open journal',()=>journal()],['book','Read my logbook',()=>nav(1)]]],
 ['Lighthouse','beacon',[8.7,2.51,8.4],6,'Grounding',[['moon','Low energy mode',()=>low()],['star','A quiet moment',()=>ground()],['heart','Get support',()=>support()]]],
 ['Post Office','post',[-7.75,-3.18,4.12],5,'Make a postcard',[['post','A letter from Pip',()=>mail()],['pen','Write a postcard',()=>post()],['passport','My passport',()=>nav(2)]]],
 ['Café','coffee',[-1.81,-4.55,3.56],4,'Quick check-in',[['heart','How I’m feeling',()=>log(1)],['coffee','Food journal',()=>log(0)],['plus','All quick logs',()=>quickLog()]]],
 ['Record Shop','record',[7.51,-2.5,5.24],-1,'Play radio',[['record','Coastal radio',()=>radio()],['focus','Focus with sound',()=>focusRoom()],['star','Choose scenery',()=>viewOptions()]]]
]
const addButton=(k,t,action,css='')=>`<button class="${css}" title="${t}" aria-label="${t}" onclick="${action}">${icon(k)}</button>`
$('#utilities').innerHTML=`<button aria-label="Search tools and places" onclick="palette()">${icon('search',18)}<span class="searchText">Search</span><kbd>⌘ K</kbd></button>${addButton('setting','Settings','settings()','round')}<button class="help" onclick="support()" aria-label="Get support">${icon('heart',18)}Support</button>`
$('.dock').innerHTML=[['route','My day','route()'],['book','Logbook','nav(1)'],['plus','Quick log','quickLog()'],['focus','Focus','focusRoom()'],['passport','Passport','nav(2)']].map(([k,t,fn])=>`<button class="${k==='plus'?'add':''}" title="${t}" aria-label="${t}" onclick="${fn}">${icon(k,k==='plus'?27:22)}${k==='plus'?'':t}</button>`).join('')
$('#instructions').innerHTML=icon('info',17)+'<span>Drag to explore · Scroll to zoom</span>'
$('#instructions').setAttribute('aria-label','Map help and keyboard shortcuts')
$('#cameraTools').innerHTML=`<button id="orbit" title="Rotate view (R)" aria-label="Rotate view" hidden onclick="rotateMap()">${icon('orbit')}</button>${addButton('locate','Recenter town (0)','resetView()')}<div class="group">${addButton('plus','Zoom in','zoomBy(1.25)')}${addButton('minus','Zoom out','zoomBy(0.8)')}</div>`
$('#markers').innerHTML=venues.map(([name,k],i)=>`<button class="pin ${i===0?'home':''}" aria-label="Visit ${name}" onclick="visit(${i})"><span class="flag">${icon(k,17)}${name}</span></button>`).join('')
function closeSheet(){
 if(dlg.open)dlg.close()
 dlg.innerHTML=''
 if(typeof leaveVenue==='function')leaveVenue()
}
dlg.addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return
 const b=dlg.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet()
})
function sheet(title,content,wide=false){
 dlg.className=wide?'wide':''
 dlg.innerHTML=`<div class="head"><h2 id="title" tabindex="-1">${title}</h2>${addButton('close','Close','closeSheet()','circle')}</div><div class="stack">${content}</div>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 $('#title').focus({preventScroll:true})
}
function nav(i){
 if(i===0){closeSheet();render();return}
 sheet(i===1?'Logbook':'Passport',i===1?book():passport(),true)
}
function route(restore){
 sheet('My day',`<p>${state.name?'Hello, '+esc(state.name)+'. ':''}${dateFmt()}</p><div>${routeMarkup()}</div><div class="rightNow"><button class="main" onclick="log(1)">Check in</button><button class="soft" onclick="low()">Low energy</button></div><button class="block" onclick="mail()">${icon('post')} A letter from Pip ${icon('right')}</button>`)
 if(restore!==undefined)dlg.querySelectorAll('.check')[restore]?.focus()
}
function quickLog(){
 sheet('Quick log',`${quickGrid()}<div class="rightNow"><button class="soft" onclick="journal()">${icon('pen')} Journal</button><button class="plain" onclick="toolsMenu()">More tools ${icon('right')}</button></div><button class="link" onclick="settings()">${state.remember?'Saved locally · Unencrypted':'Temporary · Clears on reload'} ${icon('tune',16)}</button>`)
}
function shortcutBlock(k,t,fn){
 return `<button onclick="${fn}">${icon(k)}${esc(t)}${icon('right',17)}</button>`
}
function venue(i){
 const [name,k,pos,obj,caption,actions]=venues[i],item=i===0?(state.decor||0):obj
 const art=i===5?`<span id="vinyl" class="disc ${running?'spin':''}"></span>`:`<span class="ornament" style="background-position:${item%4*100/3}% ${item>3?100:0}%"></span>`
 const buttons=actions.map(([k,t],j)=>shortcutBlock(k,i===5&&!j?(running?'Pause ocean sounds':'Play ocean sounds'):t,`venues[${i}][5][${j}][2]()`)).join('')
 sheet(name,`<button class="heroArt" aria-label="${caption}" onclick="useItem(${i})">${art}<span class="captionTag">${i===5&&running?'Pause radio':caption}${icon('right',15)}</span></button>
 ${i===0?`<div class="toggles">${['Apricot','Iris','Sage'].map((n,j)=>`<button class="choice" aria-pressed="${item===j}" onclick="decorate(${j})">${n}</button>`).join('')}</div>`:''}
 <div class="studioActions">${buttons}</div><div class="split"><span class="placeNum">${places[state.place]} / 0${i+1}</span><button class="link" onclick="visit(${(i+1)%6})">${venues[(i+1)%6][0]} ${icon('right',16)}</button></div>`)
 const artBox=$('.heroArt')
 artBox.onpointermove=e=>{
  if(lite()||e.pointerType!=='mouse')return
  const r=artBox.getBoundingClientRect()
  artBox.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*22+'deg')
  artBox.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*18+'deg')
 }
 artBox.onpointerleave=()=>artBox.removeAttribute('style')
}
function useItem(i){[()=>decorate(((state.decor||0)+1)%3),focusRoom,ground,post,quickLog,radio][i]()}
function decorate(j){state.decor=j;store();venue(0)}
function light(n){state.dark=n===2;state.sunset=n===1;store();render();viewOptions()}
function viewOptions(){
 const active=state.dark?2:state.sunset?1:0
 sheet('Scenery',`<h3>Light</h3><div class="toggles">${['Daylight','Sunset','Night'].map((n,j)=>`<button class="choice" aria-pressed="${j===active}" onclick="light(${j})">${n}</button>`).join('')}</div>
 <h3>Map</h3><div class="toggles">${places.map((v,i)=>`<button class="choice" aria-pressed="${i===state.place}" onclick="state.place=${i};store();render();viewOptions()">${v}</button>`).join('')}</div><p class="small">Change the colours and postcard setting of your island.</p>
 <button class="block" aria-pressed="${!!state.lite}" onclick="state.lite=!state.lite;store();render();viewOptions()">Lightweight mode <span>${state.lite?'On':'Off'}</span></button>
 <p class="small">${lite()?'Showing the still map. All locations remain accessible.':'3D loads after the first view on supported devices.'} Your device’s motion and data preferences take priority.</p>
 <button class="main" onclick="closeSheet()">Back to the bay</button>`)
}
function guide(){
 sheet('Getting around',`<p>Choose a sign to enter a building. Tap a path to move Pip. Drag to pan, pinch or scroll to zoom, and use the target to return.</p>
 <div class="box stack"><p>⌘ / Ctrl + K or / &nbsp; Search all tools</p><p>Arrow keys &nbsp; Move around</p><p>+ / − &nbsp; Zoom · 0 &nbsp; Recenter</p><p>R &nbsp; Rotate in 3D · Esc &nbsp; Close</p><p>D &nbsp; My day · J &nbsp; Journal · F &nbsp; Focus</p><p>H &nbsp; Support · L &nbsp; Low energy</p></div>
 <button class="main" onclick="palette()">Find a place or tool</button><button class="soft" onclick="viewOptions()">Scenery &amp; motion</button>`)
}
const commands=[
 ['route','My day',()=>route(),'D'],['plus','Quick log',quickLog],['pen','Journal',journal,'J'],['focus','Focus timer',focusRoom,'F'],['book','Logbook',()=>nav(1)],['passport','Passport & wardrobe',()=>nav(2)],['heart','Support',()=>support(),'H'],['moon','Low energy',low,'L'],['star','Grounding',()=>ground()],['record','Toggle ocean sounds',()=>{closeSheet();radio()}],['post','A letter from Pip',mail],['post','Make a postcard',post],['sun','Scenery & motion',viewOptions],['tune','Settings',settings],['info','Map help',guide,'?'],['plus','More tools',toolsMenu],
 ...venues.map(([t,k],i)=>[k,'Visit '+t,()=>visit(i)]),...names.map((n,i)=>['plus','Log '+n,()=>log(i)])]
let choices=[],highlight=0
function palette(){
 sheet('Find anything',`<input id="ask" type="search" aria-label="Search" autocomplete="off" placeholder="Try “Library” or “Focus”…"><div id="choices"></div>`)
 const ask=$('#ask')
 ask.oninput=()=>{
  const q=ask.value.toLowerCase().trim()
  choices=commands.filter(c=>c[1].toLowerCase().includes(q))
  if(q==='sudo'||q==='debug')choices=[['tune','Open the harbour console',debugPanel]]
  if(q==='meow'||q==='pip')choices=[['star','Pip has a message',()=>{closeSheet();toast('Pip: I pushed to purr-duction.')}]]
  highlight=0
  $('#choices').innerHTML=choices.map(([k,t,fn,hot],i)=>`<button class="command ${!i?'current':''}" onclick="choices[${i}][2]()">${icon(k,18)}${t}<kbd>${hot||''}</kbd></button>`).join('')||'<p>Try a place or activity.</p>'
  $('#choices').scrollTop=0
 }
 ask.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();choices[highlight]?.[2]();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key)||!choices.length)return
  e.preventDefault();highlight=(highlight+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length
  const all=dlg.querySelectorAll('.command')
  all.forEach((n,i)=>n.classList.toggle('current',i===highlight))
  all[highlight].scrollIntoView({block:'nearest'})
 }
 ask.oninput();ask.focus()
}
function debugPanel(){
 sheet('Harbour console',`<div class="box"><code>&gt; hello, explorer<br>&gt; engine: ${drawTown&&!lite()?'WebGL 2':'still'}<br>&gt; residents: 1 cat, 0 bugs*</code></div><p class="small">*According to the cat.</p><button class="main" onclick="document.body.classList.toggle('wire');closeSheet()">Toggle survey grid</button>`)
}
let lastMinute=''
function updateClock(){
 const d=new Date(),stamp=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
 if(stamp!==lastMinute){
  lastMinute=stamp
  $('#weather').innerHTML=`<span class="sun">${icon(state.dark?'moon':'sun',19)}</span>${d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}<i></i>${stamp} ${icon('down',16)}`
 }
 if($('#counter'))$('#counter').textContent=deadline?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'Focus'
}
function render(){
 rollover()
 document.body.classList.toggle('dark',!!state.dark)
 document.body.classList.toggle('dusk',!!state.sunset)
 document.body.dataset.palette=state.place
 $('#nameplate').textContent=places[state.place]
 lastMinute='';updateClock()
 $('#music').innerHTML=`<div><button class="disc ${running?'spin':''}" aria-label="Visit the record shop" onclick="visit(5)"></button><div class="info"><b>Coastal Radio</b><small>${running?'Now playing':'Ocean sounds'}</small></div><button onclick="radio()" aria-label="${running?'Pause':'Play'} ocean sounds">${icon(running?'pause':'play',18)}</button></div>`
 if(typeof refreshMap==='function')refreshMap()
}
