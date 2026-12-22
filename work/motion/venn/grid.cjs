const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{const sheet=await loadImage('assets/venn.png');
for(let i=0;i<8;i++){
 const dst=createCanvas(820,740),c=dst.getContext('2d');c.fillStyle='#34314a';c.fillRect(0,0,820,740);
 c.imageSmoothingEnabled=false;c.translate(18,18);c.drawImage(sheet,i%4*160,(i>>2)*144,160,144,0,0,800,720);
 for(let n=0;n<160;n+=10){c.fillStyle='#98e0ff4c';c.fillRect(n*5,0,1,720);c.fillRect(0,n*5,800,1);c.fillStyle='white';c.font='10px monospace';c.fillText(''+n,n*5,-4);c.fillText(''+n,-18,n*5+4)}
 require('fs').writeFileSync('../../work/motion/venn/g'+i+'.png',dst.toBuffer('image/png'))
}})()
