global.window=global;const root='../../../outputs/STILLWORLD-First-Light/neighborhoods/';
for(let k of ['harbor','streets','interiors'])require(root+k+'.js');
for(let id of 'bay bayAfter stores mill post music inn autumn morning snow abbey port city cityAfter forest forestAfter forge'.split(' ')){
 let r=(id.startsWith("bay")?TownHarbor:'stores mill post music inn'.split(' ').includes(id)?TownInside:TownStreet)(id,{}),n=+process.argv[2]||2;const W=Math.ceil(r.width/n),H=Math.ceil(r.height/n),a=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)a[y*W+x]=+r.open(x*n,y*n);
 let groups=[];for(let j=0;j<a.length;j++)if(a[j]){const q=[j];a[j]=0;
 let xl=5000,yl=5000,xr=0,yb=0;
 for(let i=0;i<q.length;i++){
 let x=q[i]%W*n,y=Math.floor(q[i]/W)*n;xl=Math.min(x,xl);xr=Math.max(x,xr);yl=Math.min(y,yl);yb=Math.max(y,yb);
 for(const step of [1,-1,W,-W]){let k=q[i]+step;if(a[k]){a[k]=0;q.push(k)}}}
 groups.push([q.length,xl,yl,xr,yb,Object.entries(r.stops).filter(([k,[x,y]])=>q.includes(Math.round(y/n)*W+Math.round(x/n))).map(s=>s[0])])}
 const bad=Object.entries(r.stops).filter(([k,[x,y]])=>!r.open(x,y));
 if(bad.length||groups.length>1||groups[0][5].length<6)console.log(id,groups,bad);else console.log(id,'reachable',groups[0][0])
}
