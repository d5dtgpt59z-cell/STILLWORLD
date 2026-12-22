const fs=require('fs'),sharp=require('sharp'),{PDFDocument}=require('pdf-lib')
const editions=[
['Party','#ffde32','#ff3524','SEVEN MISSING.','ONE MAILMAN.', 'Pip has seven friends to find and a mailbag full of forwarding addresses.', 'First stop, number eight, Mill Lane. There’s just one problem. It’s gone.', [['wings/air','CROSS THE ISLANDS!'],['lifts/starIron','FIGHT SIDE BY SIDE!'],['lifts/rail','RIDE THE LAST TRAIN!']]],
['Hush','#60fff1','#9534cf','HUSH SPEAKS','IN INK.', 'Seven envelopes turn up at the post office. Pip knows that handwriting.', 'But why would the night clerk address the last one to an empty coat?', [['lifts/ruins','SEARCH THE RUINS!'],['lifts/well','ENTER THE CATHEDRAL!'],['lifts/vault','FIND THE VAULT!']]]
]
;(async()=>{
let doc=await PDFDocument.create(),tiles=[]
for(let [i,[id,accent,red,a,b,t,u,shots]] of editions.entries()){
let code=fs.readFileSync('sheet.cjs','utf8').replace("Back-Cover'","Back-Cover-"+id+"'").replace('key.png',id+'.png').replace('#ffdc36',accent).replace('#f53426',red).replace('THE TOWN VANISHED.',a).replace('THE MAIL DIDN’T.',b).replace('547,55','490,51').replace('563,79','480,73').replace(/\['It took.*?\]\.entries/,JSON.stringify([t,u])+'.entries').replace(/\[\['wings.*?\]\]\.entries/,JSON.stringify(shots.map((s,j)=>[...s,[-.045,.026,-.034][j]]))+'.entries').replace(';(async()=>',';return (async()=>').replace('j?895:930','930').replace('65,1192','65,1192')
if(i===1)code=code.replace("480,73","305,93");await new Function('require',code)(require)
let file='../../outputs/STILLWORLD-Back-Cover-'+id
let jpg=await sharp(file+'.png').jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer()
doc.addPage([477,738]).drawImage(await doc.embedJpg(jpg),{width:477,height:738,x:0,y:0})
tiles.push({input:await sharp(jpg).resize(530,820).png().toBuffer(),left:18+i*548,top:18})
}
fs.writeFileSync('../../outputs/STILLWORLD-Party-and-Hush.pdf',await doc.save())
await sharp({create:{width:1114,height:856,channels:3,background:'#262235'}}).composite(tiles).jpeg({quality:95}).toFile('../../outputs/STILLWORLD-Party-and-Hush.jpg')
await sharp('../../outputs/STILLWORLD-Party-and-Hush.jpg').resize(940).toFile('duo.jpg')
})()
