const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{for(let i=0;i<4;i++){const sheet=await loadImage('assets/bell'+i+'.png');
const pic=createCanvas(672,646),c=pic.getContext('2d');c.fillStyle='#3c3751';c.fillRect(0,0,672,646);c.imageSmoothingEnabled=false;c.translate(23,20);c.drawImage(sheet,0,0,sheet.width*2,sheet.height*2);
for(let j=0;j<=320;j+=20){c.fillStyle='#b4f0ff51';c.fillRect(j*2,0,1,608);c.fillRect(0,j*2,620,1);c.fillStyle='white';c.font='10px monospace';c.fillText(''+j,j*2-4,-4);c.fillText(''+j,-20,j*2+5)}
require('fs').writeFileSync('../../work/enemy/keeper/g'+i+'.png',pic.toBuffer('image/png'))}})()
