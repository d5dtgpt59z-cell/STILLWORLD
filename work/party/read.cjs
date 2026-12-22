const sharp=require('sharp'),fs=require('node:fs');
const sizes={faces:[3,2],model:[3,1],walk:[3,3],battle:[4,2],contact:[3,2]};
// Search each approximate split for a clear lane, weighting the opacity sum above distance.
function split(a,n){
  const k=[0],costs=[];
  const p=a.length/n;
  for(let j=1;j<n;j++){
    const mark=Math.round(p*j);
    let best=1e10,m=mark;
    for(let i=mark-Math.floor(.34*p);i<mark+.34*p;i++){
      const cost=a[i]+a[i-1]+.1*(a[i+1]+a[i-2])+.0002*Math.abs(i-mark);
      if(cost<best){m=i;best=cost}
    }
    k.push(m);costs.push(Math.round(best));
  } k.push(a.length);
  return [k,costs];
}
async function load(file,mode) {
 const {data,info:{width:W,height:H}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const [cols,rows]=sizes[mode];
 const ybins=new Float64Array(H);
 const alpha=new Uint8Array(W*H);
 for(let i=0;i<alpha.length;i++){
   const a=data[i*4+3], v=a<=58?0:a>=230?255:Math.round((a-58)*255/172);
   alpha[i]=v;data[i*4+3]=v;
   if(v>72)ybins[Math.floor(i/W)]+=v/255;
 }
 const [ys,ycost]=split(ybins,rows), cells=[], cuts=[],costs=[];
 for(let r=0;r<rows;r++) {
   const y1=ys[r],y2=ys[r+1];
   const bins=new Float64Array(W);
   for(let y=y1;y<y2;y++)for(let x=0;x<W;x++){
    let a=alpha[y*W+x];if(a>72)bins[x]+=a/255;
   }
   let [xs,cost]=split(bins,cols);
   cuts.push(xs);costs.push(cost);
   for(let j=0;j<cols;j++){
    let xmin=W,xmax=-1,ymin=H,ymax=-1;
    const x1=xs[j],x2=xs[j+1];
    const mask=new Uint8Array((x2-x1)*(y2-y1));
    const width=x2-x1,height=y2-y1;
    const raw=Buffer.alloc(width*height*4);
    for(let y=0;y<height;y++)data.copy(raw,y*width*4,((y+y1)*W+x1)*4,((y+y1)*W+x2)*4);
    // Ignore tiny isolated alpha flecks when finding each sprite's bounding box.
    const seen=new Uint8Array(width*height),q=new Int32Array(seen.length);
    let groups=[];
    for(let i=0;i<seen.length;i++){
      if(seen[i]||raw[4*i+3]<14)continue;
      let a=0,b=1;
      seen[i]=1;q[0]=i;
      let l=width,t=height,rr=0,bb=0,energy=0;
      while(a<b){
        const m=q[a++],x=m%width,y=Math.floor(m/width);
        energy+=raw[m*4+3];
        if(x<l)l=x;if(x>rr)rr=x;if(y<t)t=y;if(y>bb)bb=y;
        for(let u=Math.max(0,y-1);u<=Math.min(height-1,y+1);u++)for(let v=Math.max(0,x-1);v<=Math.min(width-1,x+1);v++){
          const n=u*width+v;if(seen[n]||raw[4*n+3]<14)continue;
          seen[n]=1;q[b++]=n;
        }
      }
      if(energy/255>8){groups.push([l,t,rr,bb,b]);xmin=Math.min(xmin,l);xmax=Math.max(xmax,rr);ymin=Math.min(ymin,t);ymax=Math.max(ymax,bb);}
      else for(let z=0;z<b;z++)raw[q[z]*4+3]=0;
    }
    if(xmax<0)throw new Error(file+' blank frame '+cells.length);
    const rec={left:xmin,top:ymin,width:xmax-xmin+1,height:ymax-ymin+1};
    const cut=await sharp(raw,{raw:{width,height,channels:4}}).extract(rec).png({compressionLevel:1}).toBuffer();
    cells.push({buf:cut,w:rec.width,h:rec.height,groups:groups.length,x:x1+xmin,y:y1+ymin});
   }
 }
 return {cells,ys,ycost,cuts,costs,W,H};
}
module.exports={load,sizes};
if(require.main===module)(async()=>{
for(const f of fs.globSync('raw/*/*.png').concat(fs.existsSync('raw/contact.png')?['raw/contact.png']:[])){
 const mode=f.split('/').pop().split('.')[0];if(!sizes[mode])continue;
 const v=await load(f,mode);
 const risk=Math.max(0,...v.ycost,...v.costs.flat());
 console.log(f.replace(/raw\/|\.png/g,''),v.cells.map(c=>c.w+'x'+c.h).join(' '),risk?'CHECK '+JSON.stringify([v.ys,v.ycost,v.cuts,v.costs]):'');
}
})();
