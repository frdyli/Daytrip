import {tools,panel} from './shell.ts'
import {el,btn,div,h,mono,p,row,textBox} from './kit.ts'
import {answers,mode,opts} from './daydata.ts'
import {retrieve,ips,recipes,simulate,questions} from '../domain/food.ts'
import {evaluateNutrition} from '../simulation/evaluation.ts'
export function nutritionLab(host:HTMLElement){
 const name=textBox('Test an ingredient or dish','bee hoon'),result=div('stack')
 const trials=div('stack')
 const show=()=>{
  const list=retrieve(name.value)
  result.replaceChildren(...list.slice(0,3).map(({food,near,bm})=>div('bpdetail',h(food.name),p(mode()==='hidden'?food.kind:'BM25 '+bm.toFixed(2)+' · vector similarity '+near.toFixed(2)),p(food.parts.map(v=>v[0]).join(' + ')))))
  if(!list.length)result.append(p('No supported match.'))
  const f=list[0]?.food
  if(f&&f.parts.length>1)result.append(p('Question policy · ask about '+questions(f,'',[],.8).best+'. Selected for the expected reduction in interval width after effort.'))
 }
 host.append(mono('IMPLEMENTED · LOCAL'),h('Nutrition Engine'),p('BM25 and hashed character vectors match dish names. Each recipe maps to components. Monte Carlo samples portion scenarios and returns the middle of the distribution. Corrected components inform local dish and venue estimates.'),name,btn('Inspect match',show),result,
 mono('SIMULATED · TEST FIXTURES'),h('How stable are the estimates?'),p('Aliases have hand-labelled targets. Portions are synthetic. The comparison uses a known recipe and one changed component. These checks cannot establish real-world accuracy.'),
 btn('Run food evaluation',()=>{
  if(mode()==='hidden'){trials.replaceChildren(p('Numbers are hidden. Change Food details to see metrics.'));return}
  const test=evaluateNutrition()
  const logs=ips(answers())
  trials.replaceChildren(h('Retrieval · top match'),p(test.retrieval.map(v=>v.mode+' '+v.hits+'/'+test.count).join(' · ')),...test.policies.map(x=>div('bpdetail',h(x.policy),p('Scaled MAE '+x.normalizedMAE.toFixed(3)+' · coverage '+Math.round(x.coverage*100)+'% · gap '+Math.round(x.calibrationGap*100)+' points · '+x.effort+' questions'))),h('Local question feedback'),p(logs?'Inverse propensity estimate '+logs.value.toFixed(2)+' over '+logs.n+' answered questions. Observed reward is reduced model width less effort. Skips are missing, so the estimate may be biased.':'No answered questions in available logs. No policy result yet.'))
 }),trials)
 show()
}
tools.engines=()=>nutritionLab(panel('Nutrition Engine').body)
