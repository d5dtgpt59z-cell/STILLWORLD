const {rig,path}=require('./prep.cjs'),{createCanvas}=require('@napi-rs/canvas'),fs=require('fs');global.window={};require(path+'combat/road-poses.js');
(async()=>{for(let id of ['parasol','coffin','ray']){
 const r=await rig(id);
 const f=r.part;
 let j=0;
 r.part=(i,...a)=>{const o=f(i,...a);if(!j&&(i===1||i===3)){
  const d=createCanvas(320,320),g=d.getContext('2d');g.fillStyle='#342b54';g.fillRect(0,0,320,320);g.drawImage(o,0,0);fs.writeFileSync(id+i+'.png',d.toBuffer('image/png'))
 }if(a.length===2)j=0;else j++;return o};
 window.RoadPoses(r)
}})()
