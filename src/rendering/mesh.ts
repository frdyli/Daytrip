/** One WebGL2 draw per pose, using indexed, quantized geometry from Blender. */
export type Pose={yaw:number;pitch:number;fold:number;key:number;bow:boolean;finish:number}
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 tags;
uniform vec4 pose;
uniform vec3 options;
uniform float model;
out vec3 n;
out vec3 local;
flat out int material;
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
 int joint=int(tags.y);material=int(tags.x);
 vec3 p=point/4000.;local=p;n=normal;
 float v=pose.z;
 if(joint==1){
  if(model==1.){
   p.yz=rot(v)*(p.yz-vec2(0.,.43))+vec2(0.,.43);
   n.yz=rot(v)*n.yz;
  }else{
   p.xz=rot(v)*(p.xz-vec2(-1.72,.48))+vec2(-1.72,.48);
   n.xz=rot(v)*n.xz;
  }
 }
 if(joint==2&&options.y<.5)p=vec3(0.);
 if(joint>=10&&joint==int(options.x))p.z-=.069;
 if(model==1.)p.y+=1.412*(1.-cos(v))*.5;
 if(model==2.)p.x+=1.706*(1.-cos(v))*.5;
 p.xz=rot(-pose.x)*p.xz;n.xz=rot(-pose.x)*n.xz;
 p.yz=rot(pose.y)*p.yz;n.yz=rot(pose.y)*n.yz;
 gl_Position=vec4(p.xy*pose.w,-p.z*.115,1.);
}`
const frag=`#version 300 es
precision highp float;
in vec3 n;
in vec3 local;
flat in int material;
uniform vec4 paint[32];
uniform vec2 surface[32];
uniform vec3 options;
uniform sampler2D lcd;
uniform float model;
out vec4 pixel;
void main(){
 vec3 N=normalize(n+vec3(0.,0.,.0001));
 if(N.z<0.)N=-N;
 vec3 base=paint[material].rgb;
 float metal=paint[material].a;
 int mode=int(surface[material].y);
 if(mode==1){
  vec2 checks=step(vec2(0.),sin(local.xy*14.));
  base=mix(vec3(.96,.96,.94),vec3(.49,.59,.77),dot(checks,vec2(.5)));
 }
 if(mode==2){
  float t=atan(local.y,local.x)*6.+N.x*4.;
  base=.84+.114*cos(t+vec3(.1,2.,4.));
 }
 if(mode==3&&abs(N.z)>.01){
  vec2 uv=model==1.?vec2(local.x/1.838+.5,.5-(local.y-1.494)/1.98):vec2(local.x/3.26+.5,.5-(local.y-.094)/2.52);
  base=texture(lcd,clamp(uv,0.,1.)).rgb;
 }
 if(model==3.&&mode==4){
  if(options.z==1.)base=base.bgr;
  if(options.z==2.)base=vec3(dot(base,vec3(.38,.44,.18)));
 }
 float gloss=1.-surface[material].x;
 vec3 L=normalize(vec3(-.45,.72,.63));
 float d=max(dot(N,L),0.);
 vec3 R=reflect(vec3(0.,0.,-1.),N);
 float rim=pow(max(0.,1.-N.z),3.);
 float shine=pow(max(dot(R,L),0.),7.+gloss*56.);
 float strip=pow(max(0.,1.-abs(R.x-.62)*1.9),8.)*smoothstep(-.7,.2,R.y);
 float reflected=.72+.17*R.y+.23*smoothstep(.05,.16,R.y)-.31*smoothstep(-.26,-.03,R.y)*(1.-smoothstep(.01,.1,R.y));
 vec3 color=base*mix(.77+.24*d+.037*N.y,reflected,metal)+
 vec3(1.,.97,.95)*(shine*.51+strip*.56)*gloss+vec3(.88,.91,1.)*rim*.2;
 pixel=vec4(color,1.);
}`
type Header={name:string;materials:number[][];span:number;count:number}
async function readMesh(name:string){
 if(!/^[a-z]{3,16}$/.test(name))throw Error('Unknown object')
 const response=await fetch(new URL('../shapes/'+name+'.mesh',import.meta.url),{credentials:'omit'})
 if(!response.ok||!response.body)throw Error('Mesh missing')
 const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const offset=new DataView(bytes).getUint32(0,true)+4
 const h:Header=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,offset-4)))
 if(h.name!==name||h.materials.length>32||h.count>=65536||!h.span)throw Error('Unexpected mesh data')
 return {header:h,vertices:new Uint8Array(bytes,offset,h.count*12),indices:new Uint16Array(bytes,offset+h.count*12)}
}
export async function renderer(canvas:HTMLCanvasElement,name:string){
 const {header,vertices,indices}=await readMesh(name)
 if(!canvas.isConnected)return
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,preserveDrawingBuffer:true})
 if(!gl)return
 const program=gl.createProgram()!
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]] as const){
  const s=gl.createShader(type)!
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)??'Shader unavailable')
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)??'Shader link failed')
 gl.useProgram(program)
 const verts=gl.createBuffer(),idx=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,verts);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0)
 gl.vertexAttribPointer(1,3,gl.BYTE,true,12,6)
 gl.vertexAttribPointer(2,2,gl.UNSIGNED_BYTE,false,12,9)
 for(const a of [0,1,2])gl.enableVertexAttribArray(a)
 const loc=(s:string)=>gl.getUniformLocation(program,s)
 gl.uniform4fv(loc('paint[0]'),new Float32Array(header.materials.flatMap(m=>m.slice(0,4).map(i=>i/255))))
 gl.uniform2fv(loc('surface[0]'),new Float32Array(header.materials.flatMap(m=>[m[4]/255,m[5]])))
 gl.uniform1f(loc('model'),name==='phone'?1:name==='journal'?2:name==='organizer'?3:0)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const a=loc('pose'),b=loc('options')
 const display=document.createElement('canvas')
 display.width=512;display.height=name==='phone'?552:396
 const ctx=display.getContext('2d')!
 let last=''
 function paint(text:string){
  if(last===text)return
  last=text
  const phone=name==='phone'
  ctx.fillStyle=phone?'#d9e5ed':'#e7e6de';ctx.fillRect(0,0,512,552)
  ctx.fillStyle='#384154';ctx.textAlign='center'
  ctx.font='bold 33px monospace';ctx.fillText(phone?'D A Y T R I P':'MY DAY',256,79)
  ctx.font=phone?'bold 54px sans-serif':'102px monospace';ctx.fillText(text,256,phone?268:235,444)
  ctx.font='bold 34px monospace';ctx.fillText(phone?'●   VOICE   ●':'OPEN',256,phone?449:330)
  if(phone){ctx.font='48px serif';ctx.fillText('✧      ✦      ✧',256,170);ctx.fillRect(52,365,408,2)}
  gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,display)
 }
 return {
  draw(p:Pose,text:string){
   paint(text||'Daytrip')
   const size=Math.min(1200,Math.max(128,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio))))
   if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
   gl.viewport(0,0,size,size);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const fold=(1-Math.cos(p.fold))*.5
   const span=name==='phone'?6.574-1.64*fold:name==='journal'?6.46+1.72*fold:header.span
   gl.uniform4f(a,p.yaw,p.pitch,p.fold,2/span)
   gl.uniform3f(b,p.key,p.bow?1:0,p.finish)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   canvas.dataset.pose=[p.yaw,p.pitch,p.fold].map(k=>k.toFixed(2)).join(',')
   return span
  },
  dispose(){
   gl.deleteTexture(tex);gl.deleteBuffer(idx);gl.deleteBuffer(verts);gl.deleteProgram(program)
   gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
}
