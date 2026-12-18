import {db,open} from './shell.ts'
import {btn,div,el,h,mono,p,row,say,textBox,report} from './kit.ts'
import {primary,shortcut} from './tools.ts'
import {entries,readingPaused} from './dates.ts'
import {detailed,opts,answers,link,patch,logMoment,moment,facts,viewMode,recordsList} from './daydata.ts'
import {normal,retrieve,simulate,questions,span,type Dish} from '../domain/food.ts'
import {timeline} from './daily.ts'
import type {Sample} from '../domain/health.ts'
import {icon} from './icons.ts'
let staged=''
export function stage(name:string){staged=name;open('food')}
export type DayDraft={quick?:string;name?:string;venue?:string;slot?:string}
export function foodLog(root:HTMLElement,redraw:()=>void,draft:DayDraft){
 if(staged){draft.name=staged;draft.venue='';draft.slot='Anytime'}
 const text=textBox('Name a meal, ingredient or drink',draft.name??'');staged='';text.maxLength=300
 const venue=textBox('Place or brand · optional',draft.venue??'');venue.maxLength=90
 venue.oninput=()=>{draft.venue=venue.value}
 const list=div('matchList'),detail=div('mealDetail')
 let slot=draft.slot??'Anytime',dish:Dish|undefined,answer:Sample|undefined,timer=0
 const actions=div('row')
 const note=async()=>{
  if(!text.value.trim())return say('Add a name or note first.')
  submit.disabled=true
  try{
   const estimate=dish?simulate(dish,venue.value,answers(),answer?{part:answer.choice,factor:answer.answer}:undefined):undefined
   await logMoment(moment('Food',text.value.trim(),{tags:[slot],...(estimate?{estimate}:{}),...(answer?{answer}:{})}))
   draft.name='';draft.venue='';draft.slot='Anytime';redraw();say('Added to your day')
  }finally{submit.disabled=false}
 }
 const submit=primary('Log food',note)
 const star=btn('Save as favourite',async()=>{
  const name=text.value.trim()
  if(!name)return say('Type a name first.')
  await patch({picks:[...new Set([name,...opts().picks??[]])].slice(0,80)})
  say('Saved to favourites');showPicks()
 },'softBtn',icon('star',18),'Save')
 actions.append(submit,star)
 function choose(food:Dish){
  dish=food;answer=undefined
  list.replaceChildren()
  const before=simulate(food,venue.value,answers())
  detail.replaceChildren(facts(before))
  const unpick=btn('Remove match',()=>{dish=undefined;answer=undefined;detail.replaceChildren();search()},'textLink')
  if(detailed()&&food.parts.length>1){
   const q=questions(food,venue.value,answers(),Math.random())
   const hint=div('askBox',h('About the '+q.part),p('An optional detail to refine this recipe.'))
   const choices=row()
   for(const [label,factor] of [['None',0],['A little',.55],['As listed',1],['Extra',1.45]] as const){
    choices.append(btn(label,()=>{
     const next=simulate(food,venue.value,answers(),{part:q.part,factor})
     answer={dish:food.name,venue:venue.value,choice:q.part,query:q.best,answer:factor,propensity:q.propensity,reward:q.pre-span(next)-q.effort}
     detail.replaceChildren(facts(next),btn('Edit answer',()=>choose(food),'textLink','Change · '+q.part+' · '+label),unpick)
    },'chip'))
   }
   hint.append(choices,btn('Skip question',()=>hint.remove(),'textLink','Skip'))
   detail.append(hint)
  }
  detail.append(unpick)
 }
 function search(){
  dish=undefined;answer=undefined;list.replaceChildren();detail.replaceChildren()
  if(!text.value.trim())return
  const found=retrieve(text.value,opts().items)
  if(!found.length)list.append(el('small','','No close match. You can still log your own words.'))
  else list.append(el('small','','Optional matches · choose one to see its ingredients'),...found.slice(0,3).map(({food})=>btn('Select '+food.name,()=>choose(food),'match',food.name,icon('right',15))))
 }
 venue.onchange=()=>{if(dish)choose(dish)}
 text.oninput=()=>{draft.name=text.value;dish=undefined;answer=undefined;detail.replaceChildren();list.replaceChildren();clearTimeout(timer);timer=window.setTimeout(search,150)}
 text.onkeydown=e=>{if(e.key==='Enter')submit.click()}
 const fav=div('picks')
 function showPicks(){
  const picks=opts().picks??[]
  const recent=readingPaused()?[]:db.data.entries.filter(e=>e.type==='Food').map(e=>e.note).filter(Boolean)
  const all=[...new Set([...picks,...recent])].slice(0,6)
  fav.replaceChildren()
  if(all.length)fav.append(h('Favourites & recent'),row(...all.map(name=>btn(name,()=>{draft.name=text.value=name;search();text.focus()},'chip'))))
  if(picks.length)fav.append(btn('Edit favourites',()=>{
   fav.replaceChildren(h('Remove a favourite'),...picks.map(s=>btn('Remove '+s,async()=>{await patch({picks:picks.filter(k=>k!==s)});showPicks()},'match',s,icon('close',14))),btn('Done',showPicks))
  },'textLink'))
 }
 showPicks()
 const box=div('flowBox logBox',h('What did you have?'),text,venue,recordsList(slot,['Anytime','Breakfast','Lunch','Dinner','Snack'],s=>draft.slot=slot=s),list,detail,actions,fav)
 if(text.value)search()
 root.append(div('titleline',el('h2','','Food'),btn('Scan or add food',()=>open('library'),'actionBtn',icon('plus',16),'Scan or add')),div('dailyColumns',div('hubPrimary',box,div('flowBox',h('Food journal'),timeline(entries().filter(e=>e.type==='Food'),redraw))),div('hubAside',div('jumpList',link('weekly','Plan the week','calendar'),link('meals','Meal planner','plate'),link('pantry','Pantry & groceries','basket'),link('menus','Menu helper','laptop'),link('table','Our table','letter'),link('library','Labels & saved foods','camera')),div('flowBox',h('Food details'),viewMode(redraw),el('small','','Gentle focuses on ingredients. Hide numbers also hides times and quantities in daily summaries. Ranges are optional per food.'),btn('Nutrition Engine',()=>open('engines'),'textLink','How estimates work',icon('right',14))))))
}
