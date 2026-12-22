const fs=require('fs'),sharp=require('sharp'),roster=require('./roster.cjs');
(async()=>{
for(const type of ['walk','faces','model','battle']){
 const views=[];
 const [w,h]=type==='walk'?[352,348]:type==='battle'?[630,312]:[522,346];
 for(const [i,{id}] of roster.entries()) {
   let file='raw/'+id+'/'+type+'.png';
   if(!fs.existsSync(file))continue;
   let img=await sharp(file).resize(w-4,h-4,{fit:'contain',background:'#121427'}).flatten({background:'#18172a'}).png().toBuffer();
   views.push({input:img,top:Math.floor(i/2)*h,left:(i%2)*w});
 }
 await sharp({create:{width:w*2,height:h*4,channels:3,background:'#4b4756'}}).composite(views).png().toFile('qa/'+type+'.png');
}
})();
