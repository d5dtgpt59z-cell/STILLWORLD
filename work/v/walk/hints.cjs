const fs=require('fs'),vm=require('vm'),scope={TideUI:{}};scope.window=scope;
vm.runInNewContext(fs.readFileSync('crossing/games.js','utf8'),scope);
const {CrossingGames}=scope;
const specs={
 ballast:[0,0,0,0],splice:[1,2,0],twins:[-2,1],press:[],gears:[2,1,1],load:[]
};
function attempt(id,initial,keys){
 let goal=null,b={work:{[id]:initial.slice()}};
 let g=CrossingGames({keys:new Set(),live(){},fx(){},checkpoint(){},ok:key=>key==='KeyE'},b,solved=>goal=solved);
 g.open(id);
 for(const step of keys){if(!g.active())break;g.key('Key'+step)}
 return goal===id?null:b.work[id]
}
for(const id of Object.keys(specs)){
 const queue=[specs[id]],seen=new Set(),bad=[];
 const paths={ballast:['E','DE','DDE','DDDE'],splice:['EDE','EDDE','DEDE'],gears:['E','DE','DDE'],twins:['W','S','DW','DS'],press:['E','DE','DDE'],load:['E','DE','DDE']}[id];
 for(const a of queue){
  if(seen.has(a.join()))continue;
  seen.add(a.join());
  const result=attempt(id,a,id==='twins'?'R'.repeat(15)+'E':'RE'.repeat(16));
  if(result)bad.push([a,result]);
  for(const route of paths){const b=attempt(id,a,route);if(b)queue.push(b)}
 }
 console.log(id,seen.size,'positions',bad.length,'failures',JSON.stringify(bad.slice(0,3)));
}
