export const scenes=['Today','Paper','Sound','Play','Unwind'] as const
export type Scene=typeof scenes[number]
export type Feature={id:string;label:string;anchor:Scene;command:string;owner:string;permissions:string[];schema:number;purpose:string;api:string[];deps:string[]}
function mod(id:string,label:string,anchor:Scene,command:string,owner:string,purpose:string,permissions:string[]=[]):Feature{
 const writes=owner!=='none', backup=id==='settings', lab=id==='learn'||id==='blueprint'
 const deps=['shell',...(writes?['domain','storage']:[]),...(permissions.includes('audio')?['audio']:[]),...(lab?['simulation']:[])]
 const api=['open('+id+')',...(writes?['Store.commit','project']:[]),...(backup?['pack','unpack']:[]),...(lab?['retrieve','train']:[])]
 return {id,label,anchor,command,owner,purpose,permissions,schema:2,api,deps}
}
export const features=[
 mod('today','Today','Today','t','entries','All your plans and moments on one date.'),
 mod('food','Food','Today','n','entries','Find a dish or record your food.'),
 mod('move','Move & Body','Today','w','entries','Plan movement, choose rest or write a body check-in.'),
 mod('menus','Menu helper','Today','','meals','Compare menu options with your preferences.'),
 mod('library','Food library','Today','','options','Save labels, read a barcode or import local foods.',['file']),
 mod('table','Our table','Paper','','options','Exchange food and place cards with friends.'),
 mod('weekly','Plan the week','Today','','meals','Use your pantry, shop and scale recipes.'),
 mod('tray','Plate','Today','','none','Rotate the porcelain plate and open Food.'),
 mod('kit','Gym bag','Today','','none','Explore movement choices.'),
 mod('privacy','Privacy','Today','','none','How Daytrip handles your data.'),
 mod('engines','Nutrition Engine','Today','','entries','Inspect matching, recipe assumptions, calibration and question evaluation.'),
 mod('day','My day','Today','d','stops','Calendar and daily plans for any date.'),
 mod('calendar','Calendar','Today','c','routes','Choose a date, review plans and turn journal pages.'),
 mod('assistant','Day assistant','Today','i','routes','Choose your next task, plan tomorrow and find meal ideas.'),
 mod('pets','Companions','Play','v','pet','Adopt a puppy, bunny or bear and play together.'),
 mod('pantry','Pantry','Today','r','pantry','Suggest meals from ingredients and build a shopping list.'),
 mod('quick','Record','Today','q','entries','Quick log · Food, mood, movement, water, sleep, body and notes.',['microphone']),
 mod('book','Logbook','Today','b','entries','Review, pause or delete entries.'),
 mod('meals','Meal planner','Today','m','meals','Make a menu for the week, collect ideas or start a food note.'),
 mod('journal','Journal','Today','j','entries','Turn pages, write, add photos, stickers and voice notes.',['microphone','file']),
 mod('phone','Check in','Today','','entries','Flip open the phone and press a key to record.',['microphone']),
 mod('focus','Focus','Today','f','none','Set a focus timer or take a break.'),
 mod('disc','Mixtape','Today','','stickers','Make a custom holographic journal cover.',['audio']),
 mod('passport','Passport','Paper','p','cards','Browse postcards and change the cover design.'),
 mod('post','Postcard','Paper','','cards','Write and download a card.',['download']),
 mod('mail','Letters','Paper','','cards','Choose an ending to a story.'),
 mod('paint','Doodle card','Paper','','cards','Draw and save a postcard.',['download']),
 mod('ideas','Idea jar','Paper','','ideas','Save little ideas for later and draw one at random.'),
 mod('radio','Coastal radio','Sound','','none','Listen to gentle waves.',['audio']),
 mod('chord','Cloud piano','Sound','','none','Turn a word into a melody.',['audio']),
 mod('tape','Loop studio','Sound','','none','Arrange a tiny music loop on a step sequencer.',['audio']),
 mod('tv','Mood TV','Play','','entries','Tune the eye to a mood channel.'),
 mod('arcade','Star ferry','Play','a','finds','Catch a star at your own pace.'),
 mod('quest','Side quests','Play','','finds','Get a hint for a hidden souvenir.'),
 mod('tide','Star tide','Unwind','','finds','Drop glowing stars in the water.'),
 mod('thread','Star thread','Unwind','','cards','Draw a constellation to keep.'),
 mod('sleep','Sleep','Unwind','','entries','Describe your rest.'),
 mod('quiet','Quiet space','Unwind','u','none','Follow a soft light, or just sit for a while.'),
 mod('support','Support','Unwind','h','none','Find words to ask for company.'),
 mod('ground','Grounding','Unwind','g','none','Notice the world around you.'),
 mod('low','Low energy','Unwind','l','none','One small choice. Nothing to fill in.'),
 mod('blueprint','Blueprint','Play','x','none','Explore live architecture, event traces, capacity and failure drills.'),
 mod('learn','Learning lab','Play','','none','Search decisions and train a toy route agent. AI experiments and evaluations.'),
 mod('help','How to explore','Today','?','none','Learn gestures and shortcuts.'),
 mod('settings','Settings','Today',',','preferences','Change appearance, privacy and backups.',['local storage','download']),
]
