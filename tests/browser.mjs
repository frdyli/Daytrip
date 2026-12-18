import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-gpu-compositing','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
const errors=[]
process.env.TZ="Asia/Singapore"
const axe=fs.readFileSync('node_modules/axe-core/axe.min.js','utf8')
async function audit(p,label){
 await p.evaluate(axe)
 const issues=await p.evaluate(async()=>{
  const results=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
  return results.violations.map(v=>[v.id,v.nodes.slice(0,6).map(n=>[n.target[0],n.failureSummary.slice(0,175)])])
 })
 for(const issue of issues)console.log('violations',label,JSON.stringify(issue))
 if(issues.length)errors.push('axe '+label)
}
async function verify(){
 const ctx=await browser.newContext({viewport:{width:1280,height:800},timezoneId:'Asia/Singapore'}),p=await ctx.newPage()
 p.setDefaultTimeout(15500)
 try{
  p.on('pageerror',e=>{console.log('error:',e.message);errors.push(e.message)})
  const address='http://127.0.0.1:8040/'
  await p.goto(address);await p.locator('main[data-ready]').waitFor()
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.evaluate(()=>{
   const d=new Date()
   const old={day:[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'),entries:[],cards:[],name:'Demo',stops:[['Legacy route',5,'custom']],remember:true,until:0,hat:1,dark:false,place:1}
   localStorage.setItem('daytrip.private.v1',JSON.stringify(old))
  })
  await p.reload();await p.waitForFunction(()=>!localStorage.getItem('daytrip.private.v1'))
  await audit(p,'pocket')
  await p.keyboard.press('d');await p.getByText('Legacy route').waitFor()
  await audit(p,'planner')
  await p.keyboard.press('Escape');await p.keyboard.press('h');await audit(p,'support');await p.keyboard.press('Escape')
  await p.getByRole('button',{name:'Explore',exact:true}).click()
  await p.waitForTimeout(1200)
  await audit(p,'overview')
  await p.keyboard.press('0')
  const timings=await p.evaluate(async()=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r))
   let last=await frame();const data=[]
   for(let i=0;i<120;i++){let now=await frame();data.push(now-last);last=now}
   return data.sort((a,b)=>a-b)
  })
  console.log('Frame budget under emulation · median',timings[60],'p95',timings[114])
  assert.ok(timings[114]<70,'Frame p95 exceeded 70ms on shared headless runner')
  await p.getByRole('button',{name:'Journal',exact:true}).first().click();await p.waitForTimeout(1100)
  await p.screenshot({path:'captures/1280-zoom.jpg'});await p.keyboard.press('Escape')
  await p.keyboard.press('u');await p.waitForTimeout(1800)
  await p.screenshot({path:'captures/1280-worker.jpg'})
  await p.keyboard.press('Escape');await p.keyboard.press('x');await p.getByText('Atlas',{exact:true}).waitFor()
  await p.locator('dialog').getByText('Console',{exact:true}).click()
  console.log('PASS Worker telemetry',await p.locator('.bpdetail').innerText())
  await p.keyboard.press('Escape')
  const b=await ctx.newPage();b.setDefaultTimeout(10000)
  b.on('pageerror',e=>{console.log('error: second tab',e.message);errors.push(e.message)})
  await b.goto(address);await b.locator('main[data-ready]').waitFor()
  assert.ok(await b.evaluate(async()=>(await import('./ui/shell.js')).db.saved))
  await p.keyboard.press('j');await p.getByRole('button',{name:'Open journal',exact:true}).click()
  await p.locator('.handwriting').fill('Cross-tab fixture')
  await p.getByRole('button',{name:'Save page'}).click()
  await p.getByText('Saved on this device',{exact:true}).waitFor();await p.keyboard.press('Escape')
  await p.locator('dialog[open]').waitFor({state:'detached'})
  await b.bringToFront()
  const revision=()=>b.evaluate(async()=>{const {db}=await import('./ui/shell.js');return db.frame.seq})
  for(let i=0;i<35&&await revision()===1;i++)await b.waitForTimeout(100)
  console.log('PASS peer sequence',await revision())
  await b.keyboard.press('b')
  await b.screenshot({path:'captures/1280-peer.jpg'})
  await b.getByText('Cross-tab fixture').waitFor()
  console.log('PASS peer projection')
  await b.close()
  await ctx.setOffline(true);await p.reload();await p.locator('main[data-ready]').waitFor();await p.keyboard.press('b');await p.getByText('Cross-tab fixture').waitFor()
  console.log('PASS offline reload');await p.locator('dialog[open]').last().getByText('Pause review').click()
  await p.getByText('Pause for 1 hour',{exact:true}).click();await p.getByText(/Review is paused until/).waitFor()
  await p.keyboard.press('Escape');await p.keyboard.press('Control+k')
  await p.locator('dialog[open]').last().getByRole('button',{name:'Settings',exact:true}).click()
  await p.getByRole('button',{name:'Erase everything'}).click();await p.getByRole('button',{name:'Erase all data'}).click()
  await p.waitForFunction(()=>!document.querySelector('dialog[open]'))
  await p.reload();await p.locator('main[data-ready]').waitFor();await p.keyboard.press('b');await p.getByText(/Your next check-in/).waitFor()
  console.log('PASS migration, two-tab updates, offline reload, pause, erase')
 }catch(e){console.log('FAIL verification',e.message);errors.push('verification');await p.screenshot({path:'captures/1280-error.jpg'})}
 finally{await ctx.close()}
}

async function layout(){
 const p=await browser.newPage({reducedMotion:'reduce',hasTouch:true,timezoneId:'Asia/Singapore'})
 p.setDefaultTimeout(6500)
 try{
  await p.goto('http://127.0.0.1:8040/')
  await p.locator('main[data-ready]').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  for(const [width,height] of [[320,568],[375,667],[430,932],[768,1024],[844,390],[1024,768],[1440,900],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const state of ['home','overview']){
    await p.keyboard.press(state==='overview'?'e':'0')
    await p.waitForFunction(o=>document.querySelector('main').classList.contains('overview')===o,state==='overview')
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const problems=await p.evaluate(all=>{
     const labels=[...document.querySelectorAll('.object:not([hidden]) .objectname:not([hidden])')]
     const issues=labels.length===(all?14:4)?[]:['label count '+labels.length]
     for(const l of labels){
      const b=l.getBoundingClientRect()
      const at=document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2)
      if(b.left<0||b.right>innerWidth||!at?.closest('.product')?.contains(l))issues.push(l.textContent+' obscured')
     }
     for(const b of document.querySelectorAll('footer button,header button')){
      const r=b.getBoundingClientRect()
      if(!r.width)continue
      if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(b.ariaLabel+' unreachable')
     }
     return issues
    },state==='overview')
    await p.screenshot({path:'captures/'+width+'-'+state+'.jpg',quality:85})
    if(problems.length){console.log('overlap',width,state,...problems);errors.push(width+' '+state)}
   }
  }
  await p.setViewportSize({width:390,height:844})
  await p.keyboard.press('0')
  await p.locator('.how').waitFor()
  await p.getByRole('button',{name:'Change case'}).tap()
  await p.getByRole('button',{name:'Mist',exact:true}).tap()
  await p.waitForFunction(()=>document.body.dataset.shell==='1')
  await p.keyboard.press('Escape');await p.locator('.k2').tap()
  await p.getByRole('button',{name:'Start',exact:true}).tap()
  await p.getByRole('button',{name:'Show on organizer'}).tap()
  await p.locator('.display[aria-label="Open timer"]').waitFor()
  await p.locator('.display').tap()
  await p.getByRole('button',{name:'End session'}).tap()
  await p.locator('.k1').tap()
  await p.getByRole('button',{name:'Water',exact:true}).tap()
  await p.getByRole('button',{name:'Had a drink'}).tap()
  await p.getByRole('button',{name:'Save check-in'}).tap()
  await p.getByRole('button',{name:'Voice note',exact:true}).waitFor()
  await p.keyboard.press('Escape')
  await p.locator('dialog[open]').waitFor({state:'detached'})
  await p.keyboard.press('b')
  await p.getByPlaceholder('Find a note or feeling').fill('drink')
  await p.locator('.timeline').getByText('Had a drink',{exact:true}).waitFor()
  console.log('PASS organizer touch controls, case, focus, record, search')
 }catch(e){console.log('FAIL responsive',e.message);errors.push('responsive')}
 finally{await p.close()}
}
async function check(width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce',timezoneId:'Asia/Singapore'})
 p.setDefaultTimeout(10500)
 p.on('console',s=>{if(s.text().includes('3D unavailable'))console.log(s.text())})
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 p.on('request',q=>{if(!/^(http:\/\/127.0.0.1:8040\/|data:|blob:)/.test(q.url()))errors.push('Unexpected request')})
 const snap=async name=>{await p.evaluate(()=>document.fonts.ready)
  if(name!=='error')await p.waitForFunction(()=>![...document.querySelectorAll('dialog.work[open] .modelzone[data-mode="loading"]')].some(n=>n.offsetWidth))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow')
  const data=await p.screenshot({path:'captures/'+width+'-'+name+'.jpg',quality:90,timeout:20000})
  assert.ok(data.length>7500,'blank image')
  if(name==='start')assert.ok(await p.locator('.display').evaluate(n=>{const b=n.getBoundingClientRect(),r=document.querySelector('.dock').getBoundingClientRect();return b.top>0&&b.bottom<r.top&&b.left>=0&&b.right<innerWidth}),'Screen overlap')}
 const click=t=>p.getByRole('button',{name:t,exact:true}).first().click()
 try{
  await p.goto('http://127.0.0.1:8040/')
  await p.locator('main[data-ready]').waitFor();await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0))
  await snap('start')
  await click('Explore');await p.locator('.overview').waitFor();await snap('all')
  await click('Loop studio');await snap('loop');await p.keyboard.press('Escape')
  await click('Back to centre');await p.locator('.how').waitFor()
  await p.mouse.move(width*.14,height*.46);await p.mouse.down();await p.mouse.move(width*.38,height*.38,{steps:10});await p.mouse.up()
  await p.locator('.centrekey').waitFor();await snap('drag')
  await click('Daytrip home')
  if(await p.locator('body').getAttribute('data-light')!=='night')await click('Change theme')
  await p.locator('body[data-light="night"]').waitFor();await snap('dark');await click('Change theme')
  const key=k=>p.keyboard.press(k)
  const action=t=>p.locator('dialog[open]').last().getByRole('button',{name:t,exact:true}).first().click()
  const leave=async()=>{while(await p.locator('dialog[open]').count())await key('Escape')}
  await click('Record');await p.locator('.modelzone[data-mode="3d"]').waitFor();await snap('record')
  await action('Flip open');await snap('opened')
  await action('Key 2 · Mood');await action('Hopeful');await snap('checkin')
  await action('Save check-in');await p.locator('.voicelaunch').waitFor();await leave();await key('b');await p.locator('dialog[open] .paper').getByText('Hopeful',{exact:true}).waitFor();await leave()
  await click('Meals');await action('Add a meal idea');await p.locator('textarea').fill('An idea');await action('Lunch');await action('Save idea');await snap('meals')
  assert.equal(await p.evaluate(async()=>(await import('./ui/shell.js')).db.data.entries.length),1)
  await action('Record this');assert.equal(await p.locator('textarea').inputValue(),'An idea');await leave()
  await key('d');await action('Add a stop');await action('Read a chapter');await action('Save stop')
  await p.getByRole('button',{name:'Read a chapter',exact:true}).waitFor();await snap('route');await leave()
  await key('c');await snap('month')
  await action('Next month');await p.locator('.datecell:not(.outside)').nth(11).click();await action('Add a stop')
  await p.getByPlaceholder('One thing for this day').fill('Next month');await action('Save stop');await action('Today');await leave()
  await key('j');const canvas=p.locator('.liveMesh');await p.locator('.modelzone[data-mode="3d"]').waitFor()
  const pos=await canvas.getAttribute('data-pose')
  await action('Rotate right');assert.notEqual(await canvas.getAttribute('data-pose'),pos);await snap('cover')
  await action('Open journal');await p.locator('.handwriting').fill('Afternoon light.')
  await action('Stickers');await action('Add bow');await action('Finish sticker')
  await p.getByLabel('Choose a photo').setInputFiles('public/objects/heart.webp')
  await p.locator('.polaroid').waitFor();await action('Save page');await snap('pages')
  await action('New page');await p.locator('.handwriting').fill('Second page');await action('Save page')
  await action('Previous page');assert.equal(await p.locator('.handwriting').inputValue(),'Afternoon light.')
  await action('Next date');assert.equal(await p.locator('.handwriting').inputValue(),'')
  await action('Previous date');assert.equal(await p.locator('.handwriting').inputValue(),'Second page')
  await leave()
  await key('v');await action('Bear');await p.locator('.modelzone[data-mode="3d"]').waitFor();await snap('pet');await action('Keep companion');await leave()
  await key('r');await p.getByPlaceholder('Rice, eggs, tomatoes…').fill('rice, eggs, tomatoes')
  await action('Save & find ideas');await p.getByText('Tomato egg rice',{exact:true}).waitFor();await snap('pantry');await leave()
  await key('p');await action('Star charm');await action('Postcard');await action('Small joy');await action('Add to passport')
  await p.locator('dialog[open] .paper').getByText('Small joy',{exact:true}).last().waitFor();await leave()
  await key('f');await action('Start');await action('Pause');await action('End session')
  await key('Control+k');await action('Settings');await action('Save on this device')
  await p.getByText('Switch to temporary mode').waitFor();await p.reload();await p.locator('main[data-ready]').waitFor()
  await key('b');await p.locator('dialog[open] .paper').getByText('Hopeful',{exact:true}).waitFor()
  await p.getByText('Second page',{exact:true}).waitFor()
  await action('Support');await action('Grounding');await action('Low energy');await leave()
  const launch=async name=>{await key('Control+k');await action(name)}
  await launch('Mixtape');await action('Add sticker 1');await snap('cd');await action('Use as journal cover');await leave()
  await launch('Check in');await action('Hopeful');await action('Review check-in');await leave()
  await launch('Mood TV');await snap('tv');await leave()
  await launch('Doodle card');await p.locator('canvas.artboard').click();await action('Keep in Passport');await leave()
  await key('Control+k');await p.getByPlaceholder('Search tools and objects…').fill('sudo');await key('Enter')
  await p.getByText('FLOWER.EXE').waitFor();await snap('os');await leave()
  await key('x');await p.getByText('IMPLEMENTED',{exact:true}).first().waitFor()
  await snap('blueprint');await action('Storage');await action('Sync');await action('Scale');await snap('scale')
  await action('Learning lab');await action('Train 360 episodes');await action('Run evaluations')
  await p.getByText('Arrived in 8 moves').waitFor();await snap('learn')
  await action('Chaos');await action('Tab race');await p.getByText(/1 of 2 writers/).waitFor()
  await action('Quota exceeded');await p.getByText(/Rollback verified/).waitFor()
  await action('Corrupt event');await p.getByText(/Replay rejected/).waitFor()
  await action('Console');await snap('console');await leave()
  console.log('PASS',width)
 }catch(e){console.log('FAIL '+width,e.message);errors.push(width+' smoke');await snap('error')}
 finally{await p.close()}
}
async function voiceTest(){
 const ctx=await browser.newContext({viewport:{width:410,height:860},timezoneId:'Asia/Singapore',reducedMotion:'reduce',permissions:['microphone']})
 const page=await ctx.newPage()
 page.setDefaultTimeout(10500)
 page.on('pageerror',e=>errors.push(e.message))
 const tap=name=>page.getByRole('button',{name,exact:true}).first().click()
 try{
  await page.goto('http://127.0.0.1:8040/')
  await page.locator('main[data-ready]').waitFor()
  await tap('Record')
  await page.locator('.modelzone[data-mode="3d"]').waitFor()
  await tap('Flip open')
  await tap('Voice recorder')
  await page.locator('.voicestatus').filter({hasText:/Recording/}).waitFor()
  await page.waitForTimeout(900)
  await tap('Key # · Stop')
  await page.locator('audio').waitFor()
  await page.waitForFunction(()=>document.querySelector('audio')?.readyState>=1)
  await tap('Keep voice note')
  await page.locator('.voicelaunch').waitFor()
  await page.keyboard.press('Escape')
  await page.keyboard.press('j')
  await tap('Open journal')
  await page.locator('.audioRow audio').waitFor()
  await page.locator('.audioRow audio').evaluate(audio=>audio.play())
  await page.waitForFunction(()=>document.querySelector('audio')?.currentTime>0)
  console.log('PASS phone mic, physical keys, save and journal playback')
 }catch(e){
  errors.push('Voice capture')
  console.log('FAIL voice capture',e.message)
  await page.screenshot({path:'captures/voice-fail.jpg'})
 }finally{await ctx.close()}
}
try{await Promise.all([check(1366,820),check(390,844)]);await verify();await voiceTest();await layout()}finally{await browser.close()}
assert.deepEqual(errors,[])
