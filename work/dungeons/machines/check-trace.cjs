const {resolve}=require('node:path'),assert=require('node:assert/strict');
global.window=global;FieldAtlas={};
require(resolve('dungeons/fields13.js'));require(resolve('dungeons/walk.js'));
const report=[];
for(const [ch,map]of Object.entries(FieldAtlas)){
 const coords=q=>typeof q==='string'?map.nodes[q]:q;
 const seen=new Set(['start']),list=[],links={};
 let min=1e6,critical=[],walks=0,turns=0,dist=0;
 const poi='start exit device chest coins find patrol lever landing'.split(' ');
 for(const [i,k]of poi.entries()){
  for(const n of poi.slice(i+1)){
    const [x,y]=coords(k),[a,b]=coords(n);
    const d=Math.hypot(x-a,y-b);if(d<min){min=d;critical=[k,n]}
  }
 }
 assert(min>95,critical);
 const api={keys:new Set(),step(){}};
 const walk=FieldWalk(api,{},map,()=>{});
 const h=walk.hero;
 for(const [w,...chain]of map.paths){
  const named=chain.filter(p=>typeof p==='string');
  assert(named.length,'Disconnected trace');
  for(const n of named)links[n]=[...(links[n]||[]),...named];
  const path=chain.map(coords);
  for(const [x,y]of path)assert(x>0&&x<1536&&y>0&&y<1024);
  for(const pts of [path,path.slice().reverse()]){
    walk.reset(...pts[0]);
    for(const [tx,ty]of pts.slice(1)){
     for(let j=0;j<400;j++){
       api.keys.clear();
       const dx=tx-h.x,dy=ty-h.y;
       if(Math.hypot(dx,dy)<2.5)break;
       if(Math.abs(dx)>1.7)api.keys.add(dx<0?'KeyA':'KeyD');
       if(Math.abs(dy)>1.7)api.keys.add(dy<0?'KeyW':'KeyS');
       api.keys.add('ShiftLeft');walk.move(.01);
       assert(j<399,JSON.stringify({ch,tx,ty,x:h.x,y:h.y}));turns++
     }
     walks++
    }
    dist+=h.distance
  }
 }
 for(const n of seen)for(const k of links[n])seen.add(k);
 assert.deepEqual([...seen].sort(),Object.keys(map.nodes).sort());
 report.push({ch,stops:poi.length,min:Math.round(min*10)/10,critical,junctions:seen.size,walks,turns,dist:Math.round(dist),corridors:map.paths.length});
}
console.log(JSON.stringify(report,null,2));
