const {createCanvas,loadImage}=require('@napi-rs/canvas'),sharp=require('sharp'),{PDFDocument}=require('pdf-lib'),fs=require('fs')
const path='../../outputs/STILLWORLD-First-Light/',out='../../outputs/STILLWORLD-Back-Cover'
const c=createCanvas(2120,3280),g=c.getContext('2d'),ink='#09081c',cream='#fff3ce',yellow='#ffdc36',red='#f53426'
g.scale(2,2);g.lineJoin='round'
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function print(t,font,x,y,w,h,col,skew=0,border=0){
g.save();g.font=font;let m=g.measureText(t);g.translate(x,y+h);g.transform(1,0,-skew,1,0,0);g.scale(w/m.width,h/m.actualBoundingBoxAscent)
if(border){g.lineWidth=border;g.strokeStyle=ink;g.strokeText(t,0,0)}
g.fillStyle=col;g.fillText(t,0,0);g.restore()}
const big='100px Impact',heavy='100px "Arial Black"',bold='bold 100px Arial'
;(async()=>{
rect(0,0,1060,1640,ink);g.drawImage(await loadImage('key.png'),0,0,1060,1060)
let fade=g.createLinearGradient(0,880,0,1058);fade.addColorStop(0,'#09081c00');fade.addColorStop(1,ink);rect(0,880,1060,181,fade)
for(let j=0;j<64;j++)for(let i=0;i<107;i++){let d=Math.abs(i-53)/53;g.fillStyle='#3c3471';g.beginPath();g.arc(i*10+j%2*5,1059+j*10,Math.max(0,3*d*d*Math.sin(j/20)),0,7);g.fill()}
g.save();g.translate(33,85);g.rotate(-.085)
function pop(t,x,y,w,h,col){for(let [dy,color,b] of [[11,ink,16],[7,red,6],[0,col,5]])print(t,big,x,y+dy,w,h,color,.18,b)}
pop('THE TOWN VANISHED.',0,0,547,55,cream);pop('THE MAIL DIDN’T.',5,65,563,79,yellow);g.restore()
g.shadowColor='#000';g.shadowBlur=25;g.shadowOffsetY=8
g.drawImage(await loadImage(path+'theater/plates/name.png'),43,959,974,175);g.shadowBlur=g.shadowOffsetY=0
rect(84,1149,243,2,'#e79943');rect(733,1149,243,2,'#e79943')
print('T H E   R O A D   H O M E',heavy,351,1138,358,22,cream)
for(let [j,t] of ['It took ten minutes to wipe Larkwell off the map. Now Venn and Pip have','a letter to deliver to Venn’s father. And the road is disappearing fast.'].entries())print(t,bold,65,1192+j*33,j?895:930,20,cream)
for(let [j,[f,t,r]] of [['wings/air','TAKE TO THE SKIES!',-.045],['lifts/starIron','FIGHT THE BRASS SEXTON!',.026],['lifts/rail','RIDE THE LAST TRAIN!',-.034]].entries()){
let im=await loadImage(path+'notes/checks/'+f+'.jpg');g.save();g.translate(207+323*j,1375);g.rotate(r);rect(-162,-96,324,192,ink);rect(-156,-90,312,180,cream);g.drawImage(im,-151,-85,302,170);print(t,big,-132,101,264,23,yellow,.15);g.restore()}
rect(46,1529,968,3,red)
print('16 CHAPTERS.  8 HEROES.  ONE WAY HOME.',big,46,1562,610,31,cream,.13)
print('MAGNUSOFT',heavy,718,1559,293,32,yellow,.23)
for(let j=0;j<3;j++)rect(679-j*3,1563+10*j,37,5,yellow)
const png=await sharp(c.toBuffer('image/png')).withMetadata({density:320}).png().toBuffer()
fs.writeFileSync(out+'.png',png);await sharp(png).resize(880).jpeg({quality:91}).toFile(out+'.jpg')
const pdf=await PDFDocument.create();pdf.setTitle('STILLWORLD • The Road Home');pdf.setAuthor('Magnusoft');let page=pdf.addPage([477,738]);page.drawImage(await pdf.embedPng(png),{x:0,y:0,width:477,height:738});fs.writeFileSync(out+'.pdf',await pdf.save())
})()
