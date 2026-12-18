export const scenes=['Pocket','Meadow','Picnic','Sky','Aurora'] as const
export type Scene=typeof scenes[number]
export type Feature={id:string;label:string;anchor:Scene;command:string;owner:string;permissions:string[];schema:number;purpose:string;api:string[];deps:string[]}
function mod(id:string,label:string,anchor:Scene,command:string,owner:string,purpose:string,permissions:string[]=[]):Feature{
 const writes=owner!=='none', backup=id==='settings', lab=id==='learn'||id==='blueprint'
 const deps=['shell',...(writes?['domain','storage']:[]),...(permissions.includes('audio')?['audio']:[]),...(lab?['simulation']:[])]
 const api=['open('+id+')',...(writes?['Store.commit','project']:[]),...(backup?['pack','unpack']:[]),...(lab?['retrieve','train']:[])]
 return {id,label,anchor,command,owner,purpose,permissions,schema:2,api,deps}
}
export const features=[
 mod('day','My day','Meadow','d','stops','Plan, edit and check off today’s stops.'),
 mod('quick','Quick log','Meadow','q','entries','Check in about food, mood, movement, water, sleep or body experience.'),
 mod('book','Logbook','Picnic','b','entries','Review, pause or remove entries.'),
 mod('journal','Journal','Picnic','j','entries','Keep a private note.'),
 mod('passport','Passport','Picnic','p','cards','Dress Pip, decorate home and browse memories.'),
 mod('post','Postcard','Picnic','','cards','Write and download a card.',['download']),
 mod('mail','Pip’s letters','Picnic','','cards','Choose an ending to a story.'),
 mod('focus','Focus','Sky','f','none','Float with a timer that you can pause.'),
 mod('radio','Coastal radio','Sky','','none','Listen to locally synthesised waves.',['audio']),
 mod('sleep','Sleep','Aurora','','entries','Describe your rest.'),
 mod('support','Support','Aurora','h','none','Find words to ask for company.'),
 mod('ground','Grounding','Aurora','g','none','Notice the world around you.'),
 mod('low','Low energy','Aurora','l','none','One small choice. Nothing to fill in.'),
 mod('phone','Pip’s phone','Meadow','','entries','Reply to a flip-phone check-in.'),
 mod('tv','Mood TV','Meadow','','entries','Tune the eye to a mood channel.'),
 mod('disc','Mixtape','Picnic','','stickers','Arrange a holographic journal cover.',['audio']),
 mod('arcade','Star ferry','Pocket','a','finds','Catch a star at your own pace.'),
 mod('pet','Play with Pip','Meadow','','finds','Scratch an ear or chase a butterfly.'),
 mod('tide','Star tide','Aurora','','finds','Drop glowing stars in the water.'),
 mod('paint','Doodle card','Picnic','','cards','Draw and save a postcard.',['download']),
 mod('quest','Side quests','Pocket','','finds','Get a hint for a hidden souvenir.'),
 mod('chord','Cloud piano','Sky','','none','Turn a word into a melody.',['audio']),
 mod('thread','Star thread','Aurora','','cards','Draw a constellation to keep.'),
 mod('help','How to play','Pocket','?','none','Learn gestures and shortcuts.'),
 mod('scan','Calorie scan · sample','Pocket','','none','Try a fictional label.'),
 mod('graph','Weight graph · sample','Pocket','','none','See a fictional line with no scale.'),
 mod('blueprint','Blueprint','Pocket','x','none','Explore architecture, event traces, capacity and failure drills.'),
 mod('learn','Learning lab','Pocket','','none','Search decisions and train a toy route agent. AI experiments and evaluations.'),
 mod('settings','Settings','Pocket',',','preferences','Change scenery, privacy and backups.',['local storage','download'])
]
