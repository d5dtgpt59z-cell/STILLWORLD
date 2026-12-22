const sharp=require('sharp'),path=require('path'),fs=require('fs');
global.window=global;require(process.cwd()+'/assets.js');const regions=require(process.cwd()+'/compact/regions.cjs');
const box=(x,y,w,h,fill,opacity=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" opacity="'+opacity+'"/>';
const label=(text,x,y,small=false)=>'<text x="'+x+'" y="'+y+'" fill="white" font-family="monospace" font-size="'+(small?11:15)+'">'+text+'</text>';
(async()=>{
 const regs={};for(const [id,r] of Object.entries(regions))if(r!=='mechanisms')(regs[r]??=[]).push(id);
 for(const [reg,ids] of Object.entries(regs)){
  const sx=4,wt=592,ht=378;let items=[];
  for(let i=0;i<ids.length;i++){
   const id=ids[i],pic=sharp(ArtFiles[id]),m=await pic.metadata(),span=m.width<1000?8:12,cols=Math.ceil(m.width/span),rows=Math.ceil(m.height/span),w=cols*sx,h=rows*sx;
   const left=(i%2)*wt,top=Math.floor(i/2)*ht;
   const body=[label(id+'  '+cols+' x '+rows,21,15)];
   for(let x=0;x<cols;x+=10)body.push(label(x,18+x*sx,29,true),box(20+x*sx,32,1,h,'#00ffff',.23),box(20+x*sx+20,32,1,h,'#ff99ee',.17));
   for(let y=0;y<rows;y+=10)body.push(label(y,2,36+y*sx,true),box(20,32+y*sx,w,1,'#00ffff',.23),box(20,32+y*sx+20,w,1,'#ff99ee',.17));
   items.push({input:await pic.resize(w,h,{fit:'fill'}).png().toBuffer(),left:left+20,top:top+32},{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+wt+'" height="'+ht+'">'+body.join('')+'</svg>'),left,top});
  }
  await sharp({create:{width:wt*2,height:ht*Math.ceil(ids.length/2),background:'#302038',channels:3}}).composite(items).jpeg({quality:92}).toFile(path.join(__dirname,reg+'.jpg'));
 }
})();
