import {db,open} from './shell.ts'
import {btn,div,el,h,p,pic,mono,row,say} from './kit.ts'
import {icon,objectPath} from './icons.ts'
import {dateStamp,key,readingPaused} from './dates.ts'
import {set} from './tools.ts'
import type {Entry,Meal} from '../domain/model.ts'
import type {Options,Sample,Estimate} from '../domain/health.ts'
import {formatRange,nutrients} from '../domain/food.ts'
export const opts=()=>db.data.options??{}
export const mode=()=>opts().mode??'gentle'
export const detailed=()=>mode()==='details'&&!readingPaused()
export const patch=(update:Partial<Options>)=>set('options',{...opts(),...update},'daily')
export const answers=()=>readingPaused()?[]:db.data.entries.flatMap(e=>e.answer?[e.answer]:[]) as Sample[]
export const link=(id:string,title:string,name:string)=>btn(title,()=>open(id),'jump',pic(objectPath(name)),el('span','',title),icon('right',17))
export const moment=(type:string,note:string,fields:Partial<Entry>={}):Entry=>({t:dateStamp(),key:key(),note,type,mood:[],tags:[],helped:[],urges:[],...fields})
export const logMoment=(entry:Entry)=>db.commit({type:'note',entry},'daily')
export const planned=(m:Meal)=>m.id??[m.date,m.slot,m.text].join('|').slice(0,300)
export function recordsList(label:string,values:string[],onpick:(v:string)=>void){
 const line=div('choices')
 let selected=label
 const paint=()=>line.replaceChildren(...values.map(value=>{
  const b=btn(value,()=>{selected=value;onpick(value);paint()},'chip')
  b.setAttribute('aria-pressed',String(value===selected));return b
 }))
 paint();return line
}
export function facts(a:Estimate){
 const info=div('facts',mono(a.confidence),h(a.title))
 if(a.parts.length>1)info.append(p(a.parts.join(' · ')))
 if(detailed()){
  info.append(el('small','','Estimated middle 80% of the model · '+a.basis),...a.ranges.map((v,i)=>div('reading',nutrients[i],el('strong','',formatRange(v,i)))))
  info.append(el('small','','Assumptions about the ingredients can be wrong. This range does not cover unlisted ingredients.'))
 }
 const details=el('details')
 details.append(el('summary','','Source & assumptions'),p(a.source),p(a.licence+(mode()==='hidden'?'':' · '+a.updated)),el('small','','Recipe quantities are illustrative. Check the label or ask the venue for ingredients.'))
 info.append(details);return info
}
export function viewMode(redraw:()=>void){
 const change=async(value:Options['mode'])=>{await patch({mode:value});redraw();say(value==='details'?'Ranges visible in individual food notes.':'Nutrition numbers hidden.')}
 const group=div('modeSwitch')
 for(const [v,t] of [['gentle','Gentle'],['hidden','Hide numbers'],['details','Show ranges']] as const){
  const b=btn(t,()=>change(v),'chip');b.setAttribute('aria-pressed',String(mode()===v));group.append(b)
 }
 return group
}
