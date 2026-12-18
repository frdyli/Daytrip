import {retrieve,recipes,questions,simulate,span} from '../domain/food.ts'
// Explicit alias targets and synthetic component changes, independent of ranker output.
// This checks code behaviour. These are not lab-measured restaurant labels.
const cases:[string,number,string,number][]=[
 ['ayam rice',0,'chicken',1.45],['鸡饭',0,'soy sauce',.55],['tomato egg',1,'tomato',.6],
 ['tofu noodles',2,'tofu',1.32],['nasi lemak',3,'coconut milk',.5],['tuna toast',4,'cheddar',0],
 ['banana toast',5,'peanut butter',.5],['yogurt bowl',6,'yoghurt',1.4],['nasi goreng',7,'soy sauce',0],
 ['chickpea wrap',8,'pita',1.3],['tau kwa rice',9,'tofu',1.25],['spinach pasta',10,'pasta',1.3],
 ['dal chawal',11,'lentils',1.4],['avo toast',12,'avocado',.55],['banana oats',13,'banana',1.45],['quinoa and beans',14,'black beans',.6]
]
export function evaluateNutrition(){
 const matches=([q,i]:typeof cases[number],mode:'nearest'|'bm25'|'hybrid')=>retrieve(q,[],mode)[0]?.food===recipes[i]
 const retrieval=(['nearest','bm25','hybrid'] as const).map(mode=>({mode,hits:cases.filter(c=>matches(c,mode)).length}))
 const policies=['No question','Fixed first component','Expected reduction'].map((policy,index)=>{
  let err=0,coverage=0,width=0,count=0,effort=0
  for(const [query,i,part,factor] of cases){
   const food=recipes[i]
   const selected=index===0?'':index===1?food.parts[0][0]:questions(food,'',[],.81).best
   const tweak=selected?{part:selected,factor:selected===part?factor:1}:undefined
   const estimate=simulate(food,'',[],tweak)
   const truth=simulate(food,'',[],{part,factor},381,1600)
   if(selected)effort++
   estimate.ranges.forEach((v,j)=>{
    const target=truth.ranges[j];if(!v||!target)return
    const y=(target[0]+target[1])/2
    const scale=[20,5,600][j]
    err+=Math.abs((v[0]+v[1])/2-y)/scale
    count++;if(y>=v[0]&&y<=v[1])coverage++
   })
   width+=span(estimate)
  }
  return {policy,normalizedMAE:err/count,coverage:coverage/count,calibrationGap:Math.abs(coverage/count-.8),meanWidth:width/cases.length,effort}
 })
 return {count:cases.length,retrieval,policies}
}
