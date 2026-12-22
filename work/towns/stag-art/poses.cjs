const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
(async()=>{let c=createCanvas(1152,576),ctx=c.getContext('2d');ctx.fillStyle='#536675';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;
for(let [j,id] of ['venn','pip'].entries()){
let i=await loadImage(base+'assets/'+id+'Field.png');for(let f=0;f<4;f++){
  ctx.drawImage(i,0,f*96*(j?1:5),96,96,f*288,j*288,288,288);
  let p=ctx.getImageData(f*288,j*288,288,288).data;let points=[];
  for(let y=0;y<96;y++){let idx=[];for(let x=0;x<96;x++)if(p[(y*288+x)*12]!==83)idx.push(x);if(idx.length)points.push([y,idx[0],idx.at(-1)]);}
  console.log(id,f,points[0],points.at(-1),points.find(a=>a[0]===68))
}}
fs.writeFileSync('poses.png',c.toBuffer('image/png'))})();
