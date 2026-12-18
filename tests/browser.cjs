const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
fs.mkdirSync('captures',{recursive:true})
const errors=[]
async function check(browser,width,height,light){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<500,reducedMotion:light?'reduce':'no-preference'})
 page.setDefaultTimeout(18000)
 page.on('pageerror',err=>{console.error('script',err.message);errors.push(err.message)})
 page.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.text().slice(0,250))})
 const screen=async name=>page.screenshot({path:'captures/'+width+'-'+name+'.jpg',quality:83,timeout:35000})
 const click=async name=>page.getByRole('button',{name,exact:true}).click()
 const done=()=>page.keyboard.press('Escape')
 try{
  await page.goto('http://127.0.0.1:8040/')
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForSelector('.pin')
  if(light)await screen('welcome')
  const hits=await page.evaluate(()=>{
   const overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1
   const els=[...document.querySelectorAll('.pin .flag,#utilities,#brand,#music>div,.dock,.caption,.tools')].map(e=>({box:e.getBoundingClientRect(),text:e.innerText||e.className})).filter(x=>x.box.width)
   return els.flatMap(({box,text},i)=>[...(box.left<-.1||box.right>innerWidth+.1||box.top<0||box.bottom>innerHeight?[text+' clipped']:[]),...els.slice(i+1).filter(e=>overlap(box,e.box)).map(e=>text+' meets '+e.text)])
  })
  if(hits.length)errors.push(width+': '+hits.join(', '))
  console.log(width,'map overlaps',hits)
  if(width===1366){
   await page.waitForFunction(()=>typeof drawTown==='function'||unavailable,null,{timeout:15000})
   await screen('welcome');console.log('renderer',await page.evaluate(()=>[dynamic(),unavailable,window.devicePixelRatio]))
   if(await page.evaluate(()=>dynamic())){
    await click('Rotate view')
    await page.waitForSelector('#model.live',{state:'attached'})
    await page.waitForTimeout(220)
    await screen('orbit')
    console.log('3D status',await page.evaluate(()=>[dynamic(),current.a,current.p]))

    await click('Recenter town');await page.waitForTimeout(550)
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForFunction(()=>!dynamic())
   }
  }
  if(light)assert.equal(await page.locator('#orbit').isVisible(),false)
  for(const place of ['Home','Library','Post Office','Café','Record Shop','Lighthouse']){
   await click('Visit '+place)
   await page.waitForSelector('dialog[open]')
   if(place==='Home'){await click('Iris');await page.waitForTimeout(300);await screen('home')}
   if(place==='Library'){await click('Focus timer');await click('Start');await click('Pause')}
   if(place==='Post Office'){await click('Make a postcard');await page.locator('#note').fill('Archive test');await click('Add to passport');await page.getByText('Archive test').waitFor()}
   if(place==='Record Shop'){await click('Play radio');await page.getByRole('dialog').getByText('Pause ocean sounds').waitFor()}
   await done();await page.waitForTimeout(light?30:520)
  }
  await click('Get support');await click('I’m feeling an urge');await done()
  await page.keyboard.press('Control+k');await page.fill('#ask','Journal');await page.keyboard.press('Enter')
  await page.fill('#note','Test only');await click('Keep this note')
  await click('Logbook');await page.getByText('Test only').waitFor();await screen('timeline');await done()
  await click('Quick log');await click('Food');await click('Meal');await click('Save check-in')
  await click('My day');await click('Add stop');await page.fill('#stop','Demo stop');await click('Save stop');await click('Mark Demo stop done');await done()
  await click('Settings');await click('Remember in this browser');await done()
  await page.evaluate(()=>{const k='daytrip.private.v1',s=JSON.parse(localStorage[k]);delete s.decor;delete s.sunset;delete s.lite;s.entries[0].note='Legacy fixture';localStorage[k]=JSON.stringify(s)})
  await page.reload();await click('Logbook');await page.getByText('Legacy fixture').waitFor()
  await click('Pause review');await click('Pause for 1 hour');assert.equal(await page.getByText('Legacy fixture').count(),0);await done()
  await click('Settings');await click('Erase all data');await click('Erase all data')
  assert.equal(await page.evaluate(()=>localStorage.getItem('daytrip.private.v1')),null)
  console.log('PASS',width,'all places, support, shortcuts, check-in, route, persistence, legacy data, pause, erase')
 }catch(e){await screen('failure').catch(()=>{});errors.push(width+': '+e.message);console.log('FAILED',width,e.message.slice(0,600))}
 finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']})
 try{
  for(const [w,h,lite] of [[1366,800,false],[390,844,true],[320,640,true],[768,1024,true]])await check(browser,w,h,lite)
 }finally{await browser.close()}
 if(errors.length){console.error(errors);process.exitCode=1}
})()
