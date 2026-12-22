const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
const path='../../../outputs/STILLWORLD-First-Light/';
const rig=async id=>{
const sheet=await loadImage(path+'assets/'+id+'.png');
const frames=Array.from({length:4},(_,i)=>{const f=createCanvas(320,320);f.getContext('2d').drawImage(sheet,i%2*320,i>>1?320:0,320,320,0,0,320,320);return f});
function part(index,poly,cuts=[]){
 const s=createCanvas(320,320),c=s.getContext('2d');
 const p=pts=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.closePath()};
 p(poly);c.clip();c.drawImage(frames[index],0,0);c.globalCompositeOperation='destination-out';for(const cut of cuts){p(cut);c.fill()}return s
}
function put(c,pic,px,py,x=px,y=py,deg=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(deg*Math.PI/180);c.drawImage(pic,-px,-py);c.restore()
}
const mix=(a,b,u)=>a+(b-a)*u,clamp=u=>Math.max(0,Math.min(1,u)),step=(q,a,b)=>clamp((q-a)/(b-a)),ramp=(q,a,b)=>{const u=step(q,a,b);return u*u*(3-2*u)},hold=(q,a,b,d,e)=>ramp(q,a,b)-ramp(q,d,e);
return {id,frames,part,put,mix,clamp,step,ramp,hold};
}
module.exports={rig,path};
if(require.main===module)(async()=>{
 for(const id of ['ray','coffin','parasol']){
  const {frames}=await rig(id);
  const d=createCanvas(1024,1024),c=d.getContext('2d');
  c.imageSmoothingEnabled=false;
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512+23,(i>>1)*512+23);c.fillStyle='#282a40';c.fillRect(-23,-23,512,512);
   c.drawImage(frames[i],0,0,480,480);c.font='10px monospace';
   for(let x=0;x<=320;x+=20){
    c.fillStyle='#facf9b5b';c.fillRect(x*1.5,0,1,480);c.fillRect(0,x*1.5,480,1);
    c.fillStyle='#eec792';c.fillText(x,x*1.5-7,-7);c.fillText(x,-20,x*1.5+3)
   }
   c.restore()
  }
  fs.writeFileSync(id+'.png',d.toBuffer('image/png'))
 }
})();
