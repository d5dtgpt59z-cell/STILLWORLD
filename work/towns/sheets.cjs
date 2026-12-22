const fs=require('fs'),path=require('path'),sharp=require('sharp')
process.chdir(path.resolve(__dirname,'links'))
;(async()=>{for(const suffix of ['base','arrival']){
 const files=fs.readdirSync('.').filter(f=>f.endsWith(suffix+'.jpg')&&!/^post-|^sound-(forest|bay)/.test(f))
 const w=308,h=174,n=4
 const images=await Promise.all(files.map(async(f,i)=>({input:await sharp(f).resize(w,h).png().toBuffer(),left:i%n*w,top:Math.floor(i/n)*h})))
 await sharp({create:{width:n*w,height:h*Math.ceil(files.length/n),channels:3,background:'#0a0a18'}}).composite(images).jpeg({quality:91}).toFile('../'+suffix+'.jpg')
 console.log(files.filter((v,i)=>i%4===0))
}})()
