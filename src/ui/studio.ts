import {db,ui,open} from './shell.ts'
import {icon,objectPath} from './icons.ts'
import {div,btn,pic,el,report} from './kit.ts'
import {dateName} from './dates.ts'

const products:Record<string,string>={
 'Plate':'plate','Gym bag':'sport','Food library':'basket','Plan the week':'calendar','Our table':'letter','Menu helper':'plate','My day':'organizer',Calendar:'calendar',Record:'phone','Check in':'phone',Journal:'journal',Focus:'headphones',Mixtape:'disc',
 'Meal planner':'calendar',Letters:'letter',Passport:'camera','Doodle card':'pencils','Star ferry':'game','Coastal radio':'stereo',
 'Loop studio':'tape','Quiet space':'moon','A little side quest?':'charm',Companions:'bunny',Pantry:'basket',
 'Day assistant':'laptop',Logbook:'journal','Make a postcard':'letter','Organizer case':'organizer',
 'Cloud piano':'stereo','Idea jar':'charm','Star tide':'moon','Star thread':'moon'
}
export function send(d:HTMLDialogElement,action:string){d.dispatchEvent(new CustomEvent('pose',{detail:action}))}
export function desk(){
 const scenes=document.querySelectorAll<HTMLDialogElement>('dialog[open].work,dialog[open].hub')
 for(const d of scenes)d.close()
}
ui.mount=(d,title)=>{
 const art=products[title]
 if(!art)return false
 d.classList.add('work')
 const cap=d.querySelector<HTMLElement>('.cap')!,body=d.querySelector<HTMLElement>('.panelbody')!
 const zone=div('modelzone')
 const close=cap.querySelector('button.close:last-child')!
 const back=cap.querySelector('button[aria-label="Back"]')
 const left=btn(back?'Back':'Back to desk',()=>d.close(),'homekey',icon('left',17),back?'Back':'Desk')
 const nav=div('worknav',left,el('span','worktitle',title),
  div('worklinks',btn('Calendar',()=>title==='Calendar'?d.querySelector<HTMLElement>('.month button')?.focus():open('calendar'),'mini',icon('today',18)),
  btn('Day assistant',()=>title==='Day assistant'?body.querySelector('button')?.focus():open('assistant'),'mini',icon('star',20)),
  btn('Return to desk',desk,'mini',icon('home',18))))
 cap.replaceChildren(el('h2','',title),close)
 const paper=div('workspaceContent',cap,body)
 const stage=div('bench',zone,paper)
 d.prepend(nav,stage)
 let version=0,dispose:(()=>void)|undefined
 function set(name:string){
  const id=++version
  dispose?.();dispose=undefined
  d.dataset.art=name;zone.dataset.mode='loading'
  zone.replaceChildren(pic(objectPath(name),'modelstill'))
  import('./viewer.ts').then(({mountViewer})=>{
   if(id===version&&d.open)dispose=mountViewer(zone,name,d)
  }).catch(report)
 }
 if(title==='Calendar'){zone.hidden=true;d.dataset.art='dates'}
 else set(title==='Companions'?db.data.pet?.kind??'bunny':art)
 d.addEventListener('changeobject',e=>set((e as CustomEvent<string>).detail))
 d.addEventListener('close',()=>{version++;dispose?.()},{once:true})
 d.addEventListener('resume',()=>{send(d,'refresh');nav.title=dateName()})
 return true
}
