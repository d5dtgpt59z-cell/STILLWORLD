const { createCanvas, loadImage }=require('@napi-rs/canvas'),fs=require('node:fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global; require(base+'assets.js'); require(base+'compact/stamps.js');
const ids=process.argv.slice(2),all=ids.length?ids:'chandlery inn office blueHouse luthier salvageShop quillShop tansyShop kitchen homeAfter morningHome chartLoft darkroom indexHall coachLate lockLate room gateLate'.split(' ');
(async()=>{let i=0,cols=ids.length?1:3,w=ids.length?836:448,h=w*9/16,c=createCanvas(w*cols,Math.ceil(all.length/cols)*(h+26)),ctx=c.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,c.width,c.height);
for (const id of all) if (ArtFiles[id]) {let im=await loadImage(base+ArtFiles[id]), x=i%cols*w,y=Math.floor(i/cols)*(h+26);ctx.drawImage(im,x,y,w,h);ctx.fillStyle='white';ctx.font='16px Menlo';ctx.fillText(id+' '+im.width+' '+im.height+' '+JSON.stringify(TileStamps.sizes[id]),x+4,y+h+16);i++;
if(ids.length){ctx.font='11px Menlo';for(let axis=0;axis<2;axis++) for(let a=0;a<(axis?941:1672);a+=100){ctx.fillStyle='#80ffff99';ctx.fillRect(axis?x:x+a/2,axis?y+a/2:y,axis?w:1,axis?1:h);ctx.fillStyle='#fff';ctx.fillText(a,axis?x+2:x+2+a/2,axis?y+12+a/2:y+12)}}}
fs.writeFileSync(ids.length?'grid.png':'all.png', c.toBuffer('image/png'));})();
