/** Pure model. No device capabilities, wall clock, random IDs, DOM or storage. */
export type Stop=[string,number,string,boolean?]
export type Entry={t:number,type:string,tags:string[],mood:string[],urges:string[],helped:string[],note:string}
export type Card={place:number,hat:number,date:string,stamp:string,text:string,art?:string}
export type Sticker={x:number,y:number,size:number,angle:number,glyph:string}
export type Meal={date:string;slot:string;text:string}
export type Data={
 meals?:Meal[];ideas?:string[];caseColor?:number
 day:string; name:string; place:number; hat:number; dark:boolean; sunset?:boolean; lite?:boolean
 stops:Stop[]; entries:Entry[]; cards:Card[]; hidden?:number[]; until:number; remember:boolean
 decor?:number; light?:'clock'|'day'|'sunset'|'night'; weather?:string; stickers?:Sticker[]; finds?:string[]
}
export const seed=(day:string):Data=>({day,name:'',place:0,hat:0,dark:false,remember:false,until:0,entries:[],cards:[],
 stops:[['Take a quiet moment',6,'ground'],['Choose one thing to focus on',7,'focus'],['Write a postcard to myself',8,'post']]})
export const legacyKey='daytrip.private.v1'
export const cadence=24
export const fields=['stops','entries','cards','name','place','hat','dark','sunset','lite','hidden','decor','light','weather','stickers','finds','until','day','meals','ideas','caseColor'] as const
type Field=typeof fields[number]
const list=(a:unknown):a is string[]=>Array.isArray(a)&&a.every(t=>typeof t==='string')
function range(n:number,max:number){return Number.isInteger(n)&&n>=0&&n<=max}
export function validate(s:Data):Data{
 const valid=typeof s?.day==='string'&&typeof s.name==='string'&&typeof s.remember==='boolean'
 &&['dark','lite','sunset'].every(k=>!(k in s)||typeof s[k as 'dark']==='boolean')
 &&range(s.place,2)&&range(s.hat,2)&&range(s.decor??0,2)&&Number.isFinite(s.until)
 &&Array.isArray(s.entries)&&s.entries.every(e=>Number.isFinite(e.t)&&typeof e.note==='string'&&typeof e.type==='string'&&[e.tags,e.urges,e.mood,e.helped].every(list))
 &&Array.isArray(s.stops)&&s.stops.every(r=>Array.isArray(r)&&typeof r[0]==='string'&&typeof r[2]==='string'&&Number.isInteger(r[1]))
 &&Array.isArray(s.cards)&&s.cards.every(c=>range(c.place,2)&&range(c.hat,2)&&list([c.date,c.stamp,c.text])&&(!c.art||/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(c.art)))
 &&range(s.caseColor??0,2)&&list(s.ideas??[])
 &&(s.meals??[]).every(m=>list([m.date,m.slot,m.text])&&m.text.length<=300)
 &&(s.hidden??[]).every(n=>range(n,5))&&list(s.finds??[])
 &&(s.stickers??[]).every(t=>[t.x,t.y,t.size,t.angle].every(Number.isFinite)&&typeof t.glyph==='string')
 &&['clock','day','sunset','night'].includes(s.light??'clock')
 &&['petals','rain','fireflies','snow','clear'].includes(s.weather??'clear')
 if(!valid)throw Error('Unsupported or damaged save')
 return s
}
export function migrate(raw:unknown,day:string):Data{
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!('entries' in raw)||!('cards' in raw)||!('stops' in raw))throw Error('Incomplete save')
 return validate({...seed(day),...structuredClone(raw)} as Data)
}
export type Change=
 |{type:'start';value:Data}
 |{type:'set';key:Field;value:Data[Field]}
 |{type:'note';entry:Entry}
 |{type:'post';card:Card}
 |{type:'stop';stop:Stop}
 |{type:'find';id:string}
 |{type:'day';date:string}
export type Action=Change|{type:'undo'|'redo'}
export type RecordV2={version:2;seq:number;at:number;op:Action;source:string}
export type Frame={data:Data,past:Change[],future:Change[],seq:number}
export const freshFrame=(day:string):Frame=>({data:seed(day),past:[],future:[],seq:0})
function apply(s:Data,c:Change):Data{
 switch(c.type){
  case 'start':return validate(c.value)
  case 'set':if(!fields.includes(c.key))throw Error('Unknown field')
   return validate({...s,[c.key]:c.value})
  case 'note':return validate({...s,entries:[c.entry,...s.entries]})
  case 'post':return validate({...s,cards:[c.card,...s.cards],stops:s.stops.map(r=>r[2]==='post'?[r[0],r[1],r[2],true]:r)})
  case 'stop':return validate({...s,stops:[...s.stops,c.stop]})
  case 'find':return {...s,finds:[...new Set([...(s.finds??[]),c.id])]}
  case 'day':return {...s,day:c.date,stops:seed(c.date).stops}
  default:throw Error('Unrecognised event')
 }
}
function inverse(s:Data,c:Change):Change{
 if(c.type==='set'&&s[c.key]!==undefined)return {type:'set',key:c.key,value:s[c.key]}
 return {type:'start',value:s}
}
export function project(f:Frame,e:RecordV2):Frame{
 if(e.version!==2||e.seq!==f.seq+1||!Number.isFinite(e.at)||typeof e.source!=='string')throw Error('Event gap or unsupported version')
 const a=e.op,seq=e.seq
 if(a.type==='undo'||a.type==='redo'){
  const [from,to]=a.type==='undo'?['past','future'] as const:['future','past'] as const
  const c=f[from].at(-1)
  if(!c)throw Error('No matching history')
  return {...f,seq,data:apply(f.data,c),[from]:f[from].slice(0,-1),[to]:[...f[to],inverse(f.data,c)]}
 }
 const c=a as Change
 const boundary=c.type==='start'||c.type==='day'||(c.type==='set'&&c.key==='until')
 return {seq,data:apply(f.data,c),past:boundary?[]:[...f.past.slice(-9),inverse(f.data,c)],future:[]}
}
export function replay(f:Frame,events:RecordV2[]){return events.reduce(project,f)}
export const readModels=(s:Data)=>({day:s.stops,logbook:s.entries,passport:s.cards,cover:s.stickers??[],quests:s.finds??[]})
