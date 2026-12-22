const sharp=require('sharp'),dest='../../outputs/stillworld/',src='../../outputs/STILLWORLD-First-Light/',notes=src+'notes/'
async function web(file,n,w=1400){await sharp(file).resize(w,null,{withoutEnlargement:true}).webp({quality:92}).toFile(dest+n+'.webp')}
;(async()=>{
await web('../box/painting.png','cover',1900)
for(let n of ['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'])await web(src+'assets/'+(['Pip','Venn'].includes(n)?'pause':'poster')+n+'.png',n,680)
for(let n of ['key','Party','Hush','Last-Train','Wings','Six'])await web('../ad/'+n+'.png','art'+n,1280)
for(let f of ['lifts/scene-city','lifts/rail','lifts/starIron','lifts/summon','lifts/galley','lifts/ultimate','lifts/scene-rail','lifts/ring_glass','lifts/vault','lifts/engine','lifts/sky','overland/boat','overland/air','overland/road','overland/mount-moving','overland/atlas','towns/street-door','towns/nell-weapon'])await web(notes+'checks/'+f+'.jpg',f.split('/')[1])
for(let f of ['wardrobe/lineup','wardrobe/training','wardrobe/equipment','wardrobe/guide','personal/quests','fields/shortcut','fields/device','personal/weapon','fields/explored'])await web(notes+f+'.png',f.split('/')[1])
})()
