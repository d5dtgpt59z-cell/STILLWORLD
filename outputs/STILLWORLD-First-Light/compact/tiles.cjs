// Convert master artwork to an indexed 8x8 terrain layer and a packed atlas
// of exceptional tiles. Shared terrain uses a local palette. Never add a
// separate full-size backdrop to the distribution.
'use strict';
const path=require('node:path'), fs=require('node:fs'), z=require('node:zlib');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'), work=path.resolve(root,'../../work');
const sharp=require(require.resolve('sharp',{paths:[root,work]}));
const regions=require('./regions.cjs');
const cache=path.join(work,'compact/terrain');
const hash=data=>createHash('sha256').update(data).digest('hex');
const deflate=b=>z.deflateSync(b,{level:9}).toString('base64');
const area=64;
async function source(id,file){
 const src=fs.readFileSync(path.join(root,file)),meta=await sharp(src).metadata();
 let {width:w,height:h}=meta;
 let input=sharp(src);
 // The 3x3 mechanism studies have only one in-game crop, in the NE.
 // Leave the other eight studies in the master file, outside the game.
 const panel=/^deep\d+$/.test(id);
 if(panel){
   const left=Math.floor(2*w/3+5),top=5;
   w=Math.round(w/3-10); h=Math.round(h/3-10);
   input=input.extract({left,top,width:w,height:h});
 }
 const close=/^(path[0-9]+|bay|bayAfter|district|works)$/.test(id);
 const span=w<1000||close?8:12,cols=Math.ceil(w/span),rows=Math.ceil(h/span);
 const width=cols*8,height=rows*8;
 // Fill the last tile by extending its outside edge. Resizing the
 // whole map to a multiple of eight displaces the art by half a pixel.
 const native=span===8;
 if(native){
   if(width!==w||height!==h)input=input.extend({right:width-w,bottom:height-h,extendWith:'copy'});
 }else input=input.resize(width,height,{fit:'fill'});
 const pixels=await input.removeAlpha().toColourspace('srgb').raw().toBuffer();
 if(pixels.length!==width*height*3)throw Error('Expected RGB '+id);
 return {id,panel,native,w,h,cols,rows,width,height,pixels}
}

// Collect texture examples independently of lighting. Keeping brightness
// separate allows the same tile to sit in sunlight, shadow or a new era.
function analyze(map){
 const {pixels:px,width:w,rows,cols}=map,count=cols*rows;
 const tone=new Uint8Array(count*3),texture=new Int16Array(count*area),err=new Float32Array(count);
 for(let i=0;i<count;i++){
   const start=24*((i/cols|0)*w+i%cols);
   let red=0,green=0,blue=0;
   for(let y=0;y<8;y++)for(let p=start+y*w*3,j=0;j<8;j++,p+=3){
     red+=px[p];green+=px[p+1];blue+=px[p+2];
   }
   const r=tone[i*3]=Math.round(red/64),g=tone[i*3+1]=Math.round(green/64),b=tone[i*3+2]=Math.round(blue/64);
   let chroma=0,power=0;
   for(let y=0;y<8;y++)for(let p=start+y*w*3,j=0;j<8;j++,p+=3){
     const u=px[p]-r,v=px[p+1]-g,q=px[p+2]-b;
     const l=texture[i*64+y*8+j]=Math.round((u+2*v+q)/4);
     chroma+=(u-l)**2+2*(v-l)**2+(q-l)**2;power+=l*l;
   }
   err[i]=chroma/256;
   if(power/64>1900)err[i]=Infinity;
 }
 return Object.assign(map,{tone,texture,err})
}

// Binary splits on the strongest differences within candidate tiles. Each
// leaf represents a repeated grain, edge or course of stone in this region.
function train(maps){
 const patterns=new Int8Array(256*64);
 const all=[];
 for(const m of maps)for(let i=0;i<m.err.length;i++)if(m.err[i]<280)all.push({x:m.texture,a:i*64});
 let top=0;
 function split(set,depth){
   const mean=new Float64Array(64);
   for(const {x,a} of set)for(let j=0;j<64;j++)mean[j]+=x[a+j];
   for(let j=0;j<64;j++)mean[j]/=set.length;
   if(depth===8||set.length<10||(depth===7&&top===254)){
     const code=top++;
     for(let j=0;j<64;j++)patterns[64*code+j]=Math.max(-127,Math.min(127,Math.round(mean[j]*1.23)));
     return code;
   }
   // Two iterations of two-means, seeded by the most variable axis.
   let axis=0,best=-1;
   for(let j=0;j<64;j+=3){
     let s=0;
     for(let i=0;i<set.length;i+=3){const t=set[i];s+=(t.x[t.a+j]-mean[j])**2}
     if(s>best){best=s;axis=j}
   }
   const v=new Float32Array(64);
   v[axis]=1;
   let cut=mean[axis],lo,hi;
   for(let iteration=0;iteration<3;iteration++){
     lo=[];hi=[];
     const a1=new Float64Array(64),a2=new Float64Array(64);
     for(const t of set){
       let dot=0;
       for(let j=0;j<64;j++)dot+=v[j]*t.x[t.a+j];
       const lower=dot<=cut,acc=lower?a1:a2;
       (lower?lo:hi).push(t);
       for(let j=0;j<64;j++)acc[j]+=t.x[t.a+j];
     }
     if(!lo.length||!hi.length)return split(set,8);
     if(iteration===2)break;
     cut=0;
     for(let j=0;j<64;j++){
       const a=a1[j]/lo.length,b=a2[j]/hi.length;
       v[j]=b-a;cut+=.5*(b*b-a*a)
     }
   }
   return {v,cut,lo:split(lo,depth+1),hi:split(hi,depth+1)}
 }
 if(!all.length)throw Error('No low-contrast terrain samples');
 const tree=split(all,0);
 return {patterns,top,tree}
}

async function encode(map,bank){
 const {w,h,cols,rows,width,pixels,tone,texture,err,panel,id}=map;
 const cells=cols*rows,local=[],counts=Array(bank.top).fill(0);
 const program=[];
 for(let i=0;i<cells;i++){
   let node=bank.tree;
   const a=i*64;
   while(typeof node!=='number'){
     let s=0;
     for(let j=0;j<64;j++)s+=texture[a+j]*node.v[j];
     node=s<=node.cut?node.lo:node.hi
   }
   let dist=0,peak=0;
   for(let j=0;j<64;j++){
     const d=texture[a+j]-bank.patterns[node*64+j];
     dist+=d*d;peak=Math.max(peak,Math.abs(d))
   }
   // Never replace lettering, a high-contrast silhouette or a coloured
   // boundary with plain terrain. Those get a private full-colour tile.
   if(peak<=62&&err[i]+dist/64<=318){
     program.push(node+1,tone[i*3],tone[i*3+1],tone[i*3+2]);
     counts[node]++;
   }else{
     program.push(0);local.push(i)
   }
 }
 const stride=128,lines=Math.max(1,Math.ceil(local.length/stride));
 const data=Buffer.alloc(stride*lines*64*3);
 // Pack only the exceptional tiles. Their position is the rank of the zero
 // in the map stream, so contiguous landmarks cost one tag per tile.
 for(let k=0;k<local.length;k++){
   const i=local[k],u=24*((i/cols|0)*width+i%cols),v=24*((k/stride|0)*stride*8+k%stride);
   for(let y=0;y<8;y++)pixels.copy(data,v+y*stride*24,u+y*width*3,u+y*width*3+24)
 }
 const codec=await sharp(data,{raw:{width:stride*8,height:lines*8,channels:3}})
   .avif({quality:/^path|^(bay|bayAfter|district|works)$/.test(id)?41:44,chromaSubsampling:'4:4:4',effort:4}).toBuffer();
 const page={w,h,cols,rows,panel,native:map.native,region:regions[id],map:deflate(Buffer.from(program)),art:'data:image/avif;base64,'+codec.toString('base64')};
 return {id,page,counts,unique:local.length,shared:cells-local.length};
}

module.exports=async function tiles(files,report=()=>{}){
 fs.mkdirSync(cache,{recursive:true});
 const groups={};
 for(const [id,r] of Object.entries(regions))if(files[id])(groups[r]??=[]).push(id);
 const revision=hash(fs.readFileSync(__filename))+JSON.stringify(sharp.versions);
 const banks={},pages={},stats={};
 for(const [name,ids] of Object.entries(groups)){
   const tag=hash([revision,name,...ids.flatMap(id=>[id,hash(fs.readFileSync(path.join(root,files[id])))])].join('|'));
   const f=path.join(cache,tag+'.json');
   if(!fs.existsSync(f)){
     const maps=await Promise.all(ids.map(async id=>analyze(await source(id,files[id]))));
     const bank=train(maps);
     const rows=await Promise.all(maps.map(m=>encode(m,bank)));
     const tmp=f+'.'+process.pid;
     fs.writeFileSync(tmp,JSON.stringify({bank:deflate(bank.patterns),rows}));fs.renameSync(tmp,f);
   }
   const {bank,rows}=JSON.parse(fs.readFileSync(f));
   banks[name]=bank;
   const usage=rows[0].counts.map((_,i)=>rows.filter(row=>row.counts[i]).length);
   for(const {id,page,counts,unique,shared} of rows){
     pages[id]=page;
     stats[id]={region:name,unique,shared,crossMap:counts.reduce((s,n,i)=>s+(usage[i]>1?n:0),0),bytes:page.art.length+page.map.length}
   }
   report(name,ids.map(id=>stats[id]))
 }
 return {banks,pages,stats}
};
