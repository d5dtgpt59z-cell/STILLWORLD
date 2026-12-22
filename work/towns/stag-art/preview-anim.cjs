const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;global.document={createElement:()=>createCanvas(120,128)};require(base+'world/stag.js');
(async()=>{const im={};for(let k of ['vennField','pipField'])im[k]=await loadImage(base+'assets/'+k+'.png');
const c=createCanvas(540,324),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;const views=Array.from({length:8},()=>BriarStag(ctx,im));
for(let i=0;i<120;i++){
 let t=i/24;ctx.fillStyle='#556978';ctx.fillRect(0,0,540,324);
 for(let j=0;j<8;j++)views[j](68+(j%4)*135,147+Math.floor(j/4)*161,t,'ESNW'[j%4],Math.min(1,Math.max(0,(t-.4)*.45),Math.max(0,(4.8-t)*1.6)),j<4?'venn':'pip',t>=2.8&&t<3.4?(t-2.8)/.6:0);
 if(!process.stdout.write(c.toBuffer('image/png')))await new Promise(yes=>process.stdout.once('drain',yes));
}
})();
