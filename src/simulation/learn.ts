import {decisions} from '../domain/decisions.ts'
import {features} from '../domain/registry.ts'
const corpus=[
 ...decisions.map(([name,why,options,choice,risk],i)=>({id:'ADR '+(i+1),name,passage:choice,risk,terms:[name,why,options,choice,risk].join(' ')})),
 ...features.map(f=>({id:'Tool · '+f.id,name:f.label,passage:f.purpose,risk:'In '+f.anchor,terms:[f.id,f.label,f.anchor,f.purpose,f.owner].join(' ')}))
]
const split=(s:string)=>(s.toLowerCase().match(/[a-z0-9]+/g)??[]).filter(t=>t.length>2&&!['and','are','the','how','why','what','with','does','can','you','for','from'].includes(t))
const terms=corpus.map(d=>split(d.name+' '+d.terms))
const avg=terms.reduce((s,d)=>s+d.length,0)/terms.length
export function retrieve(q:string){
 const words=[...new Set(split(q))].slice(0,24)
 const weights=words.map(w=>Math.log((terms.length+1)/(.5+terms.filter(t=>t.includes(w)).length)))
 return corpus.map((d,i)=>{
  let score=0
  words.forEach((w,j)=>{
   const freq=terms[i].filter(v=>v===w).length
   score+=weights[j]*freq*2.2/(freq+1.2*(.25+.75*terms[i].length/avg))
  })
  return {...d,score}
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
}
const walls=[2,7,10,12,17,19]
export function train(episodes=360,seed=781){
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 const Q=Array.from({length:25},()=>[0,0,0,0])
 function step(s:number,a:number){
  const dest=s+[1,5,-1,-5][a]
  return dest<0||dest>24||walls.includes(dest)||(a===0&&s%5===4)||(a===2&&s%5===0)?s:dest
 }
 function policy(s:number){return Q[s].indexOf(Math.max(...Q[s]))}
 function trial(random:boolean){
  let s=0
  const route=[s]
  for(let i=0;i<36&&s!==24;i++){s=step(s,random?Math.floor(rng()*4):policy(s));route.push(s)}
  return route
 }
 const base=Array.from({length:100},()=>trial(true)).filter(r=>r.at(-1)===24).length
 const curve:number[]=[]
 for(let i=0;i<episodes;i++){
  let s=0
  for(let j=0;j<60&&s!==24;j++){
   const a=rng()<Math.max(.08,.7-i/episodes)?Math.floor(rng()*4):policy(s)
   const t=step(s,a),reward=t===24?10:t===s?-.55:-.1
   Q[s][a]+=.35*(reward+.91*Math.max(...Q[t])-Q[s][a]);s=t
  }
  if(i%10===0)curve.push(trial(false).length-1)
 }
 const route=trial(false)
 return {base,route,walls,curve,solved:route.at(-1)===24,policy:Q.map((_,i)=>policy(i))}
}
export const cases=[['backup encryption','ADR 6'],['concurrent tabs','ADR 4'],['legacy migration','ADR 5'],['WebGPU renderer','ADR 7'],['mood channel','Tool · tv'],['browse postcards','Tool · passport'],['snapshot cadence','ADR 3'],['purple elephant',undefined]]
export function evaluate(){
 return cases.map(([query,expected])=>{const found=retrieve(query!)[0]?.id;return {query,expected,found,pass:expected===found}})
}
export function capacity(day:number,bytes:number,years:number,users:number){
 const rows=day*365*years,device=rows*bytes,qps=day*users/86400
 return {rows,device,qps,cloud:device*users*3,daily:day*bytes*users,peak:qps*10}
}
