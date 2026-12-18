import {scenes,type Scene} from '../domain/registry.ts'
export type Mode='idle'|'stretch'|'chase'|'nap'
export class World{
 scene:Scene='Pocket'
 power:'ready'|'booting'|'playing'='ready'
 pip:Mode='idle'
 elapsed=0;since=0;time=0;acc=0;from=0;pos=0;prev=0;target=0
 go(i:number,still=false){
  const dest=Math.min(4,Math.max(0,Math.round(i)))
  this.scene=scenes[dest];this.target=dest;this.since=0
  if(still)this.pos=this.prev=dest
 }
 touch(){this.pip='chase';this.since=0}
 boot(still:boolean){this.power=still?'playing':'booting';this.elapsed=0}
 tick(){
  this.time+=1/60;this.elapsed+=1/60;this.since+=1/60
  if(this.power==='booting'&&this.elapsed>.76)this.power='playing'
  this.pip=this.since<1?'chase':this.since>25?'nap':this.since>18?'stretch':'idle'
  this.prev=this.pos;this.pos+=(this.target-this.pos)*.115
  if(Math.abs(this.target-this.pos)<.001)this.pos=this.target
 }
 advance(ms:number){
  this.acc+=Math.min(100,ms)
  while(this.acc>=1000/60){this.tick();this.acc-=1000/60}
  return this.prev+(this.pos-this.prev)*this.acc*60/1000
 }
}
export class Quality{
 tier=2;frames:number[]=[];slow=0;good=0
 add(dt:number){
  if(dt<=0||dt>500)return
  this.frames.push(dt);if(this.frames.length>240)this.frames.shift()
  this.slow=dt>28?this.slow+1:Math.max(0,this.slow-1);this.good=dt<20?this.good+1:0
  if(this.slow>=10){this.tier=Math.max(0,this.tier-1);this.slow=0}
  if(this.good>=180){this.tier=Math.min(2,this.tier+1);this.good=0}
 }
 get p95(){return [...this.frames].sort((a,b)=>a-b)[Math.floor(this.frames.length*.95)]||0}
 get label(){return ['Calm','Balanced','Full'][this.tier]}
}
