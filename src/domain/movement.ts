export const activities=[
 {id:'pause',title:'Rest and listen',goal:'Unwind',kit:'None',minutes:5,steps:['Settle somewhere comfortable.','Choose quiet or a sound you like.','Stay as long as you want.']},
 {id:'outside',title:'A change of scene',goal:'Outside',kit:'None',minutes:5,steps:['Choose a familiar spot.','Step out or find a seat with a view. Notice something new.','Return whenever you want.']},
 {id:'chair',title:'Seated mobility',goal:'Mobility',kit:'Chair',minutes:10,steps:['Choose a stable chair.','Explore a comfortable range of shoulder movement.','Pause or finish when you like.']},
 {id:'music',title:'A song break',goal:'Unwind',kit:'None',minutes:5,steps:['Pick a favourite song.','Sway or simply listen.','Notice how that felt.']},
 {id:'walk',title:'A park wander',goal:'Outside',kit:'None',minutes:15,steps:['Pick a place to explore.','Follow an easy path at your own pace.','Stop to sit or enjoy the view.']},
 {id:'stretch',title:'Gentle stretch',goal:'Mobility',kit:'None',minutes:5,steps:['Find a comfortable starting position.','Try an easy reach if you want to.','Settle back into stillness.']},
 {id:'mat',title:'A quiet mat break',goal:'Unwind',kit:'Mat',minutes:10,steps:['Make space on your mat.','Rest in a comfortable position.','Notice the points where you feel supported.']}
]
export type Vote={title:string;score?:number}
export function chooseMove(goal:string,kit:string,limit:number,votes:Vote[],random=Math.random){
 const valid=activities.filter(a=>a.goal===goal&&(a.kit==='None'||a.kit===kit)&&a.minutes<=limit)
 const score=(v:typeof activities[number])=>{
  const x=votes.filter(o=>o.title===v.title&&o.score)
  return (1+x.filter(o=>o.score===1).length)/(2+x.length)
 }
 const base=valid[0]??activities[0],best=[...valid].sort((a,b)=>score(b)-score(a))[0]??base
 return {base,choice:valid.length&&random()<.12?valid[Math.floor(random()*valid.length)]:best,valid}
}
