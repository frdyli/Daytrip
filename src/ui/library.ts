import {db,open,tools,panel} from './shell.ts'
import {el,div,p,h,mono,row,btn,textBox,say,report} from './kit.ts'
import {detailed,opts,patch,mode,recordsList} from './daydata.ts'
import {readFoods,parseLabel} from '../domain/importer.ts'
import {primary} from './tools.ts'
import {stage} from './foodlog.ts'
import {nutrients} from '../domain/food.ts'
import type {Item} from '../domain/health.ts'
export function readFile(owner:HTMLDialogElement,file:File,type:'ocr'|'barcode'){
 if(file.size>18000000||!/^image\/(jpeg|png|webp|heic)$/.test(file.type))throw Error('Choose a photo under 18 MB.')
 return new Promise<string>((resolve,reject)=>{
  const frame=el('iframe');frame.hidden=true;frame.title='On-device reader'
  const timeout=window.setTimeout(cancel,55000)
  function clean(){clearTimeout(timeout);frame.remove();removeEventListener('message',response);owner.removeEventListener('close',cancel)}
  function cancel(){clean();reject(Error('Could not read this image. Try a close crop or type the details.'))}
  function response(e:MessageEvent){
   if(e.source!==frame.contentWindow||e.origin!==location.origin)return
   if(typeof e.data?.value!=='string'||!e.data.value.trim())return cancel()
   clean();resolve(e.data.value.slice(0,8000))
  }
  owner.addEventListener('close',cancel);addEventListener('message',response)
  frame.onload=()=>frame.contentWindow?.postMessage({type,file},location.origin)
  frame.src='./reader/index.html';owner.append(frame)
 })
}
const now=()=>new Date().toISOString().slice(0,10)
tools.library=()=>{
 const {body,d}=panel('Food library')
 function draw(){
  const name=textBox('Food name'),barcode=textBox('Barcode digits'),note=el('output','scanState')
  note.setAttribute('role','status')
  const values=nutrients.map((n,i)=>textBox(n+(i===2?' · mg':' · g')))
  values.forEach(x=>x.inputMode='decimal');barcode.inputMode='numeric'
  let grade='',basis='100 g',source='Personal entry'
  const saved=opts().items??[]
  const results=div('stock')
  function search(){
   const matches=saved.filter(i=>!barcode.value||i.barcode===barcode.value)
   results.replaceChildren(h('Your foods'))
   if(!matches.length)results.append(p(barcode.value?'No local match. Add the label below.':'Save a custom food or import your own file.'))
   for(const item of matches.slice(0,18))results.append(div('paper',h(item.name),el('small','',item.source+' · '+item.licence+(mode()==='hidden'?'':' · '+item.updated)+(item.grade?' · Labelled Nutri-Grade '+item.grade:'')),row(btn('Use in log',()=>stage(item.name)),btn('Remove',async()=>{await patch({items:saved.filter(x=>x!==item)});draw()}))))
  }
  barcode.oninput=search;search()
  function picker(label:string,type:'barcode'|'ocr'|'file'){
   const input=el('input');input.type='file';input.accept=type==='file'?'.json,.csv':'image/jpeg,image/png,image/webp,image/heic';input.hidden=true
   input.setAttribute('aria-label',label+' file')
   input.onchange=async()=>{
    const file=input.files?.[0];if(!file)return
    try{
     note.textContent='Reading on this device…'
     if(type==='file'){
      if(file.size>9500000)throw Error('Choose a smaller CSV or JSON file.')
      const items=readFoods(await file.text(),now())
      if(!d.open)return
      const add=primary('Import these foods',async()=>{await patch({items:[...items,...opts().items??[]]});draw();say('Food file imported')})
      note.replaceChildren('Review · '+items.slice(0,3).map(i=>i.name).join(', ')+(items.length>3?' and more':''),add)
     }else{
      const value=await readFile(d,file,type)
      if(type==='barcode'){
       if(!/^\d{8,14}$/.test(value))throw Error('No retail barcode detected.')
       barcode.value=value;search();note.textContent='Code read. Check your saved foods.'
      }else{
       const data=parseLabel(value)
       if(!data.some(x=>x!==null))throw Error('Could not find protein, fibre or sodium on the label.')
       values.forEach((v,i)=>v.value=String(data[i]??''));source='Label · reviewed by user'
       note.textContent='Check each unit, value and serving basis against your package. The reader may mistake columns.'
      }
     }
    }catch(e){if(d.open)note.textContent=(e as Error).message}finally{input.value=''}
   }
   return div('pickFile',btn(label,()=>input.click()),input)
  }
  const details=el('details')
  details.append(el('summary','','Import format & rights'),p('Choose your own CSV or JSON, or a US FoodData Central JSON subset. CSV columns can include name, barcode, protein, fibre, sodium, grade, source, licence, updated, basis. Per 100 g by default. Leave unknowns blank. Only import data you have the right to use.'))
  body.replaceChildren(p('Use a photo or type the label. Barcodes look up your local list. No photo is kept.'),row(picker('Read barcode','barcode'),...(detailed()?[picker('Read label','ocr')]:[]),picker('Import file','file')),note,barcode,results,h('New food'),name)
  if(detailed()){
   body.append(recordsList(basis,['100 g','per serving'],s=>basis=s),...values,p('Beverage grade printed on the label, if present.'),recordsList('Unknown',['Unknown','A','B','C','D'],s=>grade=s==='Unknown'?'':s))
  }else body.append(p('To review label nutrition, choose Show ranges in Food.'))
  body.append(primary('Save food',async()=>{
   const [item]=readFoods(JSON.stringify([{name:name.value,barcode:barcode.value,source,grade,values:values.map(x=>x.value),basis}]),now())
   await patch({items:[item,...opts().items??[]]});draw();say('Food saved')
  }),details)
 }
 draw()
}
