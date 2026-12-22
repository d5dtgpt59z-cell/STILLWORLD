const {createCanvas,loadImage}=require('@napi-rs/canvas'),path=require('path'),fs=require('fs');
const dir=path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light');global.window=global;require(dir+'/assets.js');
(async ()=>{
 const ids=process.argv.slice(2),w=396,h=227;
 const c=createCanvas(4*w,Math.ceil(ids.length/4)*h),g=c.getContext('2d');
 for(let i=0;i<ids.length;i++){
  let pic=await loadImage(path.join(dir,ArtFiles[ids[i]])),x=i%4*w,y=Math.floor(i/4)*h;
  g.drawImage(pic,x,y,w,h);g.fillStyle='#000';g.fillRect(x,y,160,18);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(ids[i]+' '+pic.width+'x'+pic.height,x+5,y+14);
 }
 fs.writeFileSync(__dirname+'/sample.jpg',c.toBuffer('image/jpeg',90))
})()
