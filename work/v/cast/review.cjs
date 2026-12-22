const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{
 const pic=await loadImage(process.argv[2]||'assets/merchants.png');
 const out=createCanvas(1280,pic.height*3),g=out.getContext('2d');
 g.fillStyle='#32415f';g.fillRect(0,0,out.width,out.height);g.imageSmoothingEnabled=false;
 for(let j=0;j<4;j++){
   if(96*j>=pic.height)break;
   for(const [k,f] of [0,4,9,16,22,26,30].entries()){
    const w=k===6?96:192,h=k===6?144:288;
    g.drawImage(pic,64*f,j*96,64,96,k*192,j*288,w,h);
   }
   if(j<2){g.fillStyle='#ffc06b';g.fillRect(0,j*288+168,1152,1)}
 }
 fs.writeFileSync(__dirname+'/merchantsReview.png',out.toBuffer('image/png'))
})()
