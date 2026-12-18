// One draw per camera change. Use the front-view depth pass to look up the
// Cycles lighting where visible, with directional shading on newly exposed faces.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in uint color;
uniform vec2 orbit;
out vec3 xyz;
out vec3 base;
out vec3 projected;
vec3 camera(vec3 p){
  p.z-=1.52;
  return vec3(p.x/16., (.6156615*p.y+.78801075*p.z)/10., (.78801075*p.y-.6156615*p.z)/20.);
}
void main(){
 xyz=position/1800.;
 base=vec3(float(color>>11u)/31.,float((color>>5u)&63u)/63.,float(color&31u)/31.);
 projected=camera(xyz)*.5+.5;
 float c=cos(orbit.x),s=sin(orbit.x);
 vec3 q=vec3(mat2(c,s,-s,c)*xyz.xy,xyz.z);
 float y=q.y, h=q.z-1.52;
 q.y=cos(orbit.y)*y-sin(orbit.y)*h;
 q.z=sin(orbit.y)*y+cos(orbit.y)*h+1.52;
 gl_Position=vec4(camera(q),1.);
}`
const fragment = `#version 300 es
precision highp float;
in vec3 xyz;
in vec3 base;
in vec3 projected;
uniform sampler2D art;
uniform highp sampler2D depth;
uniform bool baking;
out vec4 pixel;
void main(){
 if(baking){ pixel=vec4(1.);return; }
 vec3 n=normalize(cross(dFdx(xyz),dFdy(xyz)));
 vec4 lookup=texture(art,projected.xy);
 float visible=1.-smoothstep(.0018,.005,abs(projected.z-texture(depth,projected.xy).r));
 float key=max(0.,dot(n,normalize(vec3(-.6,-.5,1.))));
 vec3 shade=base*(vec3(.69,.72,.78)+vec3(.54,.46,.32)*key)+.035;
 pixel=vec4(mix(shade,lookup.rgb,lookup.a*visible),1.);
}`
export async function prepare(el,poster){
 const gl=el.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL unavailable')
 const [bytes]=await Promise.all([fetch('assets/town.bin').then(async r=>{
  if(!r.ok)throw Error('No model')
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }),poster.decode()])
 const count=new DataView(bytes).getUint32(0,true)
 const verts=new Uint8Array(bytes,4,count*8), indices=new Uint32Array(bytes,4+verts.length)
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(p,sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 for(const [type,data] of [[gl.ARRAY_BUFFER,verts],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)
 }
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,8,0)
 gl.enableVertexAttribArray(1);gl.vertexAttribIPointer(1,1,gl.UNSIGNED_SHORT,8,6)
 const uniform=name=>gl.getUniformLocation(p,name)
 const orbit=uniform('orbit'),baking=uniform('baking')
 gl.enable(gl.DEPTH_TEST)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,poster)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.uniform1i(uniform('art'),0)
 const width=1920,height=1200
 gl.activeTexture(gl.TEXTURE1)
 const dep=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,dep)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,width,height,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST)
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dep,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth target')
 gl.bindTexture(gl.TEXTURE_2D,null)
 gl.uniform1i(baking,1);gl.viewport(0,0,width,height)
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,dep)
 gl.uniform1i(uniform('depth'),1);gl.uniform1i(baking,0)
 gl.clearColor(0,0,0,0)
 const draw=(angle,pitch)=>{
  gl.viewport(0,0,el.width,el.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(orbit,angle,pitch);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
 }
 draw(0,0)
 if(gl.getError()!==gl.NO_ERROR)throw Error('Frame unavailable')
 return draw
}
