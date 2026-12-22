const sharp=require('sharp'),fs=require('fs');global.window=global;require(process.cwd()+'/assets.js');const cast=require(process.cwd()+'/compact/cast.cjs');
(async()=>{
 const families={board:['archive','briar','cinderFace','sprigEvoFace','sableP','vennP','vennMotion','sableMotion','pipMotion','hushMotion','posterSable','nollP','warden','bell1','plates/name.png'],scenery:['map','afterMap','pauseVenn','spireArena','contents','plates/ink.png','plates/town.png','plates/sashes.png']};
 for(const [name,ids] of Object.entries(families)){
 const cols=name==='board'?3:2,size=name==='board'?256:420,row=name==='board'?256:236;
 const bank=await cast(Object.fromEntries(ids.map(id=>[id,ArtFiles[id]])));const composite=[];
 for(const [index,id] of ids.entries()){
  const [url,w,h]=bank[id],left=(index%cols)*size*2,top=Math.floor(index/cols)*row;
  const crop=id.endsWith('Motion')?[192,176]:id.endsWith('P')?[320,320]:['archive','briar','warden'].includes(id)?[Math.round(w/2),Math.round(h/2)]:[w,h];
  for(const [j,src] of [ArtFiles[id],Buffer.from(url.split(',')[1],'base64')].entries()){
   const p=sharp(await sharp(src).resize(w,h,{fit:'fill'}).png().toBuffer()).extract({left:0,top:0,width:crop[0],height:crop[1]});
   const input=await p.resize(size,row,{fit:'contain',background:'#28405a',kernel:id.endsWith('Motion')?'nearest':'lanczos3'}).png().toBuffer();
   composite.push({input,left:left+j*size,top});
  }
 }
 await sharp({create:{width:size*cols*2,height:Math.ceil(ids.length/cols)*row,channels:3,background:'#28405a'}}).composite(composite).png().toFile(__dirname+'/'+name+'.png');
 }
})();
