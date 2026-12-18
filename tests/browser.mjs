import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[]
process.env.TZ="Asia/Singapore"
async function check(width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'})
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 p.on('request',q=>{if(!/^(http:\/\/127.0.0.1:8040\/|data:|blob:)/.test(q.url()))errors.push('Unexpected request')})
 const snap=async name=>{await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'captures/'+width+'-'+name+'.jpg',quality:78,timeout:20000})}
 const click=t=>p.getByRole('button',{name:t,exact:true}).first().click()
 try{
  await p.goto('http://127.0.0.1:8040/')
  await snap('start')
  await p.locator('.power').click();await p.locator('.power').click();await snap('meadow')
  await click('Open the door');await snap('picnic')
  await click('Visit Sky');await snap('sky');await click('Visit Aurora');await snap('aurora')
  console.log('PASS',width)
 }catch(e){console.log(e.message);errors.push(width+' smoke');await snap('error')}
 finally{await p.close()}
}
try{await Promise.all([check(1366,820),check(390,844)])}finally{await browser.close()}
assert.deepEqual(errors,[])
