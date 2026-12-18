export type Nutrition=[number|null,number|null,number|null]
export type Item={name:string; values:Nutrition; source:string; licence:string; updated:string; barcode?:string; grade?:string; basis?:string}
export type Sample={query:string;dish:string;venue:string;choice:string;answer:number;propensity:number;reward:number}
export type Post={dish:string;place:string;area:string;diet:string;message:string}
export type Movement={title:string;goal:string;kit:string;length:string;score?:number}
export type Ink={tone:number;width:number;points:number[][]}
export type Estimate={title:string;source:string;licence:string;updated:string;parts:string[];ranges:([number,number]|null)[];basis:string;venue:string;confidence:string}
export type Options={
 mode?:'gentle'|'hidden'|'details';items?:Item[];posts?:Post[];picks?:string[];prefs?:string
}
const text=(v:unknown,n=300)=>typeof v==='string'&&v.length<=n
export const validItem=(v:Item)=>!!v&&text(v.name,120)&&!!v.name.trim()&&text(v.source)&&text(v.licence)&&text(v.updated)&&text(v.basis??'')&&(!v.barcode||/^\d{8,14}$/.test(v.barcode))&&(!v.grade||/^[A-D]$/.test(v.grade))&&Array.isArray(v.values)&&v.values.length===3&&v.values.every(x=>x===null||Number.isFinite(x)&&x>=0&&x<=100000)
export const validPost=(p:Post)=>!!p&&[p.dish,p.place,p.area,p.diet,p.message].every(v=>text(v))&&!!p.dish.trim()
export function validOptions(o:Options){
 return !!o&&['hidden','details','gentle'].includes(o.mode??'gentle')&&text(o.prefs??'')&&
 (o.items??[]).length<=3000&&(o.items??[]).every(validItem)&&(o.posts??[]).every(validPost)&&(o.picks??[]).every(s=>text(s))
}
export function validInk(a:Ink[]){
 return Array.isArray(a)&&a.length<=850&&a.every(s=>s&&Number.isInteger(s.tone)&&s.tone>=0&&s.tone<=5&&Number.isFinite(s.width)&&s.width>=.5&&s.width<=25&&Array.isArray(s.points)&&s.points.length<=4000&&s.points.every(p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&x>=0&&x<=1)))&&a.reduce((n,s)=>n+s.points.length,0)<=85000
}
export type Detail={estimate?:Estimate;answer?:Sample;movement?:Movement;ref?:string;remoteId?:string}
export function validDetail(e:Detail){
 const a=e.estimate,m=e.movement,r=e.answer
 return text(e.ref??'')&&text(e.remoteId??'')&&(!a||[a.title,a.venue,a.basis,a.confidence,a.source,a.licence,a.updated].every(s=>text(s,1500))&&a.parts.every(v=>text(v))&&a.ranges.length===3&&a.ranges.every(p=>p===null||p.length===2&&p.every(Number.isFinite)))&&
 (!m||[m.title,m.goal,m.kit,m.length].every(v=>text(v))&&[-1,0,1].includes(m.score??0))&&
 (!r||[r.query,r.dish,r.venue,r.choice].every(v=>text(v))&&[r.answer,r.propensity,r.reward].every(Number.isFinite)&&r.propensity>0&&r.propensity<=1)
}
