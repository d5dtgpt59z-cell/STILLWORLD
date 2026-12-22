const fs=require('fs'),path=require('path'), p=path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light'), atlas=require(p+'/combat/cels.js');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const [background,portrait,sprites]=await Promise.all([loadImage('../outputs/STILLWORLD-Towns/screens/underbough-before.png'),loadImage(p+'/assets/morrowP.png'),loadImage(p+'/assets/morrowMotion.png')]);
 const out=createCanvas(960,325),c=out.getContext('2d');
 c.drawImage(background,0,0,960,540);
 const fog=c.createLinearGradient(0,0,0,325);fog.addColorStop(0,'#260e27bb');fog.addColorStop(.65,'#141025da');fog.addColorStop(1,'#09091aeb');c.fillStyle=fog;c.fillRect(0,0,960,325);
 c.drawImage(portrait,0,0,320,320,-14,12,313,313);c.imageSmoothingEnabled=false;
 const row=[['idle',4],['attack',6],['skill',8],['win',7]];
 for(let i=0;i<row.length;i++){
  const [id,n]=row[i],frame=atlas.clips[id].first+n,X=[355,491,668,861][i],Y=260,scale=1.49;
  c.save();c.fillStyle='#08061a9b';c.beginPath();c.ellipse(X,Y,56,8,0,0,Math.PI*2);c.fill();c.restore();
  c.drawImage(sprites,(frame%12)*192,(frame/12|0)*176,192,176,X-Math.round(96*scale),Y-Math.round(158*scale),Math.round(192*scale),Math.round(176*scale))
 }
 fs.writeFileSync(__dirname+'/Morrow.png',out.toBuffer('image/png'))
})();
