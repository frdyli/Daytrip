import {validItem,type Item,type Nutrition} from './health.ts'
function value(v:unknown){
 if(v===null||v===undefined||String(v).trim()==='')return null
 const x=Number(v);if(!Number.isFinite(x)||x<0||x>100000)throw Error('Check nutrient values. Leave unknowns blank.')
 return x
}
function csv(text:string){
 const rows:string[][]=[],line:string[]=[]
 let s='',quoted=false
 for(let i=0;i<=text.length;i++){
  const c=i===text.length?'\n':text[i]
  if(c==='"'){if(quoted&&text[i+1]==='"'){s+='"';i++}else quoted=!quoted}
  else if(!quoted&&(c===','||c==='\n')){
   line.push(s.trim());s=''
   if(c==='\n'){if(line.some(Boolean))rows.push(line.splice(0));else line.length=0}
  }else if(c!=='\r')s+=c
 }
 if(quoted)throw Error('Unclosed CSV field.')
 const header=rows.shift()??[]
 return rows.map(r=>Object.fromEntries(header.map((k,i)=>[k,r[i]])))
}
type Row=Record<string,unknown>
export function readFoods(text:string,updated:string){
 const raw=/^\s*[[{]/.test(text)?JSON.parse(text):csv(text)
 const items:Row[]=Array.isArray(raw)?raw:raw.SRLegacyFoods??raw.FoundationFoods??raw.BrandedFoods??[raw]
 if(items.length===0||items.length>1500)throw Error('Choose a file with 1 to 1,500 foods.')
 return items.map(r=>{
  let item:Item
  if(r.fdcId&&Array.isArray(r.foodNutrients)){
   const nutrient=(id:number)=>value(r.foodNutrients && (r.foodNutrients as {nutrient?:{id:number};amount?:number}[]).find(n=>n.nutrient?.id===id)?.amount)
   item={name:String(r.description??'').slice(0,120),barcode:String(r.gtinUpc??''),values:[nutrient(1003),nutrient(1079),nutrient(1093)],basis:'100 g',source:'USDA FDC · '+r.fdcId,licence:'CC0 1.0',updated:String(r.publicationDate||updated)}
  }else{
   const a=Array.isArray(r.values)?r.values:[r.protein,r.fibre??r.fiber,r.sodium]
   item={name:String(r.name??'').trim(),barcode:String(r.barcode??''),values:a.map(value) as Nutrition,basis:r.basis==='per serving'?'per serving':'100 g',source:String(r.source||'Own file'),licence:String(r.licence||'Private entry'),grade:String(r.grade||''),updated:String(r.updated||updated)}
  }
  if(!validItem(item))throw Error('Check the name, barcode and values in your file.')
  return item
 })
}
export function parseLabel(raw:string){
 const find=(rx:RegExp)=>{
  const match=rx.exec(raw)
  if(!match)return null
  const n=Number(match[1].replace(',','.'))
  return n*(/sodium/i.test(match[0])?(match[2]?.toLowerCase()==='g'?1000:1):(match[2]?.toLowerCase()==='mg'?.001:1))
 }
 return [find(/protein\s*[:.]?\s*(\d+(?:[.,]\d+)?)\s*(mg|g)?/i),find(/(?:dietary\s*)?fib(?:re|er)\s*[:.]?\s*(\d+(?:[.,]\d+)?)\s*(mg|g)?/i),find(/sodium\s*[:.]?\s*(\d+(?:[.,]\d+)?)\s*(mg|g)?/i)]
}
