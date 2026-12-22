const { createCanvas, loadImage }=require('@napi-rs/canvas'),fs=require('node:fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global; require(base+'assets.js'); require(base+'compact/stamps.js');require(base+'neighborhoods/interiors.js');
(async()=>{let im={};for(const id of 'residents chandlery inn office blueHouse luthier salvageShop quillShop tansyShop kitchen homeAfter morningHome chartLoft darkroom indexHall coachLate lockLate room gateLate copperUpper works'.split(' '))im[id]=await loadImage(base+ArtFiles[id]);
for(const id of ['stores','mill','inn','post','music']){
const plan=TownInside(id,im),{width:w,height:h,stops,open}=plan,c=createCanvas(w,h),ctx=c.getContext('2d');
plan.paint(ctx);plan.animate(ctx,5);
const start=stops.door,seen=new Set(),stack=[start];while(stack.length){const [x,y]=stack.pop(),k=y*w+x;if(seen.has(k)||!open(x,y))continue;seen.add(k);stack.push([x+8,y],[x-8,y],[x,y-8],[x,y+8])}
console.log(id,[...Object.entries(stops)].map(([a,[x,y]])=>[a,open(x,y),seen.has((Math.round((y-start[1])/8)*8+start[1])*w+Math.round((x-start[0])/8)*8+start[0])]).filter(([a,b,d])=>!(b&&d)));
for(const [a,[x,y,r,ax,ay]] of Object.entries(stops)){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(ax,ay,8,0,Math.PI*2);ctx.fillStyle='cyan';ctx.fill()}
const q=createCanvas(920,604);q.getContext('2d').drawImage(c,0,0,920,604);fs.writeFileSync(id+'.png',q.toBuffer('image/png'));fs.writeFileSync(id+'-full.png',c.toBuffer('image/png'))
}})();
