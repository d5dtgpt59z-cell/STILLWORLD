const sharp=require("sharp"),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root='../../../outputs/STILLWORLD-First-Light/theater/plates/';
(async()=>{
 for(const [name,w,h,ex,ey,ew,eh,mx,my,mw,mh] of [['sable',488,512,176,128,133,65,183,216,57,47],['pip',320,320,155,98,120,79,210,169,51,34]]) {
 const c=createCanvas(160*2,160*3),g=c.getContext('2d');
 const base=await loadImage(root+name+'.png'),eyes=await loadImage(root+name+'Eyes.png'),mouth=await loadImage(root+name+'Mouth.png');
 for(let i=0;i<6;i++){
  g.save(); g.translate(160*(i%2),160*Math.floor(i/2));g.beginPath();g.rect(0,0,160,160);g.clip();
  g.translate(12-ex,12-ey);g.drawImage(base,0,0);g.drawImage(eyes,i*ew,0,ew,eh,ex,ey,ew,eh);g.drawImage(mouth,(name==='pip'?i%4:i)*mw,0,mw,mh,mx,my,mw,mh);g.restore();
 }
 await sharp(c.toBuffer('image/png')).resize(960,1440,{kernel:'nearest'}).png().toFile(name+'poses.png')
 }
})();
