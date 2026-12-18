import {panel,tools} from './shell.ts'
import {btn,div,el,textBox,h,mono,p,row,say} from './kit.ts'
import {primary} from './tools.ts'
import {opts,patch} from './daydata.ts'
import {validPost,type Post} from '../domain/health.ts'
const prompt='A dish I love'
const format=(v:Post)=>'Daytrip table 1\n'+JSON.stringify({dish:v.dish,place:v.place,area:v.area,diet:v.diet,message:v.message})
tools.table=()=>{
 const {body}=panel('Our table')
 function list(){
  const filter=textBox('Filter by neighbourhood, dish or preference')
  const cards=div('recipeList')
  function show(){
   const all=opts().posts??[]
   const matches=all.filter(v=>[v.dish,v.area,v.place,v.diet,v.message].join(' ').toLowerCase().includes(filter.value.toLowerCase().trim()))
   cards.replaceChildren(...matches.map(v=>{
    const share=btn('Share card',()=>{
     const text=textBox('Only this card will be shared',format(v),true)
     text.readOnly=true
     const actions=row(btn('Copy card',async()=>{text.select();await navigator.clipboard.writeText(text.value);say('Copied')}),btn('Back',list))
     if(navigator.share)actions.prepend(primary('Choose recipient',async()=>{try{await navigator.share({title:'Daytrip · Our table',text:text.value})}catch(e){if((e as Error).name!=='AbortError')throw e}}))
     body.replaceChildren(h('Share just this card'),p('People can forward it. Leave out personal details and private locations.'),text,actions)
    })
    return div('paper',mono(v.area),h(v.dish),p([v.place,v.diet,v.message].filter(Boolean).join(' · ')),row(share,btn('Remove',async()=>{await patch({posts:all.filter(x=>x!==v)});list()})))
   }))
   if(!matches.length)cards.append(p(all.length?'No matching cards.':'Start with something you enjoyed or paste a friend’s card.'))
  }
  filter.oninput=show
  body.replaceChildren(h('Food worth sharing'),p('A private collection of recommendations from you and friends. Exchange a card by message. Confirm allergens and dietary needs with the venue.'),row(primary('Make a card',()=>edit()),btn('Receive card',receive)),filter,cards);show()
 }
 function edit(v:Post={dish:'',place:'',area:'',diet:'',message:''}){
  const fields=[prompt,'Place or shop','Neighbourhood','Dietary note · as reported','What I enjoyed'].map((label,i)=>{
   const input=textBox(label,[v.dish,v.place,v.area,v.diet,v.message][i],i===4);input.maxLength=300;return input
  })
  body.replaceChildren(h('My recommendation'),...fields,primary('Keep card',async()=>{
   const [dish,place,area,diet,message]=fields.map(x=>x.value.trim())
   if(!dish)return say('Give the dish a name.')
   await patch({posts:[{dish,place,area,diet,message},...opts().posts??[]]});list()
  }),btn('Cancel',list))
 }
 function receive(){
  const t=textBox('Paste a Daytrip table card','',true)
  t.maxLength=11000
  body.replaceChildren(h('From a friend'),t,primary('Review card',()=>{
   try{
    if(!t.value.startsWith('Daytrip table 1\n'))throw Error()
    const value=JSON.parse(t.value.slice(t.value.indexOf('\n')+1))
    if(!validPost(value))throw Error()
    edit(value)
   }catch{say('Paste a complete card, including the Daytrip heading.')}
  }),btn('Back',list))
 }
 list()
}
