const {rig,path}=require('./prep.cjs'),{createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
global.window={};require(path+'combat/road-poses.js');
(async()=>{for(const id of process.argv.slice(2)){
 const r=await rig(id),w=684,h=684;
 const d=createCanvas(w*2,h*2),g=d.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#201628';g.fillRect(0,0,d.width,d.height);
 const color=['#55d9ee','#ff4057','#fcd244','#7eee56','#4daf5e'];let k=0;
 function loc(i){
  g.translate(w*(i%2)+30,h*(i>>1)+30);g.scale(2,2)
 }
 for(let i=0;i<4;i++){g.save();loc(i);g.drawImage(r.frames[i],0,0);g.restore()}
 const orig=r.part;r.part=(i,p,...args)=>{
    if(!args.length){
      g.save();loc(i);
      g.fillStyle=color[k]+'55';g.strokeStyle=color[k];g.lineWidth=.7;
      g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();g.stroke();g.fill();g.restore();
      k++;
    }else k=0;
    return orig(i,p,...args)
 };
 window.RoadPoses(r);
 for(let i=0;i<4;i++){
  g.save();loc(i);
  for(let v=0;v<=320;v+=10){
   g.fillStyle=v%20===0?'#f3ede558':'#f2e5dc20';g.fillRect(v,0,.5,320);g.fillRect(0,v,320,.5);
   if(v%20===0){g.fillStyle='#fdede2';g.font='7px monospace';g.fillText(v,v-4,-4);g.fillText(v,-14,v+2)}
  }
  g.restore();
 }
 fs.writeFileSync('g-'+id+'.png',d.toBuffer('image/png'));
}})();
