// Movement is measured at the feet. A player and a patrol can overlap
// on screen without occupying the same level on the Lantern Grove bridge.
const assert=require('node:assert/strict');
global.window=global;
require('../roaming.js');
for(const fps of [20,60,120]){
 const foe={slot:'groveWild1',kind:'ray',x:0,y:0,range:100};
 const pack=FieldPursuit((x,y)=>x<46||x>54);
 function run(seconds,x,y=0,below=false){
   for(let i=0;i<Math.round(seconds*fps);i++){
     const hit=pack.step(1/fps,{x,y},[foe],below);
     if(hit)return hit
   }
 }
 assert(!run(3,80));assert.equal(pack.position(foe).x,0);
 assert(!run(2,1,0,true));
 assert(!run(.65,0,90));assert(pack.position(foe).y>10);
 assert(!run(2,0,240));assert.equal(pack.position(foe).y,0);
 assert(run(2,0,70));
 pack.retreat();assert(!run(3,0,70));
 pack.reset();assert(!run(.2,0));assert(run(.4,0));
 pack.retreat();assert(!run(5,0));assert(!run(1,140));assert(run(.1,2));
 console.log(fps,'fps: cover, separate levels, dodge, return, contact and regroup passed')
}
