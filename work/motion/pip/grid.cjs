const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
loadImage('../../../outputs/STILLWORLD-First-Light/assets/pip.png').then(sheet=>{
 for(let i=0;i<8;i++){
   const s=8,cv=createCanvas(130*s,103*s),c=cv.getContext('2d');
   c.fillStyle='#515265';c.fillRect(0,0,cv.width,cv.height);
   c.imageSmoothingEnabled=false;c.scale(s,s);c.translate(-23,-39);
   c.drawImage(sheet,i%4*160,Math.floor(i/4)*144,160,144,0,0,160,144);
   c.scale(1/s,1/s);c.font='12px monospace';c.fillStyle='white';
   for(let x=25;x<=150;x+=5){ c.fillStyle=x%10?'#cafeff25':'#eaefff47';c.fillRect(x*s,40*s,1,99*s);c.fillStyle='white';c.fillText(x,x*s,42*s);c.fillText(x,x*s,139*s) }
   for(let y=45;y<=135;y+=5){ c.fillStyle=y%10?'#cafeff25':'#eaefff47';c.fillRect(25*s,y*s,123*s,1);c.fillStyle='white';c.fillText(y,25*s,y*s);c.fillText(y,144*s,y*s) }
   fs.writeFileSync(i+'.png',cv.toBuffer("image/png"));
 }
});
