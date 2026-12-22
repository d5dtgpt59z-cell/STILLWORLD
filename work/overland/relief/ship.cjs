const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;global.document={createElement:()=>createCanvas(112,96)};require(base+'world/landship.js');
(async()=>{const im={};for(let k of ['vennField','pipField'])im[k]=await loadImage(base+'assets/'+k+'.png');
const c=createCanvas(900,580),ctx=c.getContext('2d');ctx.fillStyle='#52627a';ctx.fillRect(0,0,900,580);ctx.imageSmoothingEnabled=false;
for(let i=0;i<4;i++){let draw=Landship(ctx,im);
 for(let j=0;j<3;j++){for(let z=0;z<20;z++)draw(-400,0,(20*j+z)/60,'ESNW'[i],j===0?0:j===1?.46:1);
 draw(112+i*225,176+j*192,(20*j+20)/60,'ESNW'[i],j===0?0:j===1?.46:1,j===1?'pip':'venn')}
}
fs.writeFileSync('landship.png',c.toBuffer('image/png'))})();
