const fs=require('fs'),vm=require('vm'),scope={TideActors:{stepDistance:()=>15},TrailGrowth:{active:()=>[0,1,2]}};scope.window=scope;
for(const file of ['crossing/rooms.js','grove/walk.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),scope);
let id=0,room,keys=new Set();
const walk=scope.TrailWalk({keys,step(){},checkpoint(){}},{},()=>room,()=>room.scale||1);
const posts=()=>[...room.stops,...(room.mobs||[])];
function report(){
 const {x,y}=walk.hero;
 let near=null,limit=1;
 for(const [tag,a,b,r] of posts()){
  const d=Math.hypot(x-a,y-b)/r;
  if(d<limit){limit=d;near=tag}
 }
 console.log(JSON.stringify({mode:'walk',detail:{room:id,x,y,near,monsters:[],targets:posts().map(q=>q.slice(0,3)),progress:{quiet:true,warn:true}},flags:{broken:true},growth:{grants:{freight:55}}}))
}
require('readline').createInterface({input:process.stdin}).on('line',line=>{
 const e=JSON.parse(line);
 if(e[0]==='in'){
  id=e[2];room=scope.CrossingRooms[e[1]][id];walk.reset(...e.slice(3));
 }else{
   keys.clear();for(const k of e[1])keys.add(k);
   for(let i=0;i<e[0];i++)walk.move(.05)
 }
 report();
})
