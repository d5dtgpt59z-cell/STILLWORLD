const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs'), path=require('path');
global.document={createElement:()=>createCanvas(640,360)};
global.window=global;
const root=path.resolve('../../../outputs/STILLWORLD-First-Light/theater');
global.VennApproach={walk:[],hold:[]}
require(root+'/projector.js');require(root+'/face/layers.js');require(root+'/catalog.js');require(root+'/road.js');
async function test(){
 const images={};
 for(const file of Object.keys(window.TheaterArt))images[file]=await loadImage(root+'/'+file);
 const film=RoadNegative.opening;
 const replay=window.StillTheater.create(film,images);
 const stack=createCanvas(1280,4*360),g=stack.getContext('2d');
 let k=0;
 for (let f of [0,16,20,37,39,59,96,130]){
   const c=replay.render(396+f).canvas;
   g.drawImage(c,k%2*640,Math.floor(k/2)*360);
   fs.writeFileSync('r'+f+'.png',c.toBuffer('image/png'));k++;
 }
 fs.writeFileSync('review.png',stack.toBuffer('image/png'));
}
test();
