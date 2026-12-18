import assert from 'node:assert/strict'
const url='http://127.0.0.1:8040/'
export async function healthCheck(browser,errors,audit){
 const child=await browser.newPage()
 child.setDefaultTimeout(6000)
 try{
  await child.goto(url)
  await child.getByPlaceholder('Your age').fill('17')
  await child.getByRole('button',{name:'Open Daytrip'}).click()
  await child.reload()
  await child.getByText('Daytrip is for adults.').waitFor()
  assert.equal(await child.locator('main[data-ready],.hub').count(),0)
  await child.getByRole('button',{name:'Grounding',exact:true}).last().click()
  await child.locator('dialog[open]').waitFor()
  console.log('PASS adult check')
 }catch(e){errors.push('age gate');console.log('FAIL age',e.message)}finally{await child.close()}
 async function day(width,height){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',timezoneId:'Asia/Singapore'})
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>{console.log('error:',e.message);errors.push(e.message)})
  p.on('console',x=>{if(x.type()==='error')console.log(width,'daily console',x.text().slice(0,210))})
  const go=name=>p.getByRole('button',{name,exact:true}).first().click()
  const esc=()=>p.keyboard.press('Escape')
  const snap=async label=>{
   await p.waitForTimeout(150)
   await p.screenshot({path:'captures/'+width+'-'+label+'.jpg',quality:85})
   const bad=await p.evaluate(()=>Array.from(document.querySelectorAll('.dayContent,.hubPage,.hubTop,.hubNav,.dayCard,.hello,.panelbody,.spread')).filter(n=>n.scrollWidth>n.clientWidth+2&&n.offsetWidth&&!n.closest('[inert]')).map(n=>[n.className,n.scrollWidth,n.clientWidth]))
   if(bad.length){errors.push(label+' overflow');console.log('FAIL overflow',width,label,JSON.stringify(bad))}
   if(width===1366&&['today','food','move','ink','gate'].includes(label))await audit(p,label)
  }
  try{
   await p.goto(url)
   await p.getByPlaceholder('Your age').waitFor()
   await snap('gate')
   await p.getByPlaceholder('Your age').fill('23')
   await go('Open Daytrip');await p.locator('.hub[open]').waitFor()
   await snap('today')
   await p.getByPlaceholder('What did you have?').fill('Kaya toast');await go('Add')
   await p.locator('.lineEntry').first().waitFor()
   await go('Food');await snap('food')
   await go('Show ranges');await p.locator('[aria-label="Show ranges"][aria-pressed=true]').waitFor()
   await p.getByPlaceholder('Name a meal, ingredient or drink').fill('bee hoon')
   await go('Select Tofu bee hoon')
   await go('As listed');await snap('detail')
   await go('Log food');await p.locator('.lineEntry').nth(1).waitFor()
   await go('Move & Body');await snap('move');await go('Add to plan')
   await go('How did it go?');await go('Yes');await p.getByText('Logged in your day').waitFor()
   await go('Journal');await go('Open journal');await go('Pen')
   await p.locator('select[aria-label="Link meal or movement"]').selectOption({index:1})
   const canvas=p.locator('.inkCanvas')
   await canvas.scrollIntoViewIfNeeded()
   const box=await canvas.boundingBox()
   await p.mouse.move(box.x+40,box.y+60)
   await p.mouse.down()
   await p.mouse.move(box.x+95,box.y+100,{steps:10});await p.mouse.up()
   await go('Undo ink');await go('Redo ink')
   await snap('ink')
   await go('Save page')
   await p.getByText('Saved for this session').waitFor()
   await esc()
   await go('Settings');await go('Save on this device')
   await p.getByText('Switch to temporary mode').waitFor()
   await esc()
   await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:18000})
   await p.context().setOffline(true)
   await p.reload();await p.locator('.hub[open]').waitFor();await snap('stored')
   const saved=await p.evaluate(async()=>{
    const {db}=await import('./ui/shell.js')
    return db.data.entries.map(e=>[e.type,e.page?.ink?.length,e.page?.links?.length,!!e.answer])
   })
   console.log(width,'stored',JSON.stringify(saved))
   assert.equal(saved.filter(e=>e[0]==='Food').length,2)
   assert.ok(saved.some(e=>e[3])&&saved.some(e=>e[1]===1&&e[2]))
   await go('Calendar');await snap('calendar');await esc()
   await go('Previous week')
   assert.equal(await p.locator('.lineEntry').count(),0)
   await go('Return to today')
   if(width===1366)await reader(p,go)
   console.log('PASS daily',width)
  }catch(e){
   errors.push('daily '+width)
   console.log('FAIL daily '+width,e.message.slice(0,580),e.stack.split('\n').find(l=>l.includes('health-browser.mjs')), (await p.locator('body').innerText()).slice(-210))
   await snap('failure')
  }finally{await p.close()}
 }
 await Promise.all([day(1366,845),day(390,844),day(820,1100)])
}
async function reader(p,go){
 await go('Food');await go('Scan or add food')
 const file=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=840;canvas.height=360
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,840,360)
  ctx.font='bold 48px Arial';ctx.fillStyle='black'
  ;['Protein 12 g','Fibre 3 g','Sodium 180 mg'].forEach((s,i)=>ctx.fillText(s,45,85+i*95))
  return canvas.toDataURL().split(',')[1]
 })
 await p.locator('input[aria-label="Read label file"]').setInputFiles({name:'label.png',mimeType:'image/png',buffer:Buffer.from(file,'base64')})
 await p.waitForFunction(()=>document.querySelector('.scanState')?.textContent.match(/Check each|Could not|cannot/i),null,{timeout:58000})
 assert.match(await p.locator('.scanState').innerText(),/Check each/)
 assert.equal(await p.getByPlaceholder('Protein · g').inputValue(),'12')
 console.log('PASS offline label reader')
}
