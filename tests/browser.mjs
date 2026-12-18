import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[]
process.env.TZ="Asia/Singapore"
async function check(width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'})
 p.setDefaultTimeout(13000)
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 p.on('request',q=>{if(!/^(http:\/\/127.0.0.1:8040\/|data:|blob:)/.test(q.url()))errors.push('Unexpected request')})
 const snap=async name=>{await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'captures/'+width+'-'+name+'.jpg',quality:78,timeout:20000})}
 const click=t=>p.getByRole('button',{name:t,exact:true}).first().click()
 try{
  await p.goto('http://127.0.0.1:8040/')
  await snap('start')
  await p.locator('.power').click();await p.locator('.power').click();await snap('meadow')
  await click('Open the door');await snap('picnic')
  await click('Next scene');await snap('sky');await click('Next scene');await snap('aurora')
  const key=k=>p.keyboard.press(k)
  const action=t=>p.locator('dialog[open]').last().getByRole('button',{name:t,exact:true}).first().click()
  const leave=async()=>{while(await p.locator('dialog[open]').count())await key('Escape')}
  await key('q');await action('Mood');await action('Hopeful');await snap('checkin')
  await action('Save check-in');await leave();await key('b');await p.getByText('Hopeful',{exact:true}).waitFor();await leave()
  await key('d');await action('Add a stop');await action('Read a chapter');await action('Save stop')
  await p.getByRole('button',{name:'Read a chapter',exact:true}).waitFor();await snap('route');await leave()
  await key('p');await action('Wildflower');await action('Postcard');await action('Small joy');await action('Add to passport')
  await p.getByText('Small joy',{exact:true}).last().waitFor();await leave()
  await key('f');await action('Start');await action('Pause');await action('End session')
  await key('Control+k');await action('Settings');await action('Save on this device')
  await p.getByText('Switch to temporary mode').waitFor();await p.reload();await p.locator('.power').waitFor()
  await key('b');await p.getByText('Hopeful',{exact:true}).waitFor()
  await action('Support');await action('Grounding');await action('Low energy');await leave()
  const launch=async name=>{await key('Control+k');await action(name)}
  await launch('Mixtape');await action('Add sticker 1');await snap('cd');await action('Use as journal cover');await leave()
  await launch('Pip’s phone');await action('Hopeful');await action('Review check-in');await leave()
  await launch('Mood TV');await snap('tv');await leave()
  await launch('Doodle card');await p.locator('canvas.artboard').click();await action('Keep in Passport');await leave()
  await key('Control+k');await p.getByPlaceholder('Search tools and places…').fill('sudo');await key('Enter')
  await p.getByText('FLOWER.EXE').waitFor();await snap('os');await leave()
  await click('Blueprint');await p.getByText('IMPLEMENTED',{exact:true}).first().waitFor()
  await snap('blueprint');await action('Storage');await action('Sync');await action('Scale');await snap('scale')
  await action('Learning lab');await action('Train 360 episodes');await action('Run evaluations')
  await p.getByText('Arrived in 8 moves').waitFor();await snap('learn')
  await action('Chaos');await action('Tab race');await p.getByText(/1 of 2 writers/).waitFor()
  await action('Quota exceeded');await p.getByText(/Rollback verified/).waitFor()
  await action('Corrupt event');await p.getByText(/Replay rejected/).waitFor()
  await action('Console');await snap('console');await leave()
  console.log('PASS',width)
 }catch(e){console.log(e.message);errors.push(width+' smoke');await snap('error')}
 finally{await p.close()}
}
try{await Promise.all([check(1366,820),check(390,844)])}finally{await browser.close()}
assert.deepEqual(errors,[])
