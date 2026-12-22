global.window=global;require(process.cwd()+'/assets.js');
const cast=require(process.cwd()+'/compact/cast.cjs'),sharp=require('sharp'),fs=require('fs'),regions=require(process.cwd()+'/compact/regions.cjs');
const files=Object.fromEntries(Object.entries(ArtFiles).filter(([id])=>!regions[id]));
(async()=>{
 const t=performance.now();const bank=await cast(files);const before=Object.values(files).reduce((s,p)=>s+fs.statSync(p).size,0);
 const bins={};let size=0;
 for(const [id,[url,w,h]] of Object.entries(bank)){
   const data=Buffer.from(url.split(',')[1],'base64');size+=data.length;
   const meta=await sharp(data).metadata();
   const k=id.includes('/')?'theater':id.includes('Motion')?'motion':/Face$/.test(id)?'pets':/P$/.test(id)?'dialogue':/^poster/.test(id)?'poster':w===1254?'boss':/Arena$/.test(id)?'arena':/road_/.test(id)?'road':w>=960&&h>=400?'otherlarge':'othersmall';
   bins[k]=(bins[k]||0)+data.length;
   console.log(k,id,w,h,meta.width,meta.height,data.length,url.split(';')[0]);
 }
 console.log({bins,secs:(performance.now()-t)/1000,items:Object.keys(bank).length,raw:before/1048576,compact:size/1048576,wire:JSON.stringify(bank).length/1048576});
})()
