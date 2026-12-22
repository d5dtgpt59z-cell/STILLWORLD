const {loadImage,createCanvas}=require('@napi-rs/canvas');
(async()=>{
 const cv=createCanvas(576,576),c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#765e52';c.fillRect(0,0,576,576)
 for(let n=0;n<3;n++){
 const pic=await loadImage('../../outputs/STILLWORLD-First-Light/assets/'+['venn','sable','pip'][n]+'Field.png');
 for(let j=0;j<3;j++)c.drawImage(pic,0,(n==0?j*5:j)*96,96,96,j*192,n*192,192,192)
 }
 require('fs').writeFileSync('existing.png',cv.toBuffer('image/png'))
})()
