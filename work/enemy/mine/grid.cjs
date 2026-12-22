const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{for(const id of ['slag','whistle']){
 const sheet=await loadImage('assets/'+id+'.png');
for(let i=0;i<4;i++){
 const dst=createCanvas(989,989),c=dst.getContext('2d');c.fillStyle='#302342';c.fillRect(0,0,989,989);
 c.imageSmoothingEnabled=false;c.translate(22,22);c.drawImage(sheet,i%2*320,(i>>1)*320,320,320,0,0,960,960);
 for(let n=0;n<=320;n+=10){c.fillStyle=n%20?'#98e0ff2c':'#98e0ff65';c.fillRect(n*3,0,1,960);c.fillRect(0,n*3,960,1);c.fillStyle='white';c.font='11px monospace';c.fillText(''+n,n*3-8,-4);c.fillText(''+n,-22,n*3+4)}
 require('fs').writeFileSync('../../work/enemy/mine/'+id+i+'.png',dst.toBuffer('image/png'))
}}})()
