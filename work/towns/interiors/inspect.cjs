const {createCanvas, loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global; require(base+'assets.js');
const crops={kitchen:[1470,183,202,400],copperUpper:[1190,555,89,100],inn:[1420,549,252,344],chandlery:[250,202,320,211],office:[215,210,371,207],luthier:[389,696,565,149]}
;(async()=>{let c=createCanvas(1500,680),ctx=c.getContext('2d'),a=0,y=0;
for(const [id,[x,b,w,h]] of Object.entries(crops)){let im=await loadImage(base+ArtFiles[id]),s=id==='copperUpper'?3:1;if(a+w*s>1500){y=420;a=0}ctx.drawImage(im,x,b,w,h,a,y,w*s,h*s);ctx.font='11px Menlo';for(let i=0;i<w;i+=s>1?10:50){ctx.fillStyle='#ffff8055';ctx.fillRect(a+i*s,y,1,h*s);ctx.fillStyle='#fff';ctx.fillText(x+i,a+i*s,y+15)}for(let i=0;i<h;i+=s>1?10:50){ctx.fillStyle='#ffff8055';ctx.fillRect(a,y+i*s,w*s,1);ctx.fillStyle='#fff';ctx.fillText(b+i,a,y+i*s+30)}a+=w*s+8}fs.writeFileSync('crops.png',c.toBuffer('image/png'))})();
