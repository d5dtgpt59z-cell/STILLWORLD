const {createCanvas,loadImage}=require('@napi-rs/canvas'),path=require('path'),fs=require('fs');
const dir=path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light');global.window=global;require(dir+'/assets.js');require(dir+'/compact/stamps.js')
async function main(){
 const im={};
 for(let k of ['bay','bayAfter','quay','residents','chandlery'])im[k]=await loadImage(path.join(dir,ArtFiles[k]));
 for(const variant of process.argv.slice(2)){
  let world,shot=variant.startsWith('_'),id=shot?variant.slice(1):variant;
  if(!shot){require(dir+'/neighborhoods/harbor.js');world=TownHarbor(variant,im)}
  const {width:w,height:h}=world||im[id],a=createCanvas(w,h),c=a.getContext('2d');
  c.imageSmoothingEnabled=false;
  if(shot){
   c.drawImage(im[id],0,0);c.font='bold 11px sans-serif';c.lineWidth=2;
   for(let x=0;x<w;x+=50)for(let y=0;y<h;y+=50){
    c.fillStyle='#f0fa'; c.fillRect(x,y,50,1); c.fillStyle='#0ffa'; c.fillRect(x,y,1,50);
    c.fillStyle='white'; c.strokeStyle='black'; c.strokeText(x+','+y,x+1,y+12);c.fillText(x+','+y,x+1,y+12);
   }
  }else{
   world.paint(c);world.animate?.(c,0,{});world.front?.(c,0,0)
  }
  const jpg=name=>fs.writeFileSync(__dirname+'/'+name+'.jpg',a.toBuffer('image/jpeg',91));jpg(variant);
  if(shot)continue;
  const s=8,seen=new Set(),queue=[world.stops.west.map(n=>s*Math.round(n/s))];
  for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i];if(seen.has(y*w+x)||!world.open(x,y))continue;
   seen.add(y*w+x);
   c.fillStyle='#00ff7066'; c.fillRect(x,y,s,s);
   queue.push([x+s,y],[x-s,y],[x,y+s],[x,y-s]);
  }
  let missed=0;
  for(let x=0;x<w;x+=s)for(let y=0;y<h;y+=s)if(world.open(x,y)&&!seen.has(y*w+x)){missed++;c.fillStyle='#f00';c.fillRect(x,y,s,s)}
  console.log('Reachable cells',seen.size,'unreachable',missed);
  for(const [k,[x,y,r,ax,ay]] of Object.entries(world.stops)){
   console.log(k,world.open(x,y),seen.has(Math.round(y/s)*s*w+Math.round(x/s)*s));
   c.fillStyle='#fda'; c.fillRect(x-4,y-4,8,8);c.fillStyle='red';c.fillRect(ax-5,ay-5,10,10);c.beginPath();c.strokeStyle='#fff';c.arc(x,y,r,0,Math.PI*2);c.stroke()
  }
  jpg(variant+'-map')
 }
}main().catch(e=>{console.error(e);process.exitCode=1});
