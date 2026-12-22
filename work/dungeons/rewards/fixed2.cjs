// node tests/field-paths.cjs [--json]
// From each entrance, follow every corridor in both directions with the
// actual movement controller. Walk, then repeat at running speed. Do not
// teleport between branches or unlock shortcuts to reach side rooms.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const game={};
game.window=game;
for(const name of ['fields','ends','fields3','fields8','fields13','walk']){
 const file=path.join(process.cwd(),'dungeons',name+'.js');
 vm.runInNewContext(fs.readFileSync(file,'utf8').replace("y<640","y<632").replace("[666,765],[782,777]","[666,765],'fork',[782,777]"),game,{filename:file});
}
const ordinary=['start','exit','landing','lever','find'];
const totals={chapters:[],points:0,corridors:0,walks:0,runs:0};

function build(map,n){
 const coords={...map.nodes},adj=new Map(),positions=new Set();
 const pois=n===1||n===16?ordinary:[...ordinary,'device','chest','coins','patrol'];
 for(const id of pois)assert(coords[id],map.name+' needs '+id);
 for(const i of pois)for(const j of pois)if(i!==j){
   const [x,y]=coords[i],[a,b]=coords[j];
   assert(Math.hypot(a-x,b-y)>=95,map.name+' overlap '+i+' and '+j);
 }
 function add(id){
   const [x,y]=coords[id];
   assert(x>0&&x<1536&&y>0&&y<1024,map.name+' off-map '+id);
   const key=x+','+y;
   assert(!positions.has(key),map.name+' duplicate junction '+key);
   positions.add(key);
   adj.set(id,[]);
 }
 for(const id of Object.keys(coords))add(id);
 let links=0;
 for(const [width,...chain] of map.paths){
   assert(width>0&&chain.length>=2,map.name+' empty corridor');
   let prev;
   for(const point of chain){
     let id=point;
     if(typeof point!=='string'){
       id='bend'+adj.size;
       coords[id]=point;add(id);
     }
     assert(adj.has(id),map.name+' missing '+id);
     if(prev){
       assert(!adj.get(prev).some(edge=>edge.id===id),map.name+' repeated '+prev+' to '+id);
       adj.get(prev).push({id,key:links});
       adj.get(id).push({id:prev,key:links++});
     }
     prev=id;
   }
 }
 return {coords,adj,links,points:pois.length};
}

function traverse(map,n,graph,run){
 const {coords,adj,links}=graph;
 const keys=new Set(),walk=game.FieldWalk({keys,step(){}},{},map,()=>{});
 const {hero}=walk,visited=new Set(),crossed=new Set();
 walk.reset(...coords.start);
 function travel(from,to){
   const [x,y]=coords[to];
   const detail=map.name+' '+from+' to '+to;
   let frames=0;
   while(Math.hypot(x-hero.x,y-hero.y)>3){
     const dx=x-hero.x,dy=y-hero.y;
     keys.clear();
     if(run)keys.add('ShiftLeft');
     // Round the direction to one of eight keyboard vectors.
     if(Math.abs(dx)>(Math.SQRT2-1)*Math.abs(dy))keys.add(dx<0?'KeyA':'KeyD');
     if(Math.abs(dy)>(Math.SQRT2-1)*Math.abs(dx))keys.add(dy<0?'KeyW':'KeyS');
     walk.move(1/60);
     assert(++frames<600,'Blocked at '+[hero.x,hero.y].map(Math.round)+' on '+detail);
   }
   if(n===2&&['find','lower','west','patrol'].includes(to)){
     assert.equal(!!hero.under,to==='find','Incorrect floor on '+detail);
   }
   totals[run?'runs':'walks']++;
 }
 function visit(from){
   visited.add(from);
   for(const {id,key} of adj.get(from)){
     if(crossed.has(key))continue;
     crossed.add(key);
     travel(from,id);
     visit(id);
     travel(id,from);
   }
 }
 visit('start');
 const missed=[...adj.keys()].filter(id=>!visited.has(id));
 assert.equal(missed.length,0,map.name+' disconnected '+missed.join(', '));
 assert.equal(crossed.size,links);
}
for(let n=1;n<=16;n++){
 const map=game.FieldAtlas[n];
 const graph=build(map,n);
 for(const run of [false,true])traverse(map,n,graph,run);
 totals.chapters.push({n,name:map.name,points:graph.points,corridors:graph.links});
 totals.points+=graph.points;
 totals.corridors+=graph.links;
}
assert.equal(totals.walks,totals.corridors*2);
assert.equal(totals.runs,totals.corridors*2);
if(process.argv.includes('--json'))console.log(JSON.stringify(totals,null,2));
else console.log(totals.chapters.length+' maps, '+totals.points+' stops, '+totals.walks+' walks and '+totals.runs+' runs completed.');
