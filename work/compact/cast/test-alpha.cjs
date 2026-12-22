global.window=global;require(process.cwd()+'/assets.js');
const cast=require(process.cwd()+'/compact/cast.cjs'),sharp=require('sharp');
(async()=>{
 const files=Object.fromEntries(Object.entries(ArtFiles).filter(([id])=>id.endsWith('Motion'))),bank=await cast(files),layout=require(process.cwd()+'/combat/cels.js');
 let old=0,newlen=0;for(const [id,[url,w,h]] of Object.entries(bank)){
 const input=await sharp(files[id]).raw().toBuffer(),packed=Buffer.from(url.split(',')[1],'base64'),post=await sharp(packed).raw().toBuffer();
 for(let i=0;i<post.length;i+=4){
  if(!post[i+3]&&input[i+3])for(let j=0;j<3;j++)post[i+j]=input[i+j];
  post[i+3]=input[i+3]
 }
 const data=await sharp(post,{raw:{width:w,height:h,channels:4}}).webp({lossless:true,effort:5}).toBuffer();
 old+=packed.length;newlen+=data.length;console.log(id,packed.length,data.length);
 }
 console.log('added',newlen-old)
})()
