const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;require(base+'assets.js');require(base+'compact/stamps.js');require(base+'neighborhoods/interiors.js');
(async()=>{
const im={};for(const key of 'residents chandlery salvageShop office kitchen inn luthier indexHall quillShop tansyShop rill quay pilgrim summit blueHouse homeAfter morningHome chartLoft darkroom coachLate bayAfter bay'.split(' '))im[key]=await loadImage(base+ArtFiles[key]);
const ids=process.argv.length>2?process.argv.slice(2):['rill','port','sky','pilgrim','autumn','snow','morning','bayAfter','cityAfter','forestAfter'];
for(const id of ids){
const variant=['rill','port','bayAfter'].includes(id)?'stores':id==='forestAfter'?'inn':'post';
const plan=TownInside(variant,im,id==='snow',id),{width:w,height:h,stops,open}=plan,c=createCanvas(w,h),ctx=c.getContext('2d');
let start=performance.now();plan.paint(ctx);plan.animate(ctx,1.3);ctx.getImageData(0,0,1,1);
const tm=performance.now()-start;
const q=createCanvas(920,604),g=q.getContext('2d');g.drawImage(c,0,0,920,604);fs.writeFileSync('room-'+id+'.jpg',q.toBuffer('image/jpeg',96));
let n=1;const W=Math.ceil(w/n),H=Math.ceil(h/n),a=new Uint8Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++)a[y*W+x]=+open(x*n,y*n);
let groups=[];for(let j=0;j<a.length;j++)if(a[j]){const q=[j];a[j]=0;
 let xl=5000,yl=5000,xr=0,yb=0;
 for(let i=0;i<q.length;i++){
 let x=q[i]%W*n,y=Math.floor(q[i]/W)*n;xl=Math.min(x,xl);xr=Math.max(x,xr);yl=Math.min(y,yl);yb=Math.max(y,yb);
 for(const step of [1,-1,W,-W]){let k=q[i]+step;if(a[k]){a[k]=0;q.push(k)}}}
 groups.push([q.length,xl,yl,xr,yb,Object.entries(stops).filter(([k,[x,y]])=>q.includes(Math.round(y/n)*W+Math.round(x/n))).map(s=>s[0])])}
const bad=Object.entries(stops).filter(([k,[x,y]])=>!open(x,y));
if(bad.length||groups.length>1||groups[0][5].length<6)console.log(id,groups,bad);else console.log(id,'reachable',groups[0][0],'paint',Math.round(tm));
for(const [name,[x,y,r,ax,ay]] of Object.entries(stops)){
ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(ax,ay,8,0,Math.PI*2);ctx.fillStyle='cyan';ctx.fill();ctx.fillStyle='#000';ctx.fillRect(x-24,y-10,48,22);ctx.font='16px sans-serif';ctx.fillStyle='white';ctx.fillText(name,x-22,y+6)}
g.drawImage(c,0,0,920,604);fs.writeFileSync('room-guide-'+id+'.jpg',q.toBuffer('image/jpeg',94));
}
})()
