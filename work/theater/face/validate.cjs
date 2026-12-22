const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'), path=require('node:path'), assert=require('assert/strict'),{createHash}=require('node:crypto');
global.document={createElement:()=>createCanvas(640,360)};
global.window=global;
const root=path.resolve('../../../outputs/STILLWORLD-First-Light/theater');
require(root+'/projector.js');
require(root+'/face/layers.js');
const md5=c=>createHash('sha256').update(c.data()).digest('hex');
(async()=>{
 const images={};
 for(const file of fs.readdirSync(root+'/face'))if(file.endsWith('.png'))images['face/'+file]=await loadImage(root+'/face/'+file);
 const film={width:640,height:360,background:'#59dd13',fps:24,shots:[{id:'wordless',frames:132,layers:VennCloseup},...Array.from({length:5},(_,i)=>({id:'Dialogue-'+i,frames:4,layers:[VennPortrait({eyes:i,mouth:[[0,0],[1,1],[2,2],[3,3]]})]}))]};
 const replay=StillTheater.create(film,images);
 let count=0;
 const exposures=Array.from({length:152},(_,i)=>{
   const c=replay.render(i).canvas;
   const d=c.data();
   for(let x=115;x<320;x++)for(let y=20;y<310;y++){
     const p=(y*640+x)*4;
     if(d[p]===89&&d[p+1]===221&&d[p+2]===19) count++
   }
   return md5(c)
 });
 for(let j=151;j>=0;j--)assert.equal(md5(replay.render(j).canvas),exposures[j]);
 assert.equal(new Set(exposures.slice(132)).size,20);
 const report={reverseSeekChecks:152,expressionCombinations:20,distinctWordlessExposures:new Set(exposures.slice(0,132)).size,matteLeaks:count};
 console.log(report);fs.writeFileSync('report.json',JSON.stringify(report,null,2));
})()
