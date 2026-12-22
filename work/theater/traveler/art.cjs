'use strict';
const {createCanvas,loadImage,ImageData}=require('@napi-rs/canvas');
const fs=require('fs');
const dir='../../../outputs/STILLWORLD-First-Light/theater/traveler/';
const {round:R, sin, cos, atan2, PI}=Math;
const D=PI/180;
const canvas=(w,h)=>{const c=createCanvas(w,h);c.g=c.getContext('2d');c.g.imageSmoothingEnabled=false;return c};
const pin=(c,img,px=0,py=0,x=px,y=py,rot=0,sx=1,sy=sx)=>{
 const g=c.g;g.save();g.translate(R(x),R(y));g.rotate(rot*D);g.scale(sx,sy);g.drawImage(img,-px,-py);g.restore()
}
const save=(c,file)=>fs.writeFileSync(file,c.toBuffer('image/png'));
function solid(c,n=122){
 const d=c.g.getImageData(0,0,c.width,c.height),p=d.data;
 for(let i=3;i<p.length;i+=4)p[i]=p[i]>=n?255:0;
 c.g.putImageData(d,0,0);return c;
}
const crop=(c,x,y,w,h)=>{const p=canvas(w,h);p.g.drawImage(c,-x,-y);return p};
function show(c,name,s=4,grid=0){
 const p=canvas(c.width*s,c.height*s),g=p.g;
 g.fillStyle='#ad9f92';g.fillRect(0,0,p.width,p.height);g.drawImage(c,0,0,p.width,p.height);
 if(grid){
   for(let x=0;x<c.width;x+=grid){
    g.fillStyle='#a1fffd47';g.fillRect(x*s,0,1,p.height);g.fillStyle='#a1fffd';for(let y=0;y<c.height;y+=50)g.fillText(x,x*s+2,y*s+12);
   }
   for(let y=0;y<c.height;y+=grid){
    g.fillStyle='#f2e1b947';g.fillRect(0,y*s,p.width,1);g.fillStyle='#edda91';for(let x=0;x<c.width;x+=50)g.fillText(y,x*s+2,y*s-3);
   }
 }
 save(p,name+'.png')
}
function prep(img,w,h){
 const b=canvas(w,h);
 b.g.imageSmoothingEnabled=true; b.g.imageSmoothingQuality='high';b.g.drawImage(img,0,0,w,h);
 return solid(b)
}
function poly(c,p){
 const g=c.g;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()
}
function mask(img,p,...neg){const out=canvas(img.width,img.height);out.g.save();poly(out,p);out.g.clip();out.g.drawImage(img,0,0);out.g.restore();
 for(const s of neg){out.g.save();poly(out,s);out.g.clip();out.g.clearRect(0,0,out.width,out.height);out.g.restore()}
 return solid(out)
}
function seq(file,w,h,columns,cels,refine=()=>{}){
 const sheet=canvas(columns*w,Math.ceil(cels.length/columns)*h);
 cels.forEach((c,i)=>{let cel=canvas(w,h);c(cel,i);refine(cel,i);sheet.g.drawImage(solid(cel),(i%columns)*w,Math.floor(i/columns)*h)});
 save(sheet,dir+file+'.png');return sheet
}
module.exports={canvas,loadImage,pin,save,solid,crop,show,prep,poly,mask,seq,dir,D};
if(require.main===module)(async()=>{
 const base=prep(await loadImage('model.png'),384,256);
 show(crop(base,0,0,220,232),'cloth',4,10);show(crop(base,250,0,104,252),'figure',5,10);save(base,'actor.png')
})();
