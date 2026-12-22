const sharp=require('sharp');global.window=global;require(process.cwd()+'/assets.js');
(async()=>{for(const [id,w] of Object.entries({vennMotion:2304,vennP:960,nollP:960,noll:640,noll0:128,nollField:288,archive:768,cinderFace:420,tansyP:420,posterHush:560,'plates/sashes.png':960,pauseInk:960,'face/look.png':940,road_venn:640,'plates/name.png':1086,'plates/town.png':960,keeperField:384,vennField:1536,keepers:2048,groveArena:996,map:1032,bell0:294,pauseVenn:1000})){
const p=sharp(ArtFiles[id]).resize(w);
const results=[];
for(const option of ['webp-lossless','webp-q68','webp-q81','webp-q68-alpha80','avif-44','avif-54']){
const op=p.clone();
const t=performance.now();
if(option.startsWith('webp'))op.webp({effort:4,quality:['webp-q81','webp-lossless'].includes(option)?81:68,lossless:option==='webp-lossless',alphaQuality:option.endsWith('alpha80')?80:100,smartSubsample:true});
else op.avif({effort:3,quality:parseInt(option.split('-')[1],10),chromaSubsampling:'4:4:4'});
const data=await op.toBuffer();
results.push(Math.round(data.length/1024)+'/'+Math.round(performance.now()-t))
}
console.log(id,Math.round(require('fs').statSync(ArtFiles[id]).size/1024),...results)
}})()
