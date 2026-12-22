const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {clips,columns}=require(process.cwd()+'/combat/cels.js');
(async()=>{for(const id of ['venn','sable','pip']){
const sheet=await loadImage('assets/'+id+'Motion.png');
const w=192,h=176,g=createCanvas(w,h).getContext('2d');
console.log(id);
for(const [clip,{first,n}] of Object.entries(clips)){
 let b=[],comp=[];
 for(let i=0;i<n;i++){
  g.clearRect(0,0,w,h);g.drawImage(sheet,(i+first)%columns*w,Math.floor((i+first)/columns)*h,w,h,0,0,w,h);
  const a=g.getImageData(0,0,w,h).data,visited=new Set(),cc=[];
  let y=-1;
  for(let j=0;j<w*h;j++)if(!visited.has(j)&&a[4*j+3]>60){
   const q=[j];visited.add(j);
   for(let u=0;u<q.length;u++){const p=q[u];y=Math.max(y,Math.floor(p/w));
    for(const d of [1,w+1,w,w-1,-1,-w-1,-w,-w+1])if(!visited.has(p+d)&&a[4*(p+d)+3]>60){q.push(p+d);visited.add(p+d)}
   }
   cc.push([q.length,j%w-16,Math.floor(j/w)-24])
  }
  b.push(y-24)
  for(const k of cc.filter(k=>k[0]>1&&k[0]<1050))comp.push(i+':'+k.join('/'))
 }
 console.log(clip,b.every(m=>m===133)?'':b.join(' '),comp.length,comp.slice(0,6).join(' '))
}
}})()
