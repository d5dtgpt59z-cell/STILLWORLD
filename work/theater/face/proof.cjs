const sharp=require("sharp");
(async()=>{
 const n=520;
 const all=['original','shut','realization'];
 let together=[];
 for(const f of all){
  const {data,info}=await sharp(f+'.png').resize(n,n).raw().toBuffer({resolveWithObject:true});
  for(let i=0; i<data.length; i+=4)data[i+3]=data[i+3]<147?0:255;
  together.push({input:await sharp(data,{raw:info}).png().toBuffer(),top:0,left:together.length*n});
 }
 const strip=await sharp({create:{width:n*all.length,height:n,channels:4,background:'#00000000'}}).composite(together).png({colors:124,dither:0}).toBuffer()
 require('fs').writeFileSync('../../../outputs/STILLWORLD-First-Light/theater/face/source/keys.png',strip); for(let i=0;i<all.length;i++){
  await sharp(strip).extract({top:0,left:i*n,width:n,height:n}).png().toFile('K'+i+'.png')
  await sharp(strip).extract({top:120,left:i*n+230,width:202,height:235}).resize(808,940,{kernel:'nearest'}).png().toFile('E'+i+'.png')
 }
})();
