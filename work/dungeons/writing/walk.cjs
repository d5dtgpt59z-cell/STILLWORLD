const path=require('node:path'),assert=require('node:assert/strict')
global.window=global;require(path.resolve('dungeons/fields.js'));require(path.resolve('dungeons/fields3.js'));require(path.resolve('dungeons/walk.js'));
const keys=new Set(),api={keys,step(){}},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
for (let i=3;i<=7;i++){
 const m=FieldAtlas[i];if(!m)continue
 const point=n=>Array.isArray(n)?n:m.nodes[n]
 const w=FieldWalk(api,{},m,()=>{})
 let total=0
 function tick(dst,run){
  for(let j=0;j<300;j++){
   keys.clear()
   const dx=dst[0]-w.hero.x,dy=dst[1]-w.hero.y
   if(Math.hypot(dx,dy)<=6){total++;return}
   if(Math.abs(dx)>3)keys.add(dx>0?'KeyD':'KeyA')
   if(Math.abs(dy)>3)keys.add(dy>0?'KeyS':'KeyW')
   if(run&&Math.hypot(dx,dy)>18)keys.add('ShiftLeft')
   w.move(1/40)
  }
  throw Error(i+' cannot reach '+dst+' from '+[w.hero.x,w.hero.y])
 }
 let width=100,span=0
 for (const [v,...chain] of m.paths){
  width=Math.min(width,v)
  for(let j=1;j<chain.length;j++)span+=dist(point(chain[j-1]),point(chain[j]))
  for(const run of [false,true]){
   for (const route of [chain,chain.slice().reverse()]){
    w.reset(...point(route[0]))
    for(const n of route.slice(1))tick(point(n),run)
   }
  }
 }
 console.log('Chapter',i,Math.round(span),'floor px, minimum',width,total,'walkway checks')
}
