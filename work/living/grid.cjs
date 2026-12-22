const {loadImage,createCanvas}=require('@napi-rs/canvas');
const fs=require('fs')
;(async()=>{
 const cv=createCanvas(3*210,4*269),c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#887b69';c.fillRect(0,0,cv.width,cv.height)
 for(let n=0;n<4;n++){
 let pic=await loadImage('../../outputs/STILLWORLD-First-Light/assets/'+['venn','sable'][n===3?1:0]+'Field.png');
 const frame=[0,23,37,0][n];
 for(let j=0;j<3;j++){
 let px=j*210,py=n*269
 c.drawImage(pic,96*(frame%16)+16,96*((n===3?1:5)*j+Math.floor(frame/16)),64,88,px,py,192,264);
 c.fillStyle='#fff9';c.font='7px monospace';
 for(let x=20; x<80;x+=5){c.fillText(x,px+(x-16)*3,py+8);c.fillRect(px+(x-16)*3,py+10,.3,253)}
 for(let y=10;y<90;y+=5){c.fillText(y,px,py+3*y);c.fillRect(px+10,py+y*3,174,.3)}
 }
 }
 fs.writeFileSync('grid.png',cv.toBuffer('image/png'))
})()
