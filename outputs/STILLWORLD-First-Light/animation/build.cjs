// Bake authored poses once. The browser loads only the finished PNGs and
// the same frame offsets. All scissors and joint positions use source pixels.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {width:W,height:H,columns:C,clips,count}=require('../combat/cels.js');
const args=process.argv.slice(2), names=args.filter(x=>!x.startsWith('--'));
const dest=args.find(x=>x.startsWith('--proof='))?.slice(8);
const assets=path.resolve(__dirname,'../assets');
// A cuff rotating away from a silhouette occasionally exposes a few
// isolated source pixels. Keep intentional disconnected palm sparks.
function clean(c,palm,keep=()=>false){
 const image=c.getImageData(0,0,W,H),d=image.data;
 const done=new Uint8Array(W*H);
 for(let p=0;p<done.length;p++){
   if(done[p]||d[p*4+3]<60)continue;
   const block=[p];done[p]=1;
   for(let k=0;k<block.length;k++){
     const m=block[k];
     for(const j of [m-W-1,m-W,m-W+1,m-1,m+1,m+W-1,m+W,m+W+1]){
       if(done[j]||d[j*4+3]<60)continue;
       done[j]=1;block.push(j)
     }
   }
   if(block.length<24&&!palm&&!keep(p%W-16,Math.floor(p/W)-24))for(const j of block)d[j*4+3]=0
 }
 c.putImageData(image,0,0)
}
async function build(id){
 if(!['venn','sable','pip','morrow','orrik','vesper','noll','hush'].includes(id))throw Error('Unknown actor '+id);
 const sheet=await loadImage(path.join(assets,id+'.png'));
 const draw=require('./'+id+'.cjs')({sheet,createCanvas});
 const atlas=createCanvas(W*C,H*Math.ceil(count/C)),out=atlas.getContext('2d');
 const hashes=new Set(),report={};
 if(dest)fs.mkdirSync(dest,{recursive:true});
 for(const [name,{first,n}] of Object.entries(clips)){
   const proof=dest?createCanvas(W*Math.min(n,6),H*Math.ceil(n/6)):null;
   const g=proof?.getContext('2d'),frames=new Set();
   if(g){g.fillStyle='#242039';g.fillRect(0,0,proof.width,proof.height)}
   for(let i=0;i<n;i++){
     const cell=createCanvas(W,H),c=cell.getContext('2d');
     c.imageSmoothingEnabled=false;c.translate(16,24);c.save();draw(c,name,i,n);c.restore();
     c.resetTransform();
     if(id==='venn')clean(c,(name==='attack'||name==='skill')&&i===8);
     if(id==='vesper')clean(c,false,(x,y)=>{
       if(name==='tonic')return y<25;
       if(name==='idle')return x>79&&x<95&&y>73&&y<90;
       return (name==='attack'||name==='skill')&&i>=7&&i<=10&&x<74
     });
     const pixels=c.getImageData(0,0,W,H).data;
     let area=0,edge=0;
     for(let p=3;p<pixels.length;p+=4){
       if(pixels[p]<35)continue;
       const xy=p>>2,x=xy%W,y=Math.floor(xy/W);
       area++;
       if(!x||x===W-1||!y||y===H-1)edge++
     }
     if(area<600)throw Error(id+' missing '+name+' '+i);
     if(edge)throw Error([id,name,i,edge+' pixels against frame boundary'].join(' '));
     const hash=crypto.createHash('sha256').update(pixels).digest('hex');
     hashes.add(hash);frames.add(hash);
     const index=first+i;
     out.drawImage(cell,index%C*W,Math.floor(index/C)*H);
     if(g){
       const x=i%6*W,y=Math.floor(i/6)*H;
       g.fillStyle='#463958';g.fillRect(x,y+158,W-1,1);
       g.drawImage(cell,x,y);g.fillStyle='#ffe6b1';g.font='12px monospace';g.fillText(''+i,x+5,y+16)
     }
   }
   report[name]=frames.size;
   if(dest)fs.writeFileSync(path.join(dest,id+'-'+name+'.png'),proof.toBuffer('image/png'))
 }
 const data=atlas.toBuffer('image/png');
 fs.writeFileSync(path.join(dest||assets,id+'Motion.png'),data);
 console.log(id, count+' frames, '+hashes.size+' unique, '+Math.round(data.length/1024)+' KiB',JSON.stringify(report))
}
(async()=>{for(const id of names.length?names:['venn','sable','pip','morrow','orrik','vesper','noll','hush'])await build(id)})().catch(e=>{console.error(e);process.exitCode=1});
