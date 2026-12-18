import {db,tools,panel,open} from './shell.ts'
import {el,h,p,btn,div,row,mono,say,textBox,pic} from './kit.ts'
import {shortcut,set,primary} from './tools.ts'
import {dateName,after,date,key,select} from './dates.ts'
import {day} from '../storage/store.ts'
import {simulate,recipes,recipeMatches,section,type Dish,nutrients,formatRange} from '../domain/food.ts'
import {shortlist,makeWeek,swap} from '../domain/menu.ts'
import {facts,detailed,recordsList,opts,mode,patch,answers} from './daydata.ts'
import {stage} from './foodlog.ts'
import {mealPlanner} from './organize.ts'
import {objectPath} from './icons.ts'
import {icon} from './icons.ts'
const diets=['Any','Vegetarian','Plant-based']
function detail(food:Dish){
 const {body}=panel('Recipe')
 let servings=1
 const line=div('stock')
 const paint=()=>{
  line.replaceChildren()
  const have=recipeMatches(food,db.data.pantry??'')
  for(const [item,n] of food.parts)line.append(div('reading',item+(have.includes(item)?' · on hand':''),el('strong','',mode()==='hidden'?'':String(n*servings)+' g')))
 }
 const amount=el('output')
 const spin=(n:number)=>{servings=Math.max(1,Math.min(16,servings+n));amount.textContent=servings+(servings===1?' serving':' servings');paint()}
 spin(0)
 body.append(h(food.name),p(food.instructions??''),line)
 if(mode()!=='hidden')body.append(row(btn('Fewer servings',()=>spin(-1),'',icon('minus',16)),amount,btn('More servings',()=>spin(1),'',icon('plus',16))))
 body.append(btn('Add missing groceries',()=>groceries([food])),primary('Plan this',()=>{body.closest('dialog')?.close();mealPlanner(food.name)}))
}
async function groceries(list:Dish[]){
 const missing=list.flatMap(food=>{
  const have=recipeMatches(food,db.data.pantry??'')
  return food.parts.map(([part])=>part).filter(s=>!have.includes(s))
 })
 await set('shopping',[...new Set([...db.data.shopping??[],...missing])],'pantry')
 say(missing.length?'Missing items added to Groceries':'All listed ingredients are in your pantry')
}
export function shoppingRows(update:()=>void){
 const items=db.data.shopping??[],group=div('stock')
 for(const s of ['Fruit & vegetables','Chilled','Pantry']){
  const list=items.filter(x=>section(x)===s);if(!list.length)continue
  group.append(mono(s),...list.map(x=>btn('Remove '+x,async()=>{
   await set('shopping',(db.data.shopping??[]).filter(i=>i!==x),'pantry');update()
  },'agenda',icon('ok',17),x)))
 }
 return group
}
tools.weekly=()=>{
 const {body,d}=panel('Plan the week')
 let diet=opts().prefs??'Any',offset=0,slot='Dinner'
 const wishes=textBox('Ingredients you enjoy · optional')
 const list=div('stock')
 let week:Dish[]=[]
 function draw(refresh=true){
  const start=date()
  if(refresh)week=makeWeek(diet,db.data.pantry??'',wishes.value,offset)
  list.replaceChildren()
  week.forEach((food,i)=>{
   const date=after(start,i)
   const item=div('weekMeal',btn('Recipe for '+food.name,()=>detail(food),'agenda',div('byline',mono(dateName(date)),el('strong','',food.name))),btn('Swap '+food.name,()=>{
    const choices=shortlist(recipes.map(r=>r.name),diet,wishes.value,db.data.pantry??'').filter(r=>r.rank>=0).map(r=>r.recipe!)
    week[i]=choices[(choices.indexOf(food)+1)%choices.length];draw(false)
   },'roundBtn','↻'))
   list.append(item)
  })
  list.append(primary('Add week to plan',async()=>{
   const current=db.data.meals??[]
   const meals=week.map((r,i)=>({id:crypto.randomUUID(),slot,date:day(after(start,i)),text:r.name})).filter(m=>!current.some(x=>x.date===m.date&&x.slot===slot&&m.text===x.text))
   if(!meals.length)return say('Already planned.')
   await set('meals',[...current,...meals],'weekly')
   if(opts().prefs!==diet)await patch({prefs:diet})
   say('Your menu is on the calendar.')
  }),btn('Add missing groceries',()=>groceries(week)),row(shortcut('pantry'),shortcut('meals')))
 }
 body.append(p('Choose one slot to plan from the selected day. Existing ideas stay in place.'),recordsList(diet,diets,v=>{diet=v;draw()}),recordsList(slot,['Breakfast','Lunch','Dinner','Snack'],v=>slot=v),wishes,btn('Refresh suggestions',()=>{offset=wishes.value?0:offset+1;draw()}),list)
 d.addEventListener('resume',()=>draw(false));draw()
}
tools.menus=()=>{
 const {body}=panel('Menu helper')
 const name=textBox('Restaurant or shop · optional')
 const text=textBox('Paste menu names, one per line','',true)
 const prefer=textBox('Ingredients I prefer · separated by commas')
 let diet=opts().prefs??'Any'
 const out=div('recipeList')
 const compare=()=>{
  const lines=text.value.split('\n').map(s=>s.trim().slice(0,160)).filter(Boolean).slice(0,25)
  if(!lines.length)return say('Add a dish first.')
  out.replaceChildren()
  for(const {line,recipe,why,rank} of shortlist(lines,diet,prefer.value,'')){
   const box=div('paper',h(line),p(why))
   if(recipe&&rank>=0){
    const basic=simulate(recipe,name.value,answers())
    const alt=swap(recipe),next=simulate(alt,name.value,answers())
    const compare=el('details')
    compare.append(el('summary','',alt.name))
    if(detailed())basic.ranges.forEach((old,i)=>{
     const other=next.ranges[i]
     if(!old||!other)return
     compare.append(p(nutrients[i]+' · estimated change '+formatRange([other[0]-old[1],other[1]-old[0]],i)))
    })
    compare.append(el('small','','Recipe scenario only. A shop may prepare it differently.'))
    box.append(facts(basic),compare)
   }
   box.append(row(btn('Plan this',()=>mealPlanner(line)),btn('Use in log',()=>stage(line))))
   out.append(box)
  }
 }
 body.append(p('Compare names against your ingredient preferences. Only exact recipe aliases get estimates. Confirm ingredients, allergens and dietary needs with the venue.'),name,text,btn('Try an example',()=>{text.value='Chicken rice\nTofu bee hoon\nMushroom pasta\nHouse special';compare()}),prefer,recordsList(diet,diets,v=>{diet=v;out.replaceChildren()}),primary('Compare menu',compare),out)
}
