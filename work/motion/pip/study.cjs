const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
const frame=192,height=176;
(async()=>{
const clips=process.argv.slice(2)
const cols=+process.env.COLS||4,scale=+process.env.SCALE||3;
const cv=createCanvas(128*cols*scale,106*Math.ceil(clips.length/cols)*scale),c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.scale(scale,scale);c.fillStyle='#544468'; c.fillRect(0,0,cv.width,cv.height)
for(let i=0;i<clips.length;i++){
  const [name,n]=clips[i].split('/');
  const sheet=await loadImage('pip-'+name+'.png');
  const x=128*(i%cols),y=106*Math.floor(i/cols);
  c.drawImage(sheet,frame*(n%6)+32,height*Math.floor(n/6)+55,128,106,x,y,128,106);
}
fs.writeFileSync('study.png',cv.toBuffer('image/png'))
})()
