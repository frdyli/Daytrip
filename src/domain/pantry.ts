type Recipe=[string,string,string]
const ideas:Recipe[]=[
 ['Tomato egg rice','rice, egg, tomato, spring onion','Fold soft scrambled eggs into warm tomatoes and serve over rice.'],
 ['Ginger tofu noodles','noodles, tofu, ginger, soy sauce, spinach','Toss noodles with pan-seared tofu, ginger, greens and soy sauce.'],
 ['Kaya toast and fruit','bread, kaya, butter, fruit','Butter the toast, spread the kaya and add fruit on the side.'],
 ['Peanut banana toast','bread, banana, peanut butter','Layer banana slices over peanut butter on toast.'],
 ['Yoghurt bowl','yoghurt, oats, fruit, nuts','Spoon yoghurt over the oats. Add fruit and nuts.'],
 ['Mushroom udon','noodles, mushroom, stock, egg','Simmer the mushrooms and udon in stock. Add a cooked egg.'],
 ['Tuna melt','bread, tuna, cheese, tomato','Layer canned tuna, tomato and cheese on bread and toast until melted.'],
 ['Coconut chickpea curry','rice, coconut milk, chickpeas, tomato, curry paste','Simmer cooked chickpeas with coconut milk, tomato and curry paste. Serve with rice.'],
 ['Chicken rice bowl','rice, chicken, cucumber, soy sauce','Serve cooked chicken over warm rice with cucumber and a splash of soy sauce.'],
 ['Garlic butter pasta','pasta, garlic, butter, cheese','Warm garlic in butter, toss with cooked pasta and finish with cheese.'],
 ['Vegetable fried rice','rice, peas, carrot, egg, soy sauce','Stir-fry the vegetables with cooked rice, scrambled egg and soy sauce.'],
 ['Cheese and bean wrap','wrap, beans, cheese, avocado','Fill a warm tortilla with cooked beans, cheese and avocado.'],
 ['Banana oats','oats, milk, banana, cinnamon','Warm the oats in milk. Add sliced banana and cinnamon.'],
 ['Prawn bee hoon','noodles, prawns, greens, soy sauce','Toss cooked prawns with rice noodles, sautéed greens and soy sauce.']
]
const alt:Record<string,string[]>={noodles:['udon','bee hoon','ramen','noodle','mee'],rice:['brown rice','jasmine rice'],pasta:['spaghetti','penne'],bread:['toast','sourdough'],yoghurt:['yogurt','greek yogurt'],fruit:['mango','apple','banana','berries','pear'],wrap:['tortilla'],greens:['spinach','bok choy','kai lan'],chickpeas:['chickpea'],egg:['eggs'],mushroom:['mushrooms'],tomato:['tomatoes'],milk:['oat milk','soy milk']}
export const split=(s:string)=>Array.from(new Set(s.toLowerCase().split(/[,，;\n]+/).map(i=>i.trim()).filter(Boolean)))
export function suggest(text:string){
 const pantry=split(text)
 return ideas.map(([title,raw,method])=>{
  const needs=split(raw)
  const has=(n:string)=>pantry.some(v=>[n,...alt[n]??[]].includes(v))
  const have=needs.filter(has),missing=needs.filter(n=>!has(n))
  return {title,method,have,missing}
 }).filter(r=>r.have.length).sort((a,b)=>b.have.length-a.have.length||a.missing.length-b.missing.length).slice(0,5)
}
