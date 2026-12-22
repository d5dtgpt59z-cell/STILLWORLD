const {createCanvas,loadImage}=require('@napi-rs/canvas'),sharp=require('sharp'),{PDFDocument}=require('pdf-lib'),fs=require('fs')
const path='../../outputs/STILLWORLD-First-Light/',out='../../outputs/STILLWORLD-Box'
let c=createCanvas(2800,2000),g=c.getContext('2d'),ink='#09081c',cream='#fff3ce',yellow='#ffdc36',red='#f53426'
g.scale(2,2);g.lineJoin='round'
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function print(t,font,x,y,w,h,col,skew=0,border=0){
g.save();g.font=font;let m=g.measureText(t);g.translate(x,y+h);g.transform(1,0,-skew,1,0,0);g.scale(w/m.width,h/m.actualBoundingBoxAscent)
if(border){g.lineWidth=border;g.strokeStyle=ink;g.strokeText(t,0,0)}
g.fillStyle=col;g.fillText(t,0,0);g.restore()}
const big='100px Impact',heavy='100px "Arial Black"',bold='bold 100px Arial'
;(async()=>{
const logo=await loadImage(path+'theater/plates/name.png'),art=await loadImage('painting.png'),white='#f6f3ed',black='#101013',scarlet='#fb2726'
function bg(w,h){
rect(0,0,w,h,black)
for(let i=0;i<w;i+=33)rect(i,0,1,h,'#28272b')
for(let i=0;i<h;i+=33)rect(0,i,w,1,'#28272b')
}
function super16(x,y,s){
g.save();g.translate(x,y);g.scale(s,s)
print('SUPER',heavy,0,0,310,62,scarlet,.28);print('16',heavy,315,-9,124,71,scarlet,.28)
print('E N T E R T A I N M E N T   S Y S T E M',bold,0,73,438,16,scarlet,.25)
g.restore()}
function mark(x,y,s){
g.save();g.translate(x,y);g.scale(s,s);g.transform(1,0,-.27,1,0,0)
print('M',heavy,0,0,110,80,scarlet)
for(let j=0;j<3;j++)rect(-20+j*6,13+j*19,59,5,black)
g.restore()}
bg(1400,1000)
rect(66,42,1294,764,'#c2b9a5');g.drawImage(art,68,44,1290,760)
for(let i=0;i<4;i++)rect(12+i*12,44,7,760,scarlet)
g.shadowColor='#040410';g.shadowBlur=22;g.shadowOffsetY=8;g.drawImage(logo,92,104,695,125)
print('T H E   R O A D   H O M E',heavy,268,244,347,22,cream)
g.shadowBlur=g.shadowOffsetY=0
for(let x of [133,637])rect(x,254,114,2,'#f8c571')
g.save();g.translate(1247,713);g.rotate(-.12);g.scale(1,.79)
const gold=g.createLinearGradient(-68,-60,70,68);['#ab6d23','#ffe294','#fff8c6','#c88a30','#fbd987'].forEach((v,i)=>gold.addColorStop(i/4,v))
g.beginPath();for(let i=0;i<112;i++){let a=i*Math.PI/56,r=i%2?91:99;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fillStyle=gold;g.fill()
function ring(r,w){g.strokeStyle='#674012';g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
ring(86,2);ring(81,1);ring(58,2)
function arc(t,start,step,r,rev){for(let i=0;i<t.length;i++){g.save();g.rotate(start+step*i);print(t[i],heavy,-5,r,10,13,'#563410');g.restore()}}
arc('LARKWELL',-1.01,.29,-75);arc('POSTAL SERVICE',1.41,-.217,62)
for(let i of [-1,1]){g.save();g.scale(i,1);for(let j=0;j<3;j++){g.fillStyle='#5b3712';g.beginPath();g.moveTo(27,-16+j*10);g.lineTo(53-j*6,-23+j*11);g.lineTo(46-j*5,-12+j*10);g.lineTo(27,-10+j*10);g.fill()}g.restore()}
g.strokeStyle='#5b3712';g.lineWidth=4;g.strokeRect(-26,-17,52,36);g.beginPath();g.moveTo(-26,-17);g.lineTo(0,4);g.lineTo(26,-17);g.stroke();g.restore()
mark(84,860,1);print('MAGNUSOFT',heavy,194,878,298,44,white,.2)
super16(895,855,1)
const front=c.toBuffer('image/png')
await sharp(front).withMetadata({density:400}).png().toFile(out+'-Front.png')
await sharp(front).resize(980).toFile('test.jpg')
c=createCanvas(2000,360);g=c.getContext('2d');g.scale(2,2);bg(1000,180)
mark(38,59,.76);g.drawImage(logo,159,31,548,98);print('T H E   R O A D   H O M E',heavy,302,136,263,14,cream);super16(754,68,.46)
const spine=c.toBuffer('image/png')
await sharp(spine).withMetadata({density:400}).png().toFile(out+'-Spine.png')
})()
