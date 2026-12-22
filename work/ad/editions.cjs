const fs=require('fs'),sharp=require('sharp'),{PDFDocument}=require('pdf-lib')
const editions=[
['Last-Train','#58ffda','#a32bd7','SEVEN TICKETS.','EIGHT COATS.', 'Pip counted twice. Someone at Platform Seven never boarded the train.', 'Follow the Drowned Line into the Underworld and find the lost conductor.', [['lifts/well','ENTER THE CATHEDRAL!'],['lifts/rail','RING FOR THE LAST TRAIN!'],['lifts/vault','FIND THE VAULT!']]],
['Wings','#ffe633','#f33123','OUT OF ROAD?','GROW WINGS!', 'Sable’s map ends at the water. Lucky for you, the landship has wings.', 'Fire up the engines, take the helm and fly the mail across the islands.', [['lifts/engine','STOKE THE ENGINES!'],['wings/air','FLY THE ISLANDS!'],['lifts/galley','VISIT THE GALLEY!']]],
['Six','#ffbf24','#e02520','MY FATHER RANG','THE LAST BELL.', 'Venn’s father rang the bell at six. Ten minutes later, Larkwell was gone.', 'Now the road is vanishing house by house. Can you bring him home?', [['lifts/ruins','SEARCH THE RUINS!'],['lifts/ultimate','UNLEASH LAST HAMMER!'],['lifts/starIron','FACE THE BRASS SEXTON!']]]
]
;(async()=>{
let doc=await PDFDocument.create(),tiles=[]
for(let [i,[id,accent,red,a,b,t,u,shots]] of editions.entries()){
let code=fs.readFileSync('sheet.cjs','utf8').replace("Back-Cover'","Back-Cover-"+id+"'").replace('key.png',id+'.png').replace('#ffdc36',accent).replace('#f53426',red).replace('THE TOWN VANISHED.',a).replace('THE MAIL DIDN’T.',b).replace('547,55','510,55').replace('563,79','550,79').replace(/\['It took.*?\]\.entries/,JSON.stringify([t,u])+'.entries').replace(/\[\['wings.*?\]\]\.entries/,JSON.stringify(shots.map((s,j)=>[...s,[-.045,.026,-.034][j]]))+'.entries').replace(';(async()=>',';return (async()=>').replace('j?895:930','930').replace('65,1192','65,1192')
await new Function('require',code)(require)
let file='../../outputs/STILLWORLD-Back-Cover-'+id
let jpg=await sharp(file+'.png').jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer()
doc.addPage([477,738]).drawImage(await doc.embedJpg(jpg),{width:477,height:738,x:0,y:0})
tiles.push({input:await sharp(jpg).resize(530,820).png().toBuffer(),left:18+i*548,top:18})
}
fs.writeFileSync('../../outputs/STILLWORLD-Comic-Ads.pdf',await doc.save())
await sharp({create:{width:1662,height:856,channels:3,background:'#262235'}}).composite(tiles).jpeg({quality:95}).toFile('../../outputs/STILLWORLD-Comic-Ads.jpg')
await sharp('../../outputs/STILLWORLD-Comic-Ads.jpg').resize(1150).toFile('review.jpg')
})()
