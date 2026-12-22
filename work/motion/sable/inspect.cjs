const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{
const {clips}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js'),src=await loadImage('sableMotion.png');
const pairs=process.argv.slice(2),N=pairs.length;
const scale=3,cv=createCanvas(140*3*scale,134*Math.ceil(N/3)*scale),c=cv.getContext('2d');c.scale(scale,scale);
c.fillStyle='#64b289';c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=false;
for(let j=0;j<N;j++){
 const [a,b]=pairs[j].split(':');let frame=clips[a].first+Number(b);
 const x=(j%3)*140,y=Math.floor(j/3)*134;
 c.fillStyle='#fcf2a2';c.fillRect(x,y+130,140,1);
 c.drawImage(src,frame%12*192+26,Math.floor(frame/12)*176+28,140,134,x,y,140,134);
}
fs.writeFileSync('close.png',cv.toBuffer('image/png'))
})()
