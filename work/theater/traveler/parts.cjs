const {canvas,show,loadImage,dir}=require('./art.cjs'),fs=require('fs');
(async()=>{const c=canvas(390,245);let i=0,x=0,y=4;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.png'))){let img=await loadImage(dir+f);
if(img.width>140)continue;
if(x+img.width>390){y+=82;x=0}
c.g.drawImage(img,x,y);c.g.fillStyle='#552a3a'; c.g.font='8px Menlo'; c.g.fillText(f.slice(0,-4),x,y+75);x+=Math.max(img.width+8,f.length*5);i++;
}
show(c,'parts',3)})();
