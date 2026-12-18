import {scenes,type Scene} from '../domain/registry.ts'
export type View={x:number;y:number;z:number}
export const period=2.22
export const wrap=(n:number)=>n-period*Math.round(n/period)
export const zoomLevel=(n:number)=>Math.max(.475,Math.min(2.4,n))
/** Coordinates are measured in viewport widths and heights around an optical centre.
 * Each object has one DOM identity, even when crossing the seamless wrap. */
export class World{
 scene:Scene='Today'
 mode:'idle'|'gliding'|'dragging'|'inspecting'='idle'
 time=0;acc=0;quiet=false
 now:View={x:0,y:0,z:1}
 previous={...this.now}
 target={...this.now}
 set(x:number,y:number,z:number,still=false,free=false){
  this.target={x:this.now.x+wrap(x-this.now.x),y:this.now.y+wrap(y-this.now.y),z:free?z:zoomLevel(z)}
  if(still)this.previous=this.now={...this.target}
  this.mode=free?'inspecting':still?'idle':'gliding'
 }
 home(still=false){this.scene=scenes[0];this.set(0,0,1,still)}
 zoom(z:number,dx:number,dy:number,still:boolean){
  const a=this.target,b=zoomLevel(z)
  this.set(a.x+dx*(1/a.z-1/b),a.y+dy*(1/a.z-1/b),b,still)
 }
 drag(dx:number,dy:number){
  this.set(this.now.x-dx/this.now.z,this.now.y-dy/this.now.z,this.now.z,true);this.mode='dragging'
 }
 tick(){
  this.time+=1/60
  this.previous=this.now
  if(this.mode==='dragging'||this.mode==='idle')return
  const ease=(p:number,t:number)=>Math.abs(t-p)<.00008?t:p+(t-p)*.16
  const a=this.now,b=this.target
  this.now={x:ease(a.x,b.x),y:ease(a.y,b.y),z:ease(a.z,b.z)}
  if(this.mode==='gliding'&&this.now.x===b.x&&this.now.y===b.y&&this.now.z===b.z)this.mode='idle'
 }
 advance(ms:number){
  this.acc+=Math.max(0,Math.min(100,ms))
  while(this.acc>=1000/60){this.tick();this.acc-=1000/60}
  const t=this.acc*60/1000,a=this.previous,b=this.now
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}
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
