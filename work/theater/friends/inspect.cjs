const sharp=require("sharp"),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root='../../../outputs/STILLWORLD-First-Light/theater/plates/';
(async()=>{
 for(const [name,w,h] of [['sable',488,512],['pip',320,320]]) {
 const im=await sharp(root+name+'.png').resize(w*3,h*3,{kernel:'nearest'}).png().toBuffer()
 const c=createCanvas(w*3,h*3),g=c.getContext('2d');
 g.drawImage(await loadImage(im),0,0);
 g.font="10px monospace";
 for(let x=0;x<w;x+=10) for(let y=0;y<h;y+=10){
   const sx=3*x,sy=3*y
   g.fillStyle='#35e5d760';g.fillRect(sx,sy-2,1,5);g.fillRect(sx-2,sy,5,1);
   g.fillStyle='#35e5d7';
   if(x%20==0&&y%100==60)g.fillText(x,sx,sy-5)
   if(x%100==70)g.fillText(y,sx,sy+3)
 }
 require('fs').writeFileSync(name+'grid.png',c.toBuffer('image/png'))
 }
})();
