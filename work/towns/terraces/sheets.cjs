global.window=global
const path=require('path'),canvas=require('@napi-rs/canvas'),fs=require('fs')
process.chdir(path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light'))
require(path.resolve('./assets.js'));require(path.resolve('./compact/stamps.js'))
async function make(ids,file='contact',w=460,h=260,nCol=3) {
const canv=canvas.createCanvas(w*nCol,Math.ceil(ids.length/nCol)*(h+24)),c=canv.getContext('2d')
for(const [n,id] of ids.entries()){
 const i=await canvas.loadImage(ArtFiles[id])
 const x=n%nCol*w,y=Math.floor(n/nCol)*(h+24)
 c.drawImage(i,x,y,w,h)
 c.fillStyle='#101925';c.fillRect(x,y+h,w,24);c.fillStyle='#fff';c.font='18px Arial';c.fillText(id+' '+i.width+'x'+i.height,x+5,y+h+20)
}
fs.writeFileSync(path.join(__dirname,file+'.jpg'),canv.toBuffer('image/jpeg',91))
}
for(const id of process.argv.slice(2)) make([id],id,836,471,1)
