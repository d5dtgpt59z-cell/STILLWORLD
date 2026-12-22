const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;global.document={createElement:()=>createCanvas(120,128)};require(base+'world/stag.js');
(async()=>{const im={};for(let k of ['vennField','pipField'])im[k]=await loadImage(base+'assets/'+k+'.png');
const c=createCanvas(1104,600),ctx=c.getContext('2d');ctx.fillStyle='#536979';ctx.fillRect(0,0,1104,600);ctx.imageSmoothingEnabled=false;
for(let [j,speed] of [1,.4,1,1].entries()){
let draw=BriarStag(ctx,im);
for(let i=0;i<8;i++)draw(64+i*138,141+j*150,i/8/(1.24+speed*1.3),'EESE'[j],speed,'venn',j===3?i/8:0);
}fs.writeFileSync('gait.png',c.toBuffer('image/png'))})();
