// A stamp is a rectangle of adjacent tiles, referenced by name. The client
// resolves it to the source image, with no duplicated texture bytes.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const stamps=require('./stamps.json');
const groups=require('./regions.cjs');
function compile(pages){
 const sizes={};
 for(const [key,[id,x,y,w,h]] of Object.entries(stamps)){
   const p=pages[id];
   if(!p||x<0||y<0||w<1||h<1||x+w>p.cols||y+h>p.rows||!groups[id])
      throw Error('Stamp outside map: '+key);
   sizes[id]=[p.cols,p.rows,!!p.native,groups[id]]
 }
 return '// Generated from compact/stamps.json by compact/stamps.cjs\nwindow.TileStamps=('+install.toString()+')('+JSON.stringify(stamps)+','+JSON.stringify(sizes)+');\n'
}
function install(stamps,sizes){
 function rect(art,name){
   const [id,x,y,w,h]=stamps[name];
   const [cols,rows,native]=sizes[id],im=art[id];
   const sx=native?8:im.width/cols,sy=native?8:im.height/rows;
   const a=Math.round(x*sx),b=Math.round(y*sy);
   return [im,a,b,Math.min(im.width,Math.round((x+w)*sx))-a,Math.min(im.height,Math.round((y+h)*sy))-b]
 }
 function draw(ctx,art,name,dx,dy,scale=1){
   const r=rect(art,name);
   ctx.drawImage(...r,dx,dy,Math.round(r[3]*scale),Math.round(r[4]*scale))
 }
 return {stamps,sizes,rect,draw}
}
module.exports=compile;
if(require.main===module){
 global.window=global;
 require('../assets.js');
 require('./tiles.cjs')(ArtFiles).then(({pages})=>fs.writeFileSync(path.join(__dirname,'stamps.js'),compile(pages)))
}
