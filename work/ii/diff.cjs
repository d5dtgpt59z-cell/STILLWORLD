const fs=require('node:fs'), {createCanvas,loadImage}=require('@napi-rs/canvas'),assert=require('node:assert/strict'),hash=x=>require('crypto').createHash('sha256').update(x).digest('hex');
(async()=>{
 const d='../../work/ii/';
 const old=fs.readFileSync(d+'before-moss.html'),game=fs.readFileSync('../STILLWORLD-First-Light.html');
 const before=fs.readFileSync(d+'before-moss.png'),after=fs.readFileSync('assets/keepers.png');
 const a=Buffer.from(before.toString('base64')),b=Buffer.from(after.toString('base64')),start=old.indexOf(a);
 assert(start>0);
 assert(game.equals(Buffer.concat([old.subarray(0,start),b,old.subarray(start+a.length)])));
 const get=async data=>{
   const pic=await loadImage(data);assert(pic.width===2048&&pic.height===384);
   const c=createCanvas(2048,384).getContext('2d');c.drawImage(pic,0,0);
   return new Uint32Array(c.getImageData(0,0,2048,384).data.buffer)
 }
 const [p,q]=await Promise.all([get(before),get(after)]);
 let first=96,last=-1;const changed=new Array(32).fill(0);
 for(let i=0;i<p.length;i++)if(p[i]!==q[i]){
   const y=Math.floor(i/2048)-96;
   assert(y>=0&&y<55);first=Math.min(first,y);last=Math.max(last,y);
   changed[Math.floor((i%2048)/64)]++;
 }
 assert(changed.every(n=>n>0));
 const result={previous:hash(old),current:hash(game),changedAsset:'assets/keepers.png',row:'Moss',first,last,changedPixelsPerFrame:changed,otherRenderedAssetsAndCodeIdentical:true};
 fs.writeFileSync(d+'mossqa/diff.json',JSON.stringify(result,null,2)+'\n');console.log(result)
})().catch(err=>{console.error(err);process.exitCode=1})
