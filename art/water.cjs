// Wrap periodic noise along the tile edges.
const sharp=require('sharp'),s=1024,buf=Buffer.alloc(s*s*4)
let seed=6,rand=()=>((seed=seed*16807%2147483647)/2147483647),grids=[4,10,28,65].map(n=>[n,Array.from({length:n*n},rand)])
function noise(x,y,i){
 const [n,g]=grids[i];x*=n;y*=n;const a=Math.floor(x),b=Math.floor(y),e=(a,b)=>g[(b+n)%n*n+(a+n)%n],mix=(a,b,x)=>a+(b-a)*x*x*(3-2*x)
 return mix(mix(e(a,b),e(a+1,b),x-a),mix(e(a,b+1),e(a+1,b+1),x-a),y-b)
}
for(let y=0;y<s;y++)for(let x=0;x<s;x++){
 let p=(x+y*s)*4,u=x/s,v=y/s,f=noise(u,v*2,0),g=noise(u,v*3,1),h=noise(u,v*4,2),w=noise(u,v*5,3),l=.7*f+.4*g+.29*h+.17*w+.024*rand()+.108-.88
 let a=l>0?255:10;buf[p]=a;buf[p+1]=a===10?97:a;buf[p+2]=a===10?156:a;buf[p+3]=Math.min(255,Math.abs(l)*81)
}
let shapes=''
for(let i=0;i<370;i++){
 let x=rand()*s,y=rand()*s,r=4+rand()**2*37
 shapes+='<path d="M'+x+' '+y+' q'+r/2+' '+(rand()*6-3)+' '+r+' 0" fill="none" stroke="white" stroke-linecap="round" opacity="'+(.09+rand()*.37)+'" stroke-width="'+(1+rand()*2.4)+'"/>'
}
sharp(buf,{raw:{width:s,height:s,channels:4}}).composite([{input:Buffer.from('<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">'+shapes+'</svg>')}]).webp({quality:72,alphaQuality:38}).toFile('assets/water.webp')
