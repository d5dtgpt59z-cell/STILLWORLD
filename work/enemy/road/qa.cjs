const {rig,path}=require('./prep.cjs'),{createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
global.window={};require(path+'combat/road-poses.js');
(async()=>{for(const id of process.argv.slice(2)){
 const r=await rig(id),draw=window.RoadPoses(r),w=358,h=340;
 const d=createCanvas(w*4,h*5),g=d.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#403335';g.fillRect(0,0,d.width,d.height);
 const list=[-3,-2,-1,0, -.59,-.44,-.36,-.28, -.214,-.159,-.086,0,.095,.18,.27,.36, 0,.21,.30,.29];
 let cost=0;
 for(let i=0;i<list.length;i++){
  const t=Math.max(0,i*.273),q=list[i],move=i<4||i>=16?'':{coffin:'march',parasol:'curtain',ray:'glare'}[id],hurt=i===16||i===17?q:-1,fall=i===18||i===19?q:-1;
  g.save();g.translate(w*(i%4)+20,h*(i>>2)+10);g.beginPath();g.rect(-20,-10,w,h);g.clip();
  g.fillStyle=i%2?'#332c3e':'#3d3446';g.fillRect(-20,-10,w,h);g.fillStyle='#7a5d45';g.fillRect(0,305,320,2);
  const start=performance.now(),p=draw(g,{t,move,q,hurt,fall});
  cost+=performance.now()-start;
  if(process.env.EYE){g.fillStyle='#00ff00';g.fillRect(p.eye[0]-2,p.eye[1]-2,4,4)}
  g.fillStyle='white';g.font='12px monospace';g.fillText(''+i+' '+q,-8,10);
  g.restore()
 }
 console.log(id,cost/list.length);
 fs.writeFileSync('test-'+id+'.png',d.toBuffer('image/png'));
}})();
