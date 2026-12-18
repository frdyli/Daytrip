// Optional GPU surface rendered in a worker. No application state crosses this boundary.
type Device={
 createShaderModule(o:object):unknown
 createRenderPipelineAsync(o:object):Promise<{getBindGroupLayout(n:number):unknown}>
 createBuffer(o:object):unknown
 createBindGroup(o:object):unknown
 createCommandEncoder():{beginRenderPass(o:object):{setPipeline(p:unknown):void;setBindGroup(i:number,g:unknown):void;draw(n:number):void;end():void};finish():unknown}
 queue:{writeBuffer(b:unknown,n:number,a:Float32Array):void;submit(a:unknown[]):void}
 lost:Promise<unknown>
}
type GPU={requestAdapter():Promise<{requestDevice():Promise<Device>}|null>;getPreferredCanvasFormat():string}
type GPUCanvas={configure(d:object):void;getCurrentTexture():{createView():unknown}}
type Job={surface?:OffscreenCanvas;seconds:number;light:number;fail?:boolean}
const send=(s:string)=>postMessage(s)
const shader=`
@group(0) @binding(0) var<uniform> clock: vec4f;
@vertex fn vert(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
 let xy=vec2f(f32((i << 1u)&2u),f32(i&2u));
 return vec4f(xy*2.-1.,0.,1.);
}
@fragment fn frag(@builtin(position) px:vec4f)->@location(0) vec4f {
 let uv=px.xy/clock.zw;let t=clock.x*0.24;
 let f=sin(uv.x*5.+t)*0.18+cos(uv.x*12.-t)*0.045;
 let d=uv.y-0.51-f;
 let glow=exp(-abs(d)*(6.-clock.y*6.))*(0.72+0.15*cos(uv.x*123.+t)+0.10*sin(uv.x*312.-t));
 let c=mix(vec3f(0.41,0.62,0.72),vec3f(0.65,0.45,0.56),0.5+0.5*sin(uv.x*6.+t));
 return vec4f(c*glow,glow);
}`
async function webgpu(canvas:OffscreenCanvas,gpu:GPU){
 const adapter=await gpu.requestAdapter()
 if(!adapter)throw Error('No GPU adapter')
 const device=await adapter.requestDevice(),format=gpu.getPreferredCanvasFormat()
 const module=device.createShaderModule({code:shader})
 const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vert'},fragment:{module,entryPoint:'frag',targets:[{format}]}})
 const buf=device.createBuffer({size:16,usage:72})
 const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}}]})
 const ctx=(canvas.getContext as unknown as (s:string)=>GPUCanvas)('webgpu')
 ctx.configure({device,format,alphaMode:'premultiplied',colorSpace:'srgb'})
 device.lost.then(()=>send('lost'))
 send('WebGPU')
 return (args:Float32Array)=>{
  device.queue.writeBuffer(buf,0,args)
  const enc=device.createCommandEncoder()
  const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),clearValue:[0,0,0,0],loadOp:'clear',storeOp:'store'}]})
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.draw(3);pass.end();device.queue.submit([enc.finish()])
 }
}
function webgl(canvas:OffscreenCanvas){
 const gl=canvas.getContext('webgl2',{antialias:false,depth:false})
 if(!gl)throw Error('No GL')
 const program=gl.createProgram()!
 for(const [kind,src] of [[gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`],
 [gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float; uniform vec4 u; out vec4 color;
 void main(){
  vec2 uv=gl_FragCoord.xy/u.zw;
  float x=uv.x,t=u.x*.24,d=.49-uv.y-.18*sin(x*5.+t)-.045*cos(x*12.-t);
  float glow=exp(-abs(d)*(6.-u.y*6.))*(.72+.15*cos(x*123.+t)+.1*sin(x*312.-t));
  vec3 c=mix(vec3(.41,.62,.72),vec3(.65,.45,.56),.5+.5*sin(x*6.+t));
  color=vec4(c*glow,glow);
 }`]] as const){
  const sh=gl.createShader(kind)!;gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('Shader compile failed')
  gl.attachShader(program,sh)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link failed')
 gl.useProgram(program);const u=gl.getUniformLocation(program,'u')
 canvas.addEventListener('webglcontextlost',()=>send('lost'))
 send('WebGL2');return (args:Float32Array)=>{gl.uniform4fv(u,args);gl.drawArrays(gl.TRIANGLES,0,3)}
}
let draw:((a:Float32Array)=>void)|undefined,w=0,h=0
self.onmessage=async({data:m}:MessageEvent<Job>)=>{
 if(m.fail){setTimeout(()=>{throw Error('Simulated worker outage')});return}
 try{
  if(m.surface){
   const s=m.surface;w=s.width;h=s.height
   const gpu=(navigator as unknown as {gpu?:GPU}).gpu
   if(gpu)try{draw=await webgpu(s,gpu)}catch{send('Adapter unavailable')}
   draw??=webgl(s)
  }
  if(draw){draw(new Float32Array([m.seconds,m.light,w,h]));send('painted')}
 }catch{send('lost')}
}
export {}
