const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');const preview=createCanvas(1280,960),c=preview.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#374461';c.fillRect(0,0,1280,960);
(async()=>{const a=await loadImage('assets/keepers.png')
for(let j=0;j<4;j++)for(let i=0;i<4;i++){const n=[0,4,10,17][j];c.drawImage(a,n*64,i*96+5,64,60,i*320,j*240,256,240);c.drawImage(a,n*64,i*96,64,96,i*320+255,j*240+38,64,96)}
fs.writeFileSync('../../work/keepers/preview.png',preview.toBuffer('image/png'))})()
