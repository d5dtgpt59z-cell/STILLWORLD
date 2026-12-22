const sharp = require('sharp');
(async()=>{
 const [name,...cells]=process.argv.slice(2);
 for(const c of cells) {
 const [j,x='18',y='40',w='126',h='102']=c.split(',');
 const g=+j, width=+w,height=+h,left=+x,top=+y;
 const data=await sharp('assets/'+name+'.png').extract({left:160*(g%4)+left,top:144*(g>>2)+top,width,height}).flatten({background:'#163a29'}).resize(width*8,height*8,{kernel:'nearest'}).png().toBuffer();
 const text=[];
 for(let i=0;i<width;i++)if((i+left)%5===0) {
   text.push('<path d="M'+(i*8)+' 0v'+height*8+'" stroke="lightgreen" stroke-opacity=".25"/>');
   for(const k of [12,300,552,height*8-8])text.push('<text x="'+(i*8)+'" y="'+k+'" fill="white" font-size="10">'+(i+left)+'</text>')
 }
 for(let i=0;i<height;i++)if((i+top)%5===0) {
   text.push('<path d="M0 '+(i*8)+'h'+width*8+'" stroke="lightgreen" stroke-opacity=".25"/>');
   for(const k of [2,295,801,width*8-22])text.push('<text x="'+k+'" y="'+(i*8)+'" fill="white" font-size="10">'+(i+top)+'</text>')
 }
 const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width*8+'" height="'+height*8+'">'+text.join('')+'</svg>');
 await sharp(data).composite([{input:svg}]).png().toFile(__dirname+'/'+name+'Detail'+j+'.png')
 }
})()
