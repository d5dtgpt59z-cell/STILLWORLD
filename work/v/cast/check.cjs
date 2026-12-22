const sharp=require('sharp');
(async()=>{
const [actor,...clips]=process.argv.slice(2);
const k=4,s=160*k,h=144*k;let layers=[];
for(const [i,v] of clips.entries()){
const [clip,f]=v.split('/');
const a= await sharp(__dirname+'/'+actor+'-'+clip+'.png').extract({left:(f%6)*192+16,top:Math.floor(f/6)*176+24,width:160,height:144}).resize(s,h,{kernel:'nearest'}).png().toBuffer();
layers.push({input:a,left:s*(i%2),top:h*(i>>1)})
}
await sharp({create:{width:s*2,height:Math.ceil(clips.length/2)*h,channels:3,background:'#238465'}}).composite(layers).png().toFile(__dirname+'/details.png')
})()
