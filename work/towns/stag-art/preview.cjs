const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;global.document={createElement:()=>createCanvas(120,128)};require(base+'world/stag.js');
(async()=>{const im={};for(let k of ['vennField','pipField'])im[k]=await loadImage(base+'assets/'+k+'.png');
const c=createCanvas(800,640),ctx=c.getContext('2d');ctx.fillStyle='#586d70';ctx.fillRect(0,0,800,640);ctx.imageSmoothingEnabled=false;
for(const [j,id] of ['venn','pip'].entries()){
 for(let i=0;i<5;i++){let draw=BriarStag(ctx,im);
  for(let k=0;k<2;k++)draw(80+i*160,145+j*320+k*160,.41+k*.3,'ESNWE'[i],k,i===6?'pip':id,i===4?.5:0);
 }}
const out=createCanvas(1600,1280),z=out.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(c,0,0,1600,1280);fs.writeFileSync('preview.png',out.toBuffer('image/png'));fs.writeFileSync('native.png',c.toBuffer('image/png'))})();
