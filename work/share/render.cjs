const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas'),sharp=require('sharp')
;(async()=>{
let c=createCanvas(2400,1260),g=c.getContext('2d');g.scale(2,2)
g.drawImage(await loadImage('corrected.png'),0,0,1200,630)
g.shadowColor='#020113';g.shadowBlur=19;g.shadowOffsetY=8
g.drawImage(await loadImage('../../outputs/stillworld/logo.png'),27,210,529,95)
g.fillStyle='#ffdfa0';g.font='bold 26px Georgia';g.textAlign='center';g.fillText('T H E   R O A D   H O M E',291,341)
g.shadowBlur=0;g.shadowOffsetY=0
for(let x of [60,464])g.fillRect(x,332,58,1.6)
g.save();g.translate(249,153);g.scale(1.2,1.2);g.fill(new Path2D("M1 4l19 5v6L6 11zm6 10 13 4v5l-9-3zm6 9 7 3v5l-4-3zM69 4L50 9v6l14-4zm-6 10-13 4v5l9-3zm-6 9-7 3v5l4-3zM22 10h26L35 21zm0 3 13 11 13-11v17H22z"));g.restore()
const file='../../outputs/stillworld/party-share-01.jpg'
await sharp(c.toBuffer('image/png')).resize(1200).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile(file)
await sharp(file).resize(410).png().toFile('small.png')
})()
