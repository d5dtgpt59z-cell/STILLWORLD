const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;global.document={createElement:()=>createCanvas(112,96)};require(base+'world/landship.js');
(async()=>{const im={};for(let k of ['vennField','pipField'])im[k]=await loadImage(base+'assets/'+k+'.png');
const c=createCanvas(440,392),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;const views=Array.from({length:4},()=>Landship(ctx,im));
for(let i=0;i<120;i++){
 let t=i/24;ctx.fillStyle='#52627a';ctx.fillRect(0,0,440,392);
 for(let j=0;j<4;j++)views[j](110+(j%2)*220,178+Math.floor(j/2)*194,t,'ESNW'[j],t<1?0:t<2.3?.46:t<4.1?1:0,j<2?'venn':'pip');
 if(!process.stdout.write(c.toBuffer('image/png')))await new Promise(yes=>process.stdout.once('drain',yes));
}
})();
