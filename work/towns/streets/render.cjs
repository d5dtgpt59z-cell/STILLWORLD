const path=require('path'),canvas=require('@napi-rs/canvas'),fs=require('fs')
global.window=global;window.OffscreenCanvas=canvas.createCanvas
process.chdir(path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light'))
require(path.resolve('./assets.js'));require(path.resolve('./compact/stamps.js'));require(path.resolve('./neighborhoods/streets.js'))
async function make(v,im){
 const {width,height,scale,open,paint,animate,stops}=TownStreet(v,im)
 const base=canvas.createCanvas(width,height),g=base.getContext('2d')
 paint(g);animate(g,1,{});
 const canv=canvas.createCanvas(width/2,height/2),c=canv.getContext('2d')
 c.drawImage(base,0,0,canv.width,canv.height)
 fs.writeFileSync(path.join(__dirname,v+'.jpg'),canv.toBuffer('image/jpeg',94))
 const n=8,Q=[stops.west.slice(0,2).map(a=>Math.round(a/n)*n)],seen=new Set();
 for(let i=0;i<Q.length;i++){
  const [x,y]=Q[i];if(seen.has(x+','+y)||!open(x,y))continue;seen.add(x+','+y);
  c.fillStyle='#00ffff55';c.fillRect(x/2-n/4,y/2-n/4,n/2,n/2)
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])Q.push([x+a*n,y+b*n])
 }
 for(const [name,[x,y,r,a,b]] of Object.entries(stops)){
   c.beginPath();c.arc(x/2,y/2,r/2,0,2*Math.PI);c.strokeStyle='#fff';c.stroke();
   c.beginPath();c.moveTo(x/2,y/2);c.lineTo(a/2,b/2);c.stroke();c.fillStyle='yellow';c.fillRect(a/2-3,b/2-3,6,6)
   c.fillStyle='#000';c.fillRect(x/2-18,y/2-5,36,12);c.fillStyle='white';c.font='bold 11px Arial';c.fillText(name,x/2-15,y/2+4);
   if(!open(x,y)||!seen.has([x,y].map(a=>Math.round(a/n)*n).join(',')))console.log(v,name,'blocked')
 }
 fs.writeFileSync(path.join(__dirname,v+'-guide.jpg'),canv.toBuffer('image/jpeg',94))
}
async function run(){
 const im={};for(let id of 'residents works mineField copperUpper groveFloor underbough boughAfter rootBridge millLane laneAfter morningLane redAfter platform cutting orison canalLate path13 path6 abbey quay rill pilgrim spirePier'.split(' '))im[id]=await canvas.loadImage(ArtFiles[id])
 for(let v of process.argv.slice(2))await make(v,im)
}
run()
