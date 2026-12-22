const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs');
(async ()=>{
const bmp=await loadImage('../../../outputs/STILLWORLD-First-Light/assets/sable.png');
for(let i=0;i<8;i++){
const scale=6;
const cv=createCanvas(scale*160,scale*144),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
g.fillStyle='#64869b';g.fillRect(0,0,cv.width,cv.height);g.drawImage(bmp,i%4*160,(i>>2)*144,160,144,0,0,scale*160,scale*144);
g.fillStyle='#ffffff60';g.font='12px monospace';for(let z=0;z<160;z+=10){g.fillRect(0,z*scale,cv.width,1);g.fillRect(z*scale,0,1,cv.height);g.fillText(z,z*scale+1,15);g.fillText(z,12,z*scale-1)}
fs.writeFileSync('cel'+i+'.png',cv.toBuffer('image/png'));
}
})()
