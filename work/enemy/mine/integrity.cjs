const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
global.window=global;global.document={createElement:()=>createCanvas(10,10)};
require(process.cwd()+'/combat/puppet.js');require(process.cwd()+'/combat/mine-poses.js');
const clamp=v=>Math.max(0,Math.min(1,v)),step=(t,a,b)=>clamp((t-a)/(b-a)),ease=q=>q*q*(3-2*q),mix=(a,b,u)=>a+(b-a)*u,ramp=(t,a,b)=>ease(step(t,a,b)),hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
(async()=>{
for(const id of ['whistle','slag']){
const sheet=await loadImage('assets/'+id+'.png');
const frames=Array.from({length:4},(_,i)=>{let cv=createCanvas(320,320);cv.getContext('2d').drawImage(sheet,i%2*320,i>>1?320:0,320,320,0,0,320,320);return cv});
const draw=MinePoses({id,frames,...EnemyParts(frames),step,ramp,hold,clamp,mix}),wh=id==='whistle';
const stages=[...Array.from({length:50},(_,i)=>({t:i*.05,name:'idle'})),...(wh?['shift','shriek']:['coals']).flatMap(move=>Array.from({length:40},(_,i)=>({move,q:i*.032-.6,t:5+i*.032,name:move}))),...Array.from({length:16},(_,i)=>({t:i*.024+2,hurt:i*.024,name:'hurt'})),...Array.from({length:16},(_,i)=>({t:i*.02+3,fall:i*.02,name:'fall'}))];
const canvas=createCanvas(384,384),c=canvas.getContext('2d');
const report={};
for(let stage of stages){
 c.clearRect(0,0,384,384);c.save();c.translate(32,32);c.imageSmoothingEnabled=false;
 const r=draw(c,{t:0,move:'',q:-1,hurt:-1,fall:-1,...stage});c.restore();
 const img=c.getImageData(0,0,384,384),a=img.data,N=384**2,seen=new Uint8Array(N);
 if(!report[stage.name])report[stage.name]={edges:0,isolated:[],gaps:[]};
 const obj=report[stage.name];
 for(let i=0;i<N;i++){
 if(seen[i])continue;
 let wall=a[4*i+3]>70,stack=[i],onEdge=false;seen[i]=1;
 for(let j=0;j<stack.length;j++){
   const m=stack[j];if(m%384<1||m%384>=383||m<384||m>N-385){onEdge=true;continue}
   for(const k of [m-1,m+1,m-384,m+384,...(wall?[m-385,m+385,m-383,m+383]:[])]){
    if(seen[k]||(a[4*k+3]>70)!==wall)continue;seen[k]=1;stack.push(k)
   }
 }
 if(wall&&onEdge)obj.edges++;
 if(!onEdge&&stack.length<5000&&stack.length>3)(wall?obj.isolated:obj.gaps).push([stack.length,i%384-32,Math.floor(i/384)-32,stage.t])
 }
}
for(const obj of Object.values(report))for(const k of ['isolated','gaps'])obj[k]=obj[k].sort((a,b)=>b[0]-a[0]).slice(0,3);
console.log(id,JSON.stringify(report))
}
})()
