const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const {clips,width,height,x,y,columns}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js');
(async()=>{
const out=createCanvas(1120,624),g=out.getContext('2d');
for(const [j,id] of ['orrik','vesper'].entries()){
 const [pic,actor,bg]=await Promise.all([id+'P',id+'Motion',j?'choirArena':'tideArena'].map(n=>loadImage('assets/'+n+'.png')));
 g.save();g.translate(0,j*312);g.beginPath();g.rect(0,0,1120,312);g.clip();
 g.drawImage(bg,0,-128,1120,498);
 let shade=g.createLinearGradient(0,0,0,312);
 shade.addColorStop(0,'#0c1021a0');shade.addColorStop(.55,'#0c1021d9');shade.addColorStop(1,'#0c102195');
 g.fillStyle=shade;g.fillRect(0,0,1120,312);
 g.drawImage(pic,0,0,320,320,8,6,306,306);g.imageSmoothingEnabled=false;
 const k=1.45;
 for(const [i,[clip,n]] of [['idle',8],['attack',8],['skill',8],['win',7]].entries()){
   const index=clips[clip].first+n,X=[393,596,804,1008][i],Y=256;
   g.fillStyle='#06051e8c';g.beginPath();g.ellipse(X,Y,54,9,0,0,Math.PI*2);g.fill();
   g.drawImage(actor,index%columns*width,Math.floor(index/columns)*height,width,height,X-Math.round(x*k),Y-Math.round(y*k),Math.round(width*k),Math.round(height*k))
 }
 g.restore()
}
g.fillStyle='#17102e';g.fillRect(0,310,1120,4);g.fillStyle='#d59755';g.fillRect(0,311,1120,1);
fs.writeFileSync(__dirname+'/Orrik-and-Vesper.png',out.toBuffer('image/png'))
})()
