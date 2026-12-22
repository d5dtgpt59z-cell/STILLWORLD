const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{
  const names=process.argv.slice(2),pics=await Promise.all(names.map(s=>loadImage('assets/'+s+'.png')));
  const out=createCanvas(1200,pics.reduce((h,p)=>h+p.height*3,0)),g=out.getContext('2d');
  g.fillStyle='#37516b';g.fillRect(0,0,out.width,out.height);g.imageSmoothingEnabled=false;
  let y=0;
  for(const pic of pics){
    for(const [j,n] of [0,7,14,24].entries()){
      g.drawImage(pic,n*64,0,64,pic.height,300*j,y,64*3,pic.height*3);
      for(let a=0;a<pic.height;a+=96)g.drawImage(pic,n*64,a,64,96,300*j+207,y+3*a+69,64,96)
    }
    y+=pic.height*3
  }
  fs.writeFileSync(__dirname+'/people.png',out.toBuffer('image/png'))
})()
