const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
global.window=global;global.document={createElement:()=>createCanvas(10,10)};
require(process.cwd()+'/combat/puppet.js');require(process.cwd()+'/combat/mine-poses.js');
const clamp=v=>Math.max(0,Math.min(1,v)),step=(t,a,b)=>clamp((t-a)/(b-a)),ease=q=>q*q*(3-2*q),mix=(a,b,u)=>a+(b-a)*u,ramp=(t,a,b)=>ease(step(t,a,b)),hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
(async()=>{
const id=process.argv[2]||'whistle',sheet=await loadImage('assets/'+id+'.png');
const frames=Array.from({length:4},(_,i)=>{let cv=createCanvas(320,320);cv.getContext('2d').drawImage(sheet,i%2*320,i>>1?320:0,320,320,0,0,320,320);return cv});
const draw=MinePoses({id,frames,...EnemyParts(frames),step,ramp,hold,clamp,mix});
const stages=[...[0,.1,.2,.3,.35,.45].map(t=>({t})),...[-.53,-.43,-.34,-.26,-.18,-.1,0,.1,.15,.2,.31,.45].map(q=>({q,t:1+q,move:id==='whistle'?'shriek':'coals'})),...[0,.11,.24,.29,.37].map(hurt=>({hurt,t:2+hurt})),...[0,.1,.225,.3].map(fall=>({fall,t:3+fall})),...[0,.1,.3].map(q=>({q,t:5+q,move:'shift'}))];
const canvas=createCanvas(384,384),c=canvas.getContext('2d');
const full=createCanvas(384*6,384*5),un=full.getContext('2d');un.fillStyle='#544664';un.fillRect(0,0,full.width,full.height);
let i=0;
for(let stage of stages){
 c.clearRect(0,0,384,384);c.save();c.translate(32,32);c.imageSmoothingEnabled=false;
 const r=draw(c,{t:0,move:'',q:-1,hurt:-1,fall:-1,...stage});c.restore();
 let x=i%6*384,y=Math.floor(i/6)*384;
 un.drawImage(canvas,x,y);un.fillStyle='white';un.font='18px monospace';un.fillText(i,x+12,y+20);un.fillStyle='#7b6b86';un.fillRect(x,y+337,383,1);i++;
}
fs.writeFileSync(__dirname+'/'+id+'-samples.png',full.toBuffer('image/png'))
})()
