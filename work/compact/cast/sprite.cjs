const sharp=require('sharp');global.window=global;require(process.cwd()+'/assets.js');const fs=require('fs');
(async()=>{for(const id of ['vennMotion','pipMotion','nollP']){
const p=sharp(ArtFiles[id]);
const before=await p.clone().raw().toBuffer();
const result=[];for(const option of ['raw','avif','avif2','palette','palette2','palette3','vp8','avif3']){const t=performance.now();let data=fs.readFileSync(ArtFiles[id]);if(option.startsWith('avif'))data=await p.clone().avif({effort:5,quality:option==='avif3'?46:option==='avif'?50:56,chromaSubsampling:'4:4:4'}).toBuffer();else if(option.startsWith('palette'))data=await sharp(await p.clone().png({palette:true,colours:option==='palette'?256:option==='palette2'?128:64,dither:0,effort:3}).toBuffer()).webp({lossless:true,effort:5}).toBuffer();else if(option==='vp8')data=await p.clone().webp({effort:5,quality:70,smartSubsample:true}).toBuffer();
const after=await sharp(data).raw().toBuffer();let leak=0,worst=0,mean=0,count=0,sq=0;for(let i=0;i<before.length;i+=4){if(before[i+3]===0){if(after[i+3]>0){leak++;worst=Math.max(worst,after[i+3])};continue}if(before[i+3]===255)for(let j=0;j<3;j++){const d=before[i+j]-after[i+j];mean+=Math.abs(d);sq+=d*d;count++}}
console.log(id,option,Math.round(data.length/1024),Math.round(performance.now()-t),leak,worst,(mean/count).toFixed(1),(10*Math.log10(255*255*count/sq)).toFixed(1));
result.push({input:await sharp(data).extract({left:0,top:0,width:480,height:288}).resize(800).png().toBuffer(),left:0,top:result.length*480})}
await sharp({create:{width:800,height:result.length*480,channels:3,background:'#604040'}}).composite(result).png().toFile('../../work/compact/cast/'+id+'.png')
}})()
