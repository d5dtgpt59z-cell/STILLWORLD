const {createCanvas, loadImage}=require('@napi-rs/canvas'), fs=require('node:fs'),base='../../../outputs/STILLWORLD-First-Light/';global.window=global;require(base+'assets.js');
(async()=>{for(const k of process.argv.slice(2)){
const a=await loadImage(base+ArtFiles[k]);
const c=createCanvas(836,494),g=c.getContext('2d');
g.drawImage(a,0,0,836,471);g.fillStyle='#000';g.fillRect(0,471,836,23);
g.font='16px sans-serif';g.fillStyle='#fff';g.fillText([k,a.width,a.height].join(' '),2,488);
fs.writeFileSync('ref-'+k+'.jpg',c.toBuffer('image/jpeg',92))}})()
