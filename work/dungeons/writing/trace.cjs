const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
global.FieldAtlas={}
require(path.resolve('dungeons/fields3.js'))
const between=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ids='start exit device chest coins find patrol lever landing'.split(' ');
for(const [i,m] of Object.entries(FieldAtlas)){
 let named={},nodes={},edges=[],id=0,min=Infinity,svg='';
 const pt=v=>{let n=typeof v==='string'?v:'#'+id++,p=typeof v==='string'?m.nodes[v]:v;assert(p,n);nodes[n]=p;
 assert(p[0]>=0&&p[0]<1536&&p[1]>=0&&p[1]<1024);
 if(named[p])assert.equal(named[p],n,'unnamed duplicate '+p);
 named[p]=n;
 return n}
 for(const [w,...chain] of m.paths){
  let ids=chain.map(pt)
  assert(w>=30&&w<=100&&ids.length>=2)
  for(let j=1;j<ids.length;j++)edges.push([ids[j-1],ids[j]])
  const rule=' points="'+ids.map(n=>nodes[n]).join(' ')+'" stroke-linecap="round" stroke-linejoin="round" fill="none"'
  svg+='<polyline'+rule+' stroke="#00ff8899" stroke-width="'+w+'"/><polyline'+rule+' stroke="black" stroke-width="2"/>'
 }
 const connected=new Set(['start']);
 for(const n of connected) for(const [a,b]of edges){if(a===n)connected.add(b);if(b===n)connected.add(a)}
 for (const n of [...Object.keys(m.nodes),...ids,...Object.keys(nodes)])assert(connected.has(n),'unreachable '+n+' chapter '+i)
 for (const [a,b] of edges)for(const [c,d] of edges){
  const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
  const opposite=(a,b,c,d)=>cross(nodes[a],nodes[b],nodes[c])*cross(nodes[a],nodes[b],nodes[d])<0
  if(opposite(a,b,c,d)&&opposite(c,d,a,b))console.log('Unlinked crossing',i,a,b,c,d)
 }
 assert(edges.length+1>connected.size,'No loop')
 for (const n of ids){
  for(const j of ids)if(j!==n)min=Math.min(min,between(nodes[n],nodes[j]))
  const [x,y]=nodes[n]
  svg+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="gold" stroke="black"/><text x="'+x+'" y="'+(y-9)+'" text-anchor="middle" fill="white" stroke="black" stroke-width="4" paint-order="stroke" style="font:bold 16px sans-serif">'+n+'</text>'
 }
 assert(min>95)
 console.log(i,'POI clearance',Math.round(min),'nodes',connected.size,'edges',edges.length,'loops',edges.length+1-connected.size)
 fs.writeFileSync(__dirname+'/trace'+i+'.html','<meta charset="utf-8"><style>body{margin:0;background:url(../../../outputs/STILLWORLD-First-Light/assets/path'+i+'.png) no-repeat}</style><svg width="1536" height="1024">'+svg+'</svg>')
}
