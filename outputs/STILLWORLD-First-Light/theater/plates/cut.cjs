/* Camera-ready PNGs from the production masters. Source pixels are retained
 * in source/. Runtime has no dependency on sharp or this packing script. */
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs');
const here=__dirname,master=id=>path.join(here,'source',id+'.png');
async function save(q,name,cut=false) {
  // Strip the faint transparent matte outside the keyed contour so it
  // doesn't become a visible rectangle when light passes stack.
  let {data,info}=await q.ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(cut)for(let i=3;i<data.length;i+=4){
    if(data[i]<64)data.fill(0,i-3,i+1);else if(data[i]>187)data[i]=255;
  }
  // Feather the edges of additive atmosphere while packing each strip.
  if(['bank','cloud','veil','smoke','sun','flash'].includes(name)){
    const {width:w,height:h}=info;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const weight=Math.min(1,x/(w*.15),(w-1-x)/(w*.18),y/(h*.12),(h-1-y)/(h*.13));
      const i=(y*w+x)*4;
      for(let j=i;j<i+3;j++)data[j]=Math.round(Math.max(0,data[j]-3)*weight*weight*(3-2*weight))
    }
  }
  await sharp(data,{raw:info}).png({compressionLevel:9,palette:true,colours:256,dither:0}).toFile(path.join(here,name+'.png'));
}
async function cut(file,name,left,top,width,height,w,h) {
 let q=sharp(master(file)).extract({left,top,width,height});
 if(w)q=q.resize(w,h||null,{fit:'fill'});
 await save(q,name,['props','title','road','bell','sable','marker'].includes(file))
}
async function atlas(file,id,coords,w,h){
 let input=await Promise.all(coords.map(async([left,top],i)=>({
   input:await sharp(file).extract({left,top,width:w,height:h}).png().toBuffer(),left:i*w,top:0
 })));
 const strip=sharp({create:{width:w*input.length,height:h,channels:4,background:'#00000000'}}).composite(input);
 await save(strip,id,true);
}
(async()=>{
 for(let spec of [
 ['valley','town',0,0,1672,941,1120,630],
 ['dial','dial',0,0,1672,941,1008,568],
 ['marker','mile',140,27,654,1465,109,244],
 ['road','stones',0,396,2172,328,1152,174],
 ['title','name',0,155,2172,390,1086,195],
 ['props','fox',0,0,473,314,213,141],
 ['props','wheat',475,0,537,314,242,141],
 ['props','aster',1014,0,522,314,235,141],
 ['props','pine',0,326,420,362],
 ['props','gates',1065,315,471,387],
 ['props','house',420,320,642,370,385,222],
 ['props','minute',820,741,675,109,338,55],
 ['props','hour',820,870,660,109,330,55],
 ['props','hub',540,745,215,218,108,109],
 ['props','maple',22,732,243,259,48,51],
 ['props','leaf',302,757,220,212,44,42],
 ['air','bank',0,0,1536,329,790,169],
 ['air','veil',0,369,1536,209,792,108],
 ['air','cloud',0,606,1536,125,774,63],
 ['air','smoke',171,736,293,275,148,139],
 ['air','sun',777,752,395,265,200,134],
 ['air','flash',1180,809,308,119,154,60],
 ['bell','bell',130,0,938,1037,422,466],
 ['bell','copper',0,1125,1199,187,960,150],
 ['inserts','beacon',3,2,830,465],
 ['inserts','pool',839,2,830,465],
 ['inserts','mine',3,474,830,465],
 ['inserts','ink',839,474,830,465],
 ['sable','sable',0,0,488,512]
 ])await cut(...spec);
 // Sable's face is registered at her nose. The five replacements are
 // patches over the corresponding area of the neutral cel, not head swaps.
 const s=[[0,0],[480,0],[992,0],[0,512],[480,512],[992,512]];
 await atlas(master('sable'),'sableEyes',s.map(([x,y])=>[x+176,y+128]),133,65);
 await atlas(master('sable'),'sableMouth',s.map(([x,y])=>[x+183,y+216]),57,47);
 const pip=path.resolve(here,'../../assets/pipP.png');
 await atlas(pip,'pipMouth',[[210,169],[530,169],[210,489],[850,489]],51,34);
 await atlas(pip,'pipEyes',[[155,98],[475,98],[155,418],[475,418],[795,418]],120,79);
 await save(sharp(pip).extract({left:0,top:0,width:320,height:320}),'pip',true);
})().catch(e=>{console.error(e);process.exitCode=1})
