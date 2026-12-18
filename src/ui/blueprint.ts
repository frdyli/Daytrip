import {btn,el,div,p,h,mono,row,textBox,drag,slider,report} from './kit.ts'
import {ui,world,db,quality,panel,still} from './shell.ts'
import {decisions} from '../domain/decisions.ts'
import {features,scenes} from '../domain/registry.ts'
import {project,cadence,freshFrame} from '../domain/model.ts'
import {Store} from '../storage/store.ts'
import {capacity,evaluate,train,retrieve} from '../simulation/learn.ts'
const bytes=(n:number)=>{
 let i=0
 while(n>999&&i<5){n/=1000;i++}
 return n.toFixed(2)+' '+['B','KB','MB','GB','TB','PB'][i]
}
const speed=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2})
const layers={
 Client:['Command palette','Handheld','Canvas camera','Projection views'],
 Worker:['OffscreenCanvas','WebGPU','WebGL2','CSS fallback'],
 Storage:['Web Locks','IndexedDB log','Snapshot','Projection','BroadcastChannel'],
 Sync:['API gateway','Rate limiter','Write path','Sharded log','Vector clocks','Queue','Cache','Object store','E2E encryption','Geo replicas'],
 Ops:['Build checks','Browser journeys','SHA-256 assets','Pages','Offline cache']
}
const explain:Record<string,string>={
 'Command palette':'UI · menu() filters the feature registry. The query stays in the menu.',
 'Handheld':'UI · Organizer keys dispatch Plan, Record and Focus commands.',
 'Canvas camera':'World.set() updates the camera. Wrap-around positions keep each item unique.',
 'Projection views':'Domain · readModels() selects stops, entries, cards, cover and quests.',
 'OffscreenCanvas':'Rendering · transferControlToOffscreen() hands a surface to a dedicated worker. The worker receives a clock and light level.',
 'WebGPU':'Worker · requestAdapter() selects a device. A WGSL pass draws bands using a uniform buffer.',
 'WebGL2':'Worker · an independent GLSL pass supplies the fallback where available.',
 'CSS fallback':'Rendering · the base gradients stay visible on reduced motion, loss or a low tier.',
 'Web Locks':'Storage · exclusive() serialises a named writer. IndexedDB transactions also check the generation.',
 'IndexedDB log':'Storage · commit() appends one versioned event and a head in one transaction.',
 'Snapshot':'Storage · load() validates a checkpoint and replays newer events.',
 'Projection':'Domain · project() reduces an event into the next frame and its undo history.',
 'BroadcastChannel':'Storage · changed() multicasts a sequence number to reloading peers.',
 'Build checks':'CI · strict TypeScript, import boundaries, unit and property suites.',
 'Browser journeys':'Playwright · phone and laptop captures, functional and accessibility assertions.',
 'SHA-256 assets':'Build · the manifest binds each local file to its digest and size.',
 'Pages':'Workflow · deploy only the built dist directory of a passing main commit.',
 'Offline cache':'Service worker · verify files on install. Activate once old tabs close.',
 'API gateway':'Authenticate, verify quotas and require idempotency keys.',
 'Rate limiter':'Apply token buckets per device and account, with retry guidance.',
 'Write path':'Accept opaque encrypted envelopes. Commit a deduplication key and an outbox row atomically.',
 'Sharded log':'Partition on a keyed hash of account ID. Use one home region per account.',
 'Vector clocks':'Track causal versions per device. Preserve concurrent journal edits as siblings. Deletions win over stale replicas.',
 'Queue':'Deliver outbox events at least once. Deduplicate by event ID.',
 'Cache':'Cache only opaque cursor metadata, with short expiry.',
 'Object store':'Store encrypted attachments under random object IDs. Garbage collect orphaned uploads.',
 'E2E encryption':'Encrypt before upload. Pair devices by trusted key exchange. Key recovery requires a separate design.',
 'Geo replicas':'Replicate asynchronously to a permitted region. Gate failover with an epoch to avoid split brain.'
}
type Layer=keyof typeof layers
function atlas(host:HTMLElement){
 const controls=row(),stage=div('bpmap'),detail=div('bpdetail'),events=div('boats'),graph=div('modules')
 function inspect(id:string){
  const f=features.find(f=>f.id===id)
  if(!f)return
  detail.replaceChildren(mono('IMPLEMENTED  /  '+f.anchor+'  ·  v'+f.schema),h(f.label),p(f.purpose),p('API · '+f.api.join('  →  ')),p('Data · '+f.owner+'    /    Depends on · '+f.deps.join(', ')),p('Capabilities · '+(f.permissions.join(', ')||'no extra device access')))
 }
 function select(layer:Layer){
  controls.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n.textContent===layer)))
  const tag=layer==='Sync'?'HYPOTHETICAL':'IMPLEMENTED'
  function describe(n:string){detail.replaceChildren(mono(tag+' / '+layer),h(n),p(explain[n]))}
  stage.replaceChildren(...layers[layer].map(n=>btn(n,()=>describe(n),'service',mono(tag),n)))
  const rows=db.history.slice(-5)
  const stamp=layer==='Sync'?'Design exercise only. No requests leave this device.':layer==='Worker'?'Worker · '+ui.worker:layer==='Ops'?'Delivery path · Inspect a node above.':rows.length?'Recent events · Choose a boat to inspect its source.':'No events yet. Try changing your scenery.'
  events.replaceChildren(p(stamp))
  if(['Client','Storage'].includes(layer)){
   const lane=div('lane')
   for(const r of rows){
    const link=btn('Event '+r.seq,()=>{const f=features.find(f=>f.id===r.source);if(f)inspect(r.source);else describe(layer==='Storage'?'IndexedDB log':'Projection views')},'boat',el('i'),mono('#'+r.seq+' '+r.type))
    lane.append(link)
   }
   events.append(lane)
  }
  graph.replaceChildren()
  if(layer==='Client'){
   for(const scene of scenes)graph.append(div('branch',mono(scene),...features.filter(f=>f.anchor===scene).map(f=>btn(f.label,()=>inspect(f.id),'modnode'))))
   inspect(rows.at(-1)?.source&&features.some(f=>f.id===rows.at(-1)?.source)?rows.at(-1)!.source:'quick')
  }else describe(layers[layer][0])
 }
 for(const l of Object.keys(layers) as Layer[])controls.append(btn(l,()=>select(l)))
 host.append(controls,stage,events,detail,graph);select('Client')
}
function capacityPanel(host:HTMLElement){
 let day=12,size=600,years=5,users=10000000
 const display=div('stack')
 function draw(){
  const c=capacity(day,size,years,users)
  const n=Math.max(1,Math.ceil(c.peak/2000)),bandwidth=c.peak*size/1e6
  display.replaceChildren(mono('IMPLEMENTED  /  ONE DEVICE'),h(bytes(c.device)+' raw · '+speed(c.rows)+' events'),
   p('One checkpoint every '+cadence+' events plus the initial snapshot. Only the latest checkpoint is retained.'),mono('HYPOTHETICAL  /  '+speed(users)+' PEOPLE'),
   div('metrics',...[[speed(c.qps),'mean writes/s'],[speed(c.peak),'10× peak/s'],[bytes(c.cloud),'3 copies'],[bytes(c.daily),'ingress/day']].map(([n,l])=>div('',h(n),p(l)))),
   p('Assume 2,000 writes/s per shard and 100 MB/s per gateway. Plan for at least '+n+' shards and '+Math.ceil(bandwidth/100)+' gateways.'),
   h('First limit · '+(bandwidth/100>c.peak/2000?'Ingress bandwidth':'Write throughput')),p('Raw estimates exclude indexes, attachments, snapshots, read traffic and protocol overhead. The limits are illustrative.'))
 }
 function control(label:string,min:number,max:number,start:number,step:number,apply:(v:number)=>void){
  const out=el('b','',speed(start))
  return div('setting',slider(label,min,max,start,v=>{out.textContent=speed(v);apply(v);draw()},step),out)
 }
 host.append(h('What if 10 million people used Daytrip?'),control('Events / day',1,200,day,1,v=>day=v),control('Bytes / event',100,100000,size,100,v=>size=v),control('Years',1,20,years,1,v=>years=v),control('Users',1000,10000000,users,1000,v=>users=v),display)
 draw()
}
async function fault(kind:string){
 if(kind==='Worker crash'){ui.crash();await new Promise(r=>setTimeout(r,500));return 'Worker trace · '+ui.trace.slice(-3).join(' → ')+'. CSS stays visible. Reopen Quiet space to retry.'}
 if(kind==='Slow device'){const start=quality.label;for(let i=0;i<35;i++)quality.add(48);return start+' → '+quality.label+' with 35 injected 48 ms frames. A run of fast frames restores detail.'}
 if(kind==='Corrupt event'){
  try{project(freshFrame('test'),{version:2,seq:99,source:'lab',at:0,op:{type:'find',id:'x'}})}
  catch{return 'Replay rejected a sequence gap. The last valid projection was kept.'}
  throw Error('Gap accepted')
 }
 const name=crypto.randomUUID(),a=new Store(name),b=new Store(name)
 try{
  await a.enable()
  if(kind==='Quota exceeded'){
   a.quotaFault=true
   try{await a.commit({type:'find',id:'test'},'lab');throw Error('Expected an abort')}
   catch(e){if(!(e instanceof DOMException&&e.name==='QuotaExceededError'))throw e}
   a.quotaFault=false;await b.init()
   if(b.frame.seq!==1)throw Error('Rollback failed')
   await a.commit({type:'find',id:'retry'},'lab')
   return 'QuotaExceededError injected before commit. Rollback verified at #1 in a second connection. Retry committed at #2.'
  }
  await b.init()
  const pair=await Promise.allSettled([a.commit({type:'set',key:'hat',value:1},'lab',1),b.commit({type:'set',key:'hat',value:2},'lab',1)])
  return pair.filter(r=>r.status==='fulfilled').length+' of 2 writers committed. Stale edit rejected. Reopen the tool to use the winning revision.'
 }finally{a.close();b.close();indexedDB.deleteDatabase(a.name)}
}
function chaos(host:HTMLElement){
 const result=div('bpdetail','Choose a fault.');result.setAttribute('role','status')
 host.append(h('Break something safely'),p('The quota exception is injected into a real transaction. Storage drills use an isolated database. The worker and quality controls affect this tab.'),
 row(...['Quota exceeded','Worker crash','Tab race','Corrupt event','Slow device'].map(k=>btn(k,async()=>{
  result.textContent='Running '+k+'…'
  try{result.textContent=await fault(k)}catch{result.textContent='Drill unavailable in this browser. No personal data was used.'}
 }))),result)
}
function consolePanel(host:HTMLElement){
 const info=div('bpdetail'),bars=div('bars'),scrub=div('paper'),events=div('row')
 const max=db.frame.seq
 let latest=0
 async function inspect(i:number){
  latest=i
  const r=await db.inspect(i)
  if(latest===i)scrub.replaceChildren(mono('READ ONLY  /  #'+r.seq),p(r.stops+' stops  ·  '+r.notes+' entries  ·  '+r.cards+' postcards'))
 }
 const heap=(performance as Performance&{memory?:{usedJSHeapSize:number}}).memory
 function refresh(){
  const bins=[0,0,0,0,0],labels=['≤17','≤22','≤33','≤50','>50']
  for(const dt of quality.frames)bins[dt<=17?0:dt<=22?1:dt<=33?2:dt<=50?3:4]++
  bars.replaceChildren(...bins.map((n,i)=>{const x=div('bar',mono(labels[i]+' ms'),p(String(n)));x.style.setProperty('--fill',n/Math.max(...bins,1)*100+'%');return x}))
  info.replaceChildren(h(quality.label+' · p95 '+quality.p95.toFixed(1)+' ms'),p('Heap · '+(heap?bytes(heap.usedJSHeapSize)+' estimated':'unavailable')),p('Canvas · '+world.scene+'  /  '+world.mode+'  /  '+Math.round(world.now.z*100)+'%'),p('Worker · '+(ui.trace.join(' → ')||'Idle until Quiet space')))
 }
 refresh();const handle=setInterval(()=>{if(host.isConnected)refresh();else clearInterval(handle)},800)
 host.append(mono('LAST 240 FRAMES  /  DEVICE ONLY'),bars,info,h('Replay a revision'))
 if(max){
  host.append(slider('Revision',1,max,max,v=>inspect(v).catch(report)),scrub)
  void inspect(max).catch(report)
 }else host.append(p('The first change will appear here.'))
 host.append(events)
 for(const r of [...db.history].reverse().slice(0,24))events.append(btn('#'+r.seq+' '+r.source+' · '+r.type,()=>inspect(r.seq)))
}
function sequence(host:HTMLElement){
 const stages=db.trace.slice()
 if(!stages.length){host.append(p('Change a setting or write a note, then come back to replay the last command. Event payloads stay hidden.'));return}
 const steps=div('timeline',...stages.map((s,i)=>div('phase',mono('0'+(i+1)),h(s))))
 let index=0,clock=0
 const show=()=>Array.from(steps.children).forEach((n,i)=>n.classList.toggle('active',i===index))
 const pause=()=>clearInterval(clock),step=()=>{index=(index+1)%stages.length;show()}
 host.append(mono('REPLAY  /  LAST SUCCESSFUL COMMAND'),steps,row(btn('Play',()=>{pause();clock=window.setInterval(()=>{if(!host.isConnected||index===stages.length-1){pause();if(index===stages.length-1)index=-1}else step()},950);if(index===stages.length-1||index<0){index=0;show()}}),btn('Pause',pause),btn('Step',()=>{pause();step()})))
 show()
}
function records(host:HTMLElement){
 host.append(div('pinboard',...decisions.map(([title,context,options,choice,fail],i)=>btn(title,()=>{
  const {body}=panel('ADR '+(i+1),'os')
  body.append(h(title),mono('CONTEXT'),p(context),mono('OPTIONS'),p(options),mono('DECISION'),p(choice),mono('COST & FAILURE'),p(fail))
 },'record',mono('ADR '+(i+1)),h(title),p(context)))))
}
function learning(host:HTMLElement){
 const query=textBox('Ask about the code','How does backup encryption work?'),answer=div('stack'),test=div('stack'),grid=div('maze'),run=div('bpdetail')
 const search=()=>{
  const hits=retrieve(query.value)
  answer.replaceChildren(...hits.map(({id,name,passage,score,risk})=>div('bpdetail',mono(id+'  /  BM25 '+score.toFixed(2)),h(name),p(passage),p(risk))))
  if(!hits.length)answer.append(p('No supporting passage found. Try “offline” or “snapshot”.'))
 }
 query.onkeydown=e=>{if(e.key==='Enter')search()}
 function learn(n:number){
  const result=train(n)
  grid.replaceChildren(...result.policy.map((a,i)=>{
   const order=result.route.indexOf(i)
   const k=el('span',result.walls.includes(i)?'wall':order>=0?'path':'',i===0?'S':i===24?'★':result.walls.includes(i)?'':['→','↓','←','↑'][a])
   k.style.animationDelay=order*.09+'s';return k
  }))
  run.replaceChildren(mono(n+' EPISODES  /  SEED 781'),h(result.solved?'Arrived in '+(result.route.length-1)+' moves':'Still looking for a route'),p('Random baseline reached the goal in '+result.base+' of 100 trials within 36 moves. The shaded path is one greedy rollout after training.'))
 }
 host.append(h('Food and movement'),p('The Nutrition Engine runs local dish retrieval and scenario tests. Movement suggestions use a separate feedback policy.'),btn('Inspect nutrition',()=>nutritionLab(panel('Nutrition Engine').body)),h('Teach an agent a route'),p('A tiny Q-learning agent starts from scratch on a synthetic map. It gets a reward for reaching the star and a small cost for each move. Your entries never enter training.'),row(btn('Reset policy',()=>learn(0)),btn('Train 360 episodes',()=>learn(360))),div('demoai',grid,run),
 h('Look inside the code'),p('Local BM25 retrieval over the feature list and decision cards. Results are source excerpts. No language model, telemetry or personal notes.'),query,row(btn('Find evidence',search),btn('Run evaluations',()=>{
  const rows=evaluate()
  test.replaceChildren(h(rows.filter(r=>r.pass).length+' / '+rows.length+' retrieval checks passed'),...rows.map(r=>p((r.pass?'✓ ':'× ')+r.query+' → '+(r.found??'abstained')+'  /  expected '+(r.expected??'abstention'))))
 })),test,answer)
 learn(0);search()
}
import {nutritionLab} from './engine-ui.ts'
const panels:Record<string,(n:HTMLElement)=>void>={Atlas:atlas,'Nutrition Engine':nutritionLab,Sequence:sequence,Console:consolePanel,Scale:capacityPanel,Chaos:chaos,Decisions:records,'Learning lab':learning}
export function blueprint(name='Atlas'){
 const {body,d,cap}=panel('Daytrip Blueprint','os blueprint')
 const nav=div('launchers'),slot=div('slot')
 let x=0,y=0
 drag(cap,(dx,dy)=>{
  const a=(innerWidth-d.offsetWidth)/2,b=(innerHeight-d.offsetHeight)/2
  x=Math.max(-a,Math.min(x+dx,a));y=Math.max(-b,Math.min(y+dy,b));d.style.translate=x+'px '+y+'px'
 })
 function view(k:string){
  const canvas=div('lab')
  slot.replaceChildren(canvas)
  nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===k)))
  panels[k](canvas);body.scrollTop=0
 }
 for(const k of Object.keys(panels))nav.append(btn(k,()=>view(k)))
 body.append(nav,slot);view(name)
}
