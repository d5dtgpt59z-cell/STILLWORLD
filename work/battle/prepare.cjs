const sharp=require('sharp'),fs=require('fs');
(async()=>{
 const {data,info:{width,height}}=await sharp('notes/keeper.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<4;i++){
  const dst=Buffer.from(data);
  for(let j=0;j<width*height;j++){
    const y=Math.floor(j/width),x=j%width,alpha=dst[4*j+3];
    // On the lower row the flying chips reach past the edge of the cloak above them.
    const id=(y>=627?2:0)+(x>=(y<627?627:y<1088?612:632)?1:0);
    dst[4*j+3]=id===i?Math.max(0,Math.min(255,Math.round((alpha-60)*255/170))):0;
  }
  const keeper=await sharp(dst,{raw:{width,height,channels:4}}).trim({threshold:10}).resize({height:i>=2?285:294,kernel:'lanczos3'}).png().toBuffer();
  const info=await sharp(keeper).metadata();console.log(i,info.width,info.height);
  fs.writeFileSync('assets/bell'+i+'.png',keeper);
 }
 for(const id of ['venn','sable','pip'])for(const [index,key] of ['neutral','sorrow','joy','anger'].entries()){
  await sharp('notes/heroes/'+id+'-'+key+'.png').resize(128,128).png().toFile('assets/'+id+index+'.png');
 }
 await sharp('notes/bridge.png').resize(960,427).png().toFile('assets/bridge.png');
})();
