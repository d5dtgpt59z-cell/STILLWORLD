const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs'), path=require('path');
global.document={createElement:()=>createCanvas(640,360)};
global.window={};
const root=path.resolve('../../../outputs/STILLWORLD-First-Light/theater');
require(root+'/projector.js');require(root+'/face/layers.js');
async function test(){
 const images={};
 for (const file of fs.readdirSync(root+'/face'))if(file.endsWith('.png'))images['face/'+file]=await loadImage(root+'/face/'+file);
 const film={width:640,height:360,background:'#da8854',fps:24,shots:[{id:'Venn',frames:132,layers:window.VennCloseup},{id:'speak',frames:4,layers:[window.VennPortrait({eyes:3,mouth:[[0,0],[1,1],[2,2],[3,3]]})]}]};
 const replay=window.StillTheater.create(film,images);
 const stack=createCanvas(1280,5*360),g=stack.getContext('2d');
 let k=0;
 for (let i=0;i<136;i++){
   const c=replay.render(i).canvas;
   if([0,20,37,39,59,84,96,103,119,135].includes(i)) {
     g.drawImage(c,k%2*640,Math.floor(k/2)*360);
     fs.writeFileSync('f'+i+'.png',c.toBuffer('image/png'));k++;
   }
 }
 fs.writeFileSync('sheet.png',stack.toBuffer('image/png'));
}
test();
