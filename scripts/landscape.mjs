import {writeFileSync} from 'node:fs'
let seed=2026
const r=n=>(seed=seed*16807%2147483647)/2147483647*n, i=n=>Math.floor(r(n)), repeat=(n,fn)=>Array.from({length:n},(_,a)=>fn(a)).join('')
const svg=(name,content,v='0 0 1600 1000')=>writeFileSync('dist/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="'+v+'" width="'+v.split(' ')[2]+'" height="'+v.split(' ')[3]+'">'+content+'</svg>')
const grad=(id,colors,angle=0)=>'<linearGradient id="'+id+'" x2="'+angle+'" y2="1">'+colors.map((c,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>'
const use=(id,x,y,s,a=0)=>'<use xlink:href="#'+id+'" transform="translate('+Math.round(x)+' '+Math.round(y)+') rotate('+Math.round(a)+') scale('+s.toFixed(2)+')"/>'
const petal=(id,color,n=8)=>'<g id="'+id+'">'+repeat(n,j=>'<ellipse rx="5.9" ry="10.5" cy="-10" transform="rotate('+360*j/n+')" fill="#'+color+'" stroke="#fffa" stroke-width=".45"/>')+'<circle r="7.5" fill="#ef9712"/><circle cy="-1" r="6.5" fill="#ffcd25"/><ellipse rx="2.8" ry="1.7" cy="-3" cx="-2" fill="#fff8a4"/></g>'
const defs=`<defs>${grad('grass',['619529','83bc2f','8bbf2a','337728'],.33)}${grad('leaf',['cedd4c','4c941f','29762b'],.62)}${grad('sky',['3381e7','67c6ff','d5f5ff'])}${grad('hill',['bae239','7fc821','4b9e26'])}${grad('cloud',['ffffff','fbffff','bee8ff'])}
${petal('d','fffef1',10)}${petal('p','ff988c',6)}${petal('y','ffdc27',6)}
<path id="blade" d="M0 0Q-1 -15 -10 -26Q2 -22 3 -4Q5 -27 22 -29Q9 -22 5 -1Z" fill="url(#leaf)"/>
<g id="clover">${repeat(3,j=>'<path transform="rotate('+j*120+')" d="M0 1C-31 -14 -9 -33 0 -23C11 -34 28 -16 0 1" fill="url(#leaf)"/>')}</g>
<g id="tuft">${repeat(30,()=>use(i(5)?'blade':'clover',i(124)-62,i(92)-46,.25+r(.63),i(210)-95))}</g>
<g id="dapple">${repeat(23,()=>'<ellipse rx="'+(i(51)+19)+'" ry="'+(i(40)+24)+'" cx="'+(i(280)-140)+'" cy="'+(i(200)-100)+'"/>')}</g>
<g id="bloom">${repeat(24,()=>use(['d','d','d','p','y'][i(5)],i(170)-85,i(82)-41,.1+r(.32),i(80)))}</g>
<g id="puff"><path d="M0 0Q-3 -20 30 -25Q42 -69 83 -53C85 -147 214 -129 207 -66C255 -104 309 -73 308 -35Q362 -37 369 0Z" fill="url(#cloud)"/><path d="M13 -7Q115 -22 211 -11T385 -7Q370 5 207 5T13 -7" fill="#f6feff"/></g>
</defs>`
const grassy=repeat(183,()=>use('tuft',i(1650),i(1060),.63+r(.94),i(50)-20))
const flowers=repeat(57,j=>use('bloom',i(1600),i(1030),.6+r(.73),i(130)))+
repeat(108,j=>use(i(5)?'d':'y',i(1600),i(1000),.25+r(.74),i(100)))
const shade='<g fill="#184421" opacity=".28">'+repeat(30,()=>use('dapple',i(1790)-90,i(1150)-90,.3+r(1.1),i(360)))+'</g>'
svg('lawn',defs+'<rect width="100%" height="100%" fill="url(#grass)"/>'+grassy+flowers+shade)
const clouds=repeat(12,j=>use('puff',(j%4)*480-165+i(90),100+Math.floor(j/4)*180+i(94),.47+r(1.26)))
svg('sky',defs+'<rect width="100%" height="100%" fill="url(#sky)"/>'+clouds+use('puff',-140,876,2.12)+use('puff',780,960,2.65)+use('puff',330,1060,1.4))
const meadow=`<rect width="100%" height="100%" fill="url(#sky)"/>${clouds}
<path d="M0 548Q308 289 841 568Q1256 305 1600 465V1000H0" fill="#65bd90"/>
<path d="M0 430Q330 406 660 606T1600 445V1000H0" fill="#a5d93b"/>
<path d="M0 655Q634 370 1600 641V1000H0" fill="url(#hill)"/>
<path d="M0 559Q300 535 769 719T1600 627V1000H0" fill="#81bd17"/>
<path d="M0 885Q895 704 1600 586V1000H0" fill="url(#hill)"/>
${repeat(150,()=>use('bloom',i(1640),595+i(400),.42+r(.61),i(25)))}
${repeat(90,()=>use('tuft',i(1640),790+i(240),.45+r(1.2),i(25)))}
${repeat(70,()=>use('d',i(1630),800+i(219),.2+r(1.45),i(100)))}
${repeat(35,()=>use('bloom',i(1640),877+i(154),.9+r(1.75)))}
<path d="M0 0H480Q100 143 0 844Z" fill="#223d26"/>
${repeat(100,j=>'<circle cx="'+i(530)+'" cy="'+(i(175)-61)+'" r="'+(i(87)+33)+'" fill="#'+['1c5c2b','267939','4a9831','6ab63b'][i(4)]+'"/>')}`
svg('field',defs+meadow)
svg('daisy',defs+use('d',26,26,1.18),'0 0 52 52')
const pip=`<g stroke="#503d50" stroke-width="3.2" stroke-linejoin="round">
<path fill="#fffdf1" d="M101 86q25 8 25-15c0-9 16-10 16 2q3 30-36 28"/>
<path fill="#fffdf1" d="M46 52Q31 60 29 75C28 86 38 89 45 80Q33 111 60 110Q69 110 71 104Q88 114 100 106Q109 103 104 89L102 75Q124 81 124 65C123 55 108 51 97 50Z"/>
<path fill="#fffdf1" d="M29 27Q29-6 40 1L57 13Q71 10 83 13Q106-5 109 3L111 27C145 76-7 79 29 27Z"/>
<path fill="#ffbbbb" stroke="none" d="M35 23L37 10L49 17M92 17L103 10L104 23"/><path fill="none" stroke-linecap="round" d="M62 41q3 6 8 0q4 6 8 0"/>
<g fill="#493949"><ellipse cx="49" cy="35" rx="2.3" ry="3.5"/><ellipse cx="89" cy="35" rx="2.3" ry="3.5"/></g>
<g fill="#ff9da4" stroke="none"><ellipse cx="40" cy="43" rx="7" ry="4"/><ellipse cx="99" cy="43" rx="7" ry="4"/></g>
<path d="M53 62Q71 76 88 62L73 85Z" fill="#ff5d57"/></g>`
for(let n=0;n<3;n++){
 const hat=[`<path fill="none" stroke="#403555" stroke-width="10" d="M19 40C17 -39 125 -39 121 40"/><path fill="none" stroke="#afa3ff" stroke-width="5" d="M19 35C17 -36 125 -36 121 37"/><g stroke="#4a365d" stroke-width="3" fill="#ac97ff"><rect x="13" y="23" width="17" height="29" rx="8"/><rect x="110" y="23" width="17" height="29" rx="8"/></g>`,use('d',100,16,.87),`<path fill="#ee4a70" stroke="#61374d" stroke-width="3" d="M41 3Q46 -16 84 -10Q100 -7 101 3Q66 21 41 3ZM68 -10l3 -9h4v9"/>`][n]
 svg('pip'+n,defs+pip+hat,'0 -22 146 138')
}
svg('charm',`<defs>${grad('gel',['fffba5','ffbaec','a965f7','9de9ff','e2c7fa'],.45)}</defs>
<g stroke-linejoin="round" stroke-linecap="round"><path d="M60 8L76 43L113 49L84 75L91 112L60 94L26 111L35 74L7 48L44 43Z" fill="url(#gel)" stroke="#9166c7" stroke-width="12"/><path d="M60 7L76 42L113 48L84 74L91 111L60 93L26 110L35 73L7 47L44 42Z" fill="url(#gel)" stroke="#ffebfe" stroke-width="8"/><path d="M55 29L46 50L24 53M60 85L84 98" stroke="white" fill="none" stroke-width="4"/><path d="M50 59v4m22-4v4m-15 4q4 5 8 0" fill="none" stroke="#502777" stroke-width="3"/></g>`,'0 0 120 120')
svg('loop','<path d="M2 55Q109 76 96 28C85-13 23 43 79 50Q143 62 162 6M136 10L162 5L167 30" fill="none" stroke="#fffdda" stroke-width="4" stroke-linecap="round"/>','0 0 172 68')
// Pre-rasterize the dense, static vegetation once. Save a small thumbnail for the LCD.
const sharp=(await import('sharp').catch(()=>null))?.default
if(sharp){
 const {rmSync,readFileSync,writeFileSync}=await import('node:fs')
 const replace=(file,a,b)=>writeFileSync(file,readFileSync(file,'utf8').replaceAll(a,b))
 for(const n of ['lawn','field','sky']){
  const src='dist/'+n+'.svg'
  const art=sharp(src,{density:96})
  if(n==='field')await art.clone().resize(800).webp({quality:87}).toFile('dist/thumbnail.webp')
  await art.resize(2100).webp({quality:n==='sky'?91:79}).toFile('dist/'+n+'.webp')
  rmSync(src)
  replace('dist/style.css',n+'.svg',n+'.webp')
 }
 replace('dist/style.css','.tinyfield{background:url(field.webp)','.tinyfield{background:url(thumbnail.webp)')
 replace('dist/style.css','.print{height:76%;display:grid;place-items:center;background:url(field.webp)','.print{height:76%;display:grid;place-items:center;background:url(thumbnail.webp)')
}
export const sharpArt=!!sharp
