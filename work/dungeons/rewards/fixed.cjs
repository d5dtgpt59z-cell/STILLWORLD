const fs=require('fs'),vm=require('vm'),assert=require('assert');global.FieldAtlas={};global.window=global;global.TrailGrowth={active:()=>[1]};
for(const f of ['fields','ends','fields3','fields8','fields13','walk']) vm.runInThisContext(fs.readFileSync('dungeons/'+f+'.js','utf8').replace('y<640','y<632'));
for(const [num,map] of Object.entries(FieldAtlas)) {
  const nodes=map.nodes,adj=new Map,edges=[],K=['start','exit','device','chest','coins','find','patrol','landing','lever'],names=new Set(Object.keys(nodes));
  if(+num===1||+num===16)K.splice(2,5,'find');for(const id of K)assert(nodes[id],num+' missing '+id);
  let min=1e9,count=0,xyids=new Map;
  function pt(v){let id=typeof v==='string'?v:'*'+count++;if(Array.isArray(v))nodes[id]=v;assert(nodes[id],id+' invalid');const [x,y]=nodes[id];assert(x>=0&&x<=1536&&y>=0&&y<=1024);if(xyids.has(x+','+y))assert.equal(xyids.get(x+','+y),id);xyids.set(x+','+y,id);if(!adj.has(id))adj.set(id,new Set);return id}
  for(const [w,...chain] of map.paths){
    let prev;assert(w>=18);
    for(const v of chain){let id=pt(v);if(prev){assert(!adj.get(prev).has(id));adj.get(prev).add(id);adj.get(id).add(prev);edges.push([prev,id])}prev=id}
  }
  const dis=(i,j)=>Math.hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1]);
  for(let i of K)for(let j of K)if(i!==j)min=Math.min(min,dis(i,j));if(min<95)console.log("warning",num,min);
  function orient(a,b,c){const [x,y]=nodes[a],[X,Y]=nodes[b],[u,v]=nodes[c];return (X-x)*(v-y)-(Y-y)*(u-x)}
  for(let [a,b] of edges)for(let [c,d] of edges){if(a===c||a===d||b===c||b===d)continue;if(orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0)console.log('cross '+JSON.stringify([num,[a,b,c,d].map(q=>[q,nodes[q]])]))}
  let Q=['start'],seen=new Set(Q);for(let id of Q)for(let v of adj.get(id))if(!seen.has(v)){seen.add(v);Q.push(v)}
  assert.equal(seen.size,Object.keys(nodes).length-(+num===2&&map.paths.some(r=>r[0]===86&&r.length===3)?2:0),[num,Array.from(names).filter(v=>!seen.has(v))]);
  let api={keys:new Set,step:()=>{}},run=FieldWalk(api,{},map,()=>{}),score=0;
  for(const [a,b] of edges)for(const [i,j] of [[a,b],[b,a]]){
    const [x,y]=nodes[j];run.reset(...nodes[i]);run.hero.under=+num===2&&run.hero.y<632&&run.hero.y>490;
    for(let step=0;step<300;step++){
      const u=x-run.hero.x,v=y-run.hero.y; if(step===299)console.log('BLOCKED',i,j,nodes[i],nodes[j],run.hero);if(Math.hypot(u,v)<3.5){score++;break}
      api.keys.clear();if(Math.abs(u)>Math.abs(v)*.414)api.keys.add(u>0?'KeyD':'KeyA');if(Math.abs(v)>Math.abs(u)*.414)api.keys.add(v>0?'KeyS':'KeyW');run.move(1/60)
    }
  }
  assert.equal(score,edges.length*2);
  console.log(num,map.name,'points',adj.size,'links',edges.length,'loops',edges.length-adj.size+1,'minSep',Math.round(min),'movement',score)
}
