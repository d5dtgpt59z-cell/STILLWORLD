const assert=require('assert').strict,path=require('path')
global.window=global;
require('../../../outputs/STILLWORLD-First-Light/neighborhoods/terraces.js')
for(let v of ['rill','sky','pilgrim']){
  const {width,height,open,stops}=TownTerrace(v,{}),n=4,seen=new Set(),Q=[[...stops.west.slice(0,2).map(x=>n*Math.round(x/n))]];
  for(let i=0;i<Q.length;i++){
    const [x,y]=Q[i],k=y*width+x;
    if(seen.has(k)||!open(x,y))continue;
    seen.add(k);Q.push([x+n,y],[x-n,y],[x,y+n],[x,y-n])
  }
  let cells=0;for(let y=0;y<height;y+=n)for(let x=0;x<width;x+=n)if(open(x,y))cells++
  for(let [id,[x,y,r]] of Object.entries(stops)){
    assert(open(x,y),id);assert(seen.has(n*Math.round(y/n)*width+n*Math.round(x/n)),id);
    for(let [k,[a,b,p]] of Object.entries(stops))if(k!==id)assert(Math.hypot(x-a,y-b)>r+p,id+' '+k)
  }
  console.log(v,{cells,walkable:seen.size,stops:Object.keys(stops).length});assert.equal(cells,seen.size)
}
