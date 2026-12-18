import {recipes,recipeMatches,normal,type Dish} from './food.ts'
export function shortlist(names:string[],diet:string,prefer:string,pantry:string){
 const words=prefer.split(/[,，\n]/).map(normal).filter(Boolean)
 return names.flatMap(line=>{
  const recipe=recipes.find(r=>[r.name,...r.aliases].map(normal).includes(normal(line)))
  if(!recipe)return [{line,recipe,rank:-1,why:'Ingredients unknown. Ask the venue.'}]
  const fits=diet==='Any'||recipe.kind===diet||diet==='Vegetarian'&&recipe.kind==='Plant-based'
  const likes=words.filter(w=>normal([line,...recipe.parts.map(p=>p[0])].join(' ')).includes(w))
  const onHand=recipeMatches(recipe,pantry)
  return [{line,recipe,rank:fits?1+likes.length*3+onHand.length*.2:-2,why:!fits?'Different recipe ingredients':likes.length?'Includes '+likes.join(', '):recipe.kind+' recipe'}]
 }).sort((a,b)=>b.rank-a.rank)
}
export function makeWeek(diet:string,pantry:string,prefer:string,offset=0){
 const eligible=shortlist(recipes.map(r=>r.name),diet,prefer,pantry).filter(r=>r.rank>=0)
 return Array.from({length:7},(_,i)=>eligible[(i+offset)%eligible.length]?.recipe).filter((v):v is Dish=>!!v)
}
export function swap(food:Dish):Dish{
 const [from,to]=food.parts.some(([name])=>name==='rice')?['rice','brown rice']:food.parts.some(([n])=>n==='bread')?['bread','wholemeal bread']:['','']
 const parts=food.parts.map(([name,quantity]):[string,number]=>[name===from?to:name,quantity])
 if(!from)parts.push(['spinach',40])
 return {...food,name:from?'Try '+to:'With spinach',parts}
}
