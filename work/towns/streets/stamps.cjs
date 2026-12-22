global.window=global
const path=require('path'),canvas=require('@napi-rs/canvas'),fs=require('fs')
process.chdir(path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light'))
require(path.resolve('./assets.js'));require(path.resolve('./compact/stamps.js'))
async function make(ids,file='stamps',w=270,h=180,nCol=4) {
const canv=canvas.createCanvas(w*nCol,Math.ceil(ids.length/nCol)*(h+24)),c=canv.getContext('2d')
for(const [n,id] of ids.entries()){
 const k=TileStamps.stamps[id][0],im={[k]:await canvas.loadImage(ArtFiles[k])}
 const x=n%nCol*w,y=Math.floor(n/nCol)*(h+24),r=TileStamps.rect(im,id)
 c.drawImage(...r,x,y,w,h)
 c.fillStyle='#101925';c.fillRect(x,y+h,w,24);c.fillStyle='#fff';c.font='16px Arial';c.fillText(id+' '+r[3]+'x'+r[4],x+5,y+h+20)
}
fs.writeFileSync(path.join(__dirname,file+'.jpg'),canv.toBuffer('image/jpeg',89))
}
make(process.argv.slice(2))
