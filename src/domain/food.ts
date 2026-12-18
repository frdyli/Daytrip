import {reference} from './reference.ts'
import type {Estimate,Item,Sample} from './health.ts'
export type Part=[string,number]
export type Dish={name:string;aliases:string[];parts:Part[];kind:string;source?:Item;instructions?:string}
const sources=new Map(reference.map(([name,id,label,values])=>[name,{name,values,source:'USDA FoodData Central · '+id+' · '+label,licence:'CC0 1.0',updated:'2018-04',basis:'100 g'}]))
const recipes:Dish[]=[]
function dish(name:string,forms:string,kind:string,parts:Record<string,number>,instructions:string){
 recipes.push({name,aliases:forms.split('|'),kind,parts:Object.entries(parts),instructions})
}
// Recipe cards are original approximations. The local recipes are not restaurant disclosures.
dish('Chicken rice bowl','chicken rice|hainanese chicken rice|nasi ayam|鸡饭|海南鸡饭','Poultry',{rice:180,chicken:90,cucumber:40,'soy sauce':8},'Arrange cooked chicken over warm rice with cucumber. Serve with soy sauce.')
dish('Tomato egg rice','tomato egg|番茄炒蛋|tomato scrambled eggs on rice','Vegetarian',{rice:160,'scrambled egg':100,tomato:100},'Fold soft scrambled eggs into warm tomatoes and serve over rice.')
dish('Tofu bee hoon','bee hoon|tofu noodles|米粉|vegetarian beehoon|bihun tofu','Plant-based',{'rice noodles':170,tofu:100,'bok choy':70,'soy sauce':10},'Toss cooked rice noodles with pan-seared tofu, wilted greens and soy sauce.')
dish('Coconut rice and egg','nasi lemak|椰浆饭|coconut rice','Vegetarian',{rice:165,'coconut milk':35,egg:50,peanuts:16,cucumber:30,'hot sauce':10},'Serve coconut rice with boiled egg, peanuts, cucumber and chilli.')
dish('Tuna sandwich','tuna toast|tuna sando|tuna melt','Fish',{bread:62,tuna:70,tomato:38,cheddar:20},'Layer drained tuna, tomato and cheese on bread and toast.')
dish('Peanut banana toast','banana toast|peanut toast|peanut butter toast','Plant-based',{bread:60,banana:90,'peanut butter':26},'Layer sliced banana over peanut butter on toast.')
dish('Yoghurt bowl','yogurt bowl|yogurt with oats|yoghurt oats','Vegetarian',{yoghurt:170,oats:35,banana:75,peanuts:14},'Spoon yoghurt over oats and add banana and peanuts.')
dish('Vegetable fried rice','fried rice|egg fried rice|炒饭|nasi goreng','Vegetarian',{rice:180,'scrambled egg':68,peas:40,carrot:40,'soy sauce':9},'Stir-fry vegetables with cooked rice, scrambled egg and soy sauce.')
dish('Chickpea pita','hummus wrap|chickpea wrap','Plant-based',{pita:66,hummus:50,chickpeas:65,cucumber:35,tomato:45},'Fill a warm pita with hummus, chickpeas and chopped vegetables.')
dish('Tofu rice bowl','tofu rice|tau kwa rice|豆腐饭','Plant-based',{rice:165,tofu:110,broccoli:70,'soy sauce':9},'Layer cooked tofu and broccoli over rice. Add soy sauce to taste.')
dish('Mushroom pasta','pasta with mushrooms|spinach pasta','Plant-based',{pasta:180,mushroom:80,spinach:50,onion:40},'Cook the onion and mushrooms, wilt spinach and fold through warm pasta.')
dish('Coconut lentil rice','dal rice|dhal rice|dal chawal','Plant-based',{rice:155,lentils:105,spinach:60,'coconut milk':40},'Warm cooked lentils with coconut milk and spinach. Serve with rice.')
dish('Avocado toast','avo toast|avocado on toast','Plant-based',{'wholemeal bread':70,avocado:80,tomato:45},'Mash avocado onto toast and top with tomato.')
dish('Soy banana oats','banana oats|oatmeal with banana','Plant-based',{oats:45,'soy milk':180,banana:75},'Cook oats in soy milk and top with sliced banana.')
dish('Black bean bowl','bean bowl|quinoa and beans','Plant-based',{quinoa:165,'black beans':100,corn:50,avocado:55,tomato:40},'Combine warm quinoa and cooked beans. Add sweetcorn, avocado and tomato.')
export {recipes}
const synonyms:Record<string,string[]>={'rice noodles':['vermicelli','kway teow'],egg:['eggs','boiled egg','telur'],chicken:['ayam','roast chicken'],rice:['nasi','white rice','steamed rice'],milk:['whole milk'],tofu:['tau kwa'],yoghurt:['yogurt'],bread:['toast'],chickpeas:['chickpea'],banana:['bananas'],tomato:['tomatoes'],cucumber:['cucumbers'],oats:['rolled oats'],peas:['green peas'],'bok choy':['pak choi','xiao bai cai']}
const singles:Dish[]=Array.from(sources.values()).map(source=>({name:source.name,aliases:synonyms[source.name]??[],kind:'Ingredient',parts:[[source.name,100]],source}))
export const normal=(v:string)=>v.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const words=(s:string)=>normal(s).split(' ').filter(Boolean)
export const catalog=(items:Item[]=[])=>[...items.map(source=>({name:source.name,aliases:source.barcode?[source.barcode]:[],kind:'Saved food',parts:[[source.name,100] as Part],source})),...recipes,...singles]
// A local hashed character n-gram embedding. This is a lexical model.
function embedding(key:string){
 const v=new Float32Array(256)
 for(const w of words(key)){
  const s=' '+w+' '
  for(let i=0;i<s.length-2;i++)v[(s.charCodeAt(i)*31*31+s.charCodeAt(i+1)*31+s.charCodeAt(i+2))%256]++
 }
 const mag=Math.hypot(...v)||1
 return v.map(x=>x/mag)
}
const dot=(a:Float32Array,b:Float32Array)=>a.reduce((s,v,i)=>s+v*b[i],0)
export function retrieve(q:string,items:Item[]=[],mode:'hybrid'|'bm25'|'nearest'='hybrid'){
 const raw=normal(q)
 if(!raw)return []
 const query=words(raw),vec=embedding(raw)
 const docs=catalog(items).map(food=>{
  const names=[food.name,...food.aliases].map(normal)
  const tokens=words(names.join(' '))
  return {food,names,tokens}
 })
 const mean=docs.reduce((s,v)=>s+v.tokens.length,0)/docs.length
 const idfs=query.map(t=>Math.log((docs.length+1)/(docs.filter(d=>d.tokens.includes(t)).length+.5)))
 return docs.map(({food,names,tokens})=>{
  const exact=names.includes(raw)
  const near=Math.max(...names.map(n=>dot(vec,embedding(n))))
  const bm=query.reduce((s,t,i)=>{
   const tf=tokens.filter(x=>x===t).length
   return s+idfs[i]*tf*2.2/(tf+1.2*(.25+.75*tokens.length/mean))
  },0)
  const score=mode==='nearest'?near:mode==='bm25'?bm:(exact?30:0)+bm+4*near
  return {food,score,exact,near,bm}
 }).filter(d=>d.score>0&&(d.exact||d.near>.32||d.bm>0)).sort((a,b)=>b.score-a.score).slice(0,5)
}
export function prior(samples:Sample[],dish:string,venue:string,part:string){
 const all=samples.filter(s=>s.dish===dish&&s.choice===part)
 const mean=(4+all.reduce((n,s)=>n+s.answer,0))/(4+all.length)
 const local=all.filter(s=>!!venue&&normal(s.venue)===normal(venue))
 return (3*mean+local.reduce((n,s)=>n+s.answer,0))/(3+local.length)
}
function random(seed:number){let i=seed;return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}
export type Adjustment={part:string;factor:number}
export function simulate(food:Dish,venue='',history:Sample[]=[],change?:Adjustment,seed=731,n=480){
 const rng=random(seed),runs:number[][]=[[],[],[]],missing=new Set<number>()
 const parts=food.parts.map(([part,g])=>{
  const item=food.source??sources.get(part)
  if(!item)throw Error('Unknown recipe component')
  const known=change?.part===part,mean=known?change.factor:prior(history,food.name,venue,part),spread=known?.085:food.source?.basis==='per serving'?.10:.39
  return {part,g,mean,spread,item}
 })
 for(let k=0;k<n;k++){
  const totals=[0,0,0]
  for(const {item,g,mean,spread} of parts){
   const scale=g/100*mean*(1+spread*(rng()+rng()-1))
   item.values.forEach((v,i)=>{if(v===null)missing.add(i);else totals[i]+=v*scale})
  }
  totals.forEach((v,i)=>runs[i].push(v))
 }
 const ranges=runs.map((a,i):[number,number]|null=>{
  a.sort((x,y)=>x-y)
  return missing.has(i)?null:[a[Math.floor(n*.1)],a[Math.floor(n*.9)]]
 })
 const result:Estimate={title:food.name,source:food.source?.source??'Daytrip recipe · USDA FDC '+parts.map(p=>p.item.source.split(' · ')[1]).join(', '),licence:food.source?.licence??'Ingredient data CC0 1.0 · Daytrip recipe',updated:food.source?.updated??'2018-04',parts:parts.map(p=>p.part),basis:food.source?.basis??'one recipe serving',venue,confidence:food.source?'Reference only':'Rough recipe match',ranges}
 return result
}
export const span=(r:Estimate)=>r.ranges.reduce((sum,v,i)=>sum+(v?(v[1]-v[0])/[20,5,600][i]:0),0)
export function questions(food:Dish,venue:string,history:Sample[],explore:number){
 const pre=span(simulate(food,venue,history))
 const options=food.parts.map(([part],i)=>{
  const effort=i===0?.03:.06
  const gain=pre-span(simulate(food,venue,history,{part,factor:1}))-effort
  return {part,gain,effort}
 })
 const best=options.reduce((a,b)=>b.gain>a.gain?b:a)
 const option=explore<.15?options[Math.floor(explore/.15*options.length)]:best
 return {...option,best:best.part,propensity:.15/options.length+(option===best?.85:0),pre}
}
export function formatRange(v:[number,number]|null,i:number){
 if(!v)return 'Unavailable'
 const r=i===2?5:1
 return Math.floor(v[0]/r)*r+'–'+Math.ceil(v[1]/r)*r+(i===2?' mg':' g')
}
export const nutrients=['Protein','Fibre','Sodium']
export function ips(records:Sample[]){
 if(!records.length)return null
 const rewards=records.map(s=>s.reward/s.propensity*(s.choice===s.query?1:0))
 return {n:records.length,value:rewards.reduce((s,r)=>s+r,0)/records.length}
}
export function recipeMatches(food:Dish,pantry:string){
 const have=new Set(pantry.toLowerCase().split(/[,，;\n]/).map(normal))
 return food.parts.filter(([n])=>[n,...synonyms[n]??[]].some(v=>have.has(normal(v)))).map(p=>p[0])
}
export function section(part:string){
 if(/peas$|spinach|tomato|onion|apple|greens|avocado|mushroom|broccoli|banana|potato|orange|carrot|bok choy|cucumber|corn/.test(part)&&part!=='chickpeas')return 'Fruit & vegetables'
 if(/chicken|milk|egg|cheddar|tofu|yoghurt|hummus/.test(part))return 'Chilled'
 return 'Pantry'
}
