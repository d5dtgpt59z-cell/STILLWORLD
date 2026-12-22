const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
const {clips}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js');
(async()=>{
let [id,...cells]=process.argv.slice(2)
const im=await loadImage(__dirname+'/'+id+'Motion.png');
const sc=+process.env.ZOOM||3,rows=Math.ceil(cells.length/2),width=192*sc,height=176*sc;
const out=createCanvas(2*width,rows*height),g=out.getContext('2d');
g.fillStyle='#91aebe';g.fillRect(0,0,2*width,rows*height);g.imageSmoothingEnabled=false;
for(const [i,cell] of cells.entries()){
 const [clip,n]=cell.split('.'),k=clips[clip].first+(+n);
 g.drawImage(im,k%12*192,Math.floor(k/12)*176,192,176,(i%2)*width,Math.floor(i/2)*height,width,height)
}
fs.writeFileSync(__dirname+'/zoom.png',out.toBuffer('image/png'))
})()
