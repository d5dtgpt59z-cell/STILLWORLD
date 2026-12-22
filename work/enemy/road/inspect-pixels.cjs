const {rig,path}=require('./prep.cjs'),{createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
global.window={};require(path+'combat/road-poses.js');
(async()=>{for(const id of process.argv.slice(2)){
 const r=await rig(id),draw=window.RoadPoses(r),w=384,h=384;
 const d=createCanvas(w,h),g=d.getContext('2d');g.imageSmoothingEnabled=false;
 const meta={},mins={x0:500,y0:500,x1:0,y1:0};
 const list=[...Array.from({length:50},()=>-2),...Array.from({length:29},(_,i)=>i/24-.6),...Array.from({length:11},(_,i)=>i/24),...Array.from({length:10},(_,i)=>i/24)];
 for(let i=0;i<list.length;i++){
  const t=i*.054,q=list[i],move=i<50||i>=79?'':{coffin:'march',parasol:'curtain',ray:'glare'}[id],hurt=i>=79&&i<90?q:-1,fall=i>=90?q:-1;
  g.save();g.clearRect(0,0,w,h);g.translate(32,32);
  const start=performance.now(),p=draw(g,{t,move,q,hurt,fall});
  g.restore();const raw=g.getImageData(0,0,w,h).data;
  const seen=new Uint8Array(w*h);const groups=[];
  for(let k=0;k<w*h;k++)if(!seen[k]&&raw[k*4+3]>75){
   const block=[k];seen[k]=1;let x0=500,y0=500,x1=0,y1=0;
   for(let j=0;j<block.length;j++){
    const m=block[j],x=m%w-32,y=Math.floor(m/w)-32;
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
    for(const l of [m-w-1,m-w,m-w+1,m-1,m+1,m+w-1,m+w,m+w+1]){
      if(seen[l]||raw[l*4+3]<76)continue;
      seen[l]=1;block.push(l);
    }
   }
   if(block.length>3)groups.push([block.length,x0,y0,x1,y1])
   mins.x0=Math.min(mins.x0,x0);mins.y0=Math.min(mins.y0,y0);mins.x1=Math.max(mins.x1,x1);mins.y1=Math.max(mins.y1,y1);
  }
  groups.sort((a,b)=>b[0]-a[0]);groups.shift();
  if(groups.length){const tag=i<50?'idle':i<79?'attack':i<90?'hurt':'fall';meta[tag]??={};meta[tag][i]=groups}
 }
 console.log(id,mins);
 for(const [k,ls] of Object.entries(meta)){console.log(k,Object.keys(ls).length,JSON.stringify(Object.entries(ls).slice(0,4)).slice(0,400))}
 fs.writeFileSync('pixels-'+id+'.json',JSON.stringify(meta,null,1));
}})();
