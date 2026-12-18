let ctx:AudioContext|undefined,bed:AudioBufferSourceNode|undefined
export const sound={on:false,radio:false}
export function tone(hz=530,len=.12,delay=0){
 if(!sound.on||!window.AudioContext)return
 const a=ctx??=new AudioContext(),osc=a.createOscillator(),gain=a.createGain(),now=a.currentTime+delay
 void a.resume();osc.frequency.value=hz;gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.0001,now+len)
 osc.connect(gain).connect(a.destination);osc.start(now);osc.stop(now+len)
}
export function waves(play:boolean){
 bed?.stop();bed=undefined;sound.radio=false
 if(!play||!window.AudioContext)return
 sound.on=true
 const a=ctx??=new AudioContext(),size=a.sampleRate*12,b=a.createBuffer(1,size,a.sampleRate),out=b.getChannelData(0)
 let prev=0
 for(let i=0;i<size;i++)out[i]=(prev=prev*.965+(Math.random()-.5)*.05)*(.35+.32*Math.sin(4*Math.PI*i/size))*Math.min(1,i/300,(size-i)/300)
 bed=a.createBufferSource();bed.buffer=b;bed.loop=true;bed.connect(a.destination);bed.start();void a.resume();sound.radio=true
}
