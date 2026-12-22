// Compile the non-tile art from the same masters used by the scene editor.
// Keep hero pose sheets at native size. Distinct masks, glints, and clothing
// must still register exactly when the projector composites a frame.
'use strict';
const path=require('node:path'),fs=require('node:fs/promises'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),work=path.resolve(root,'../../work');
const sharp=require(require.resolve('sharp',{paths:[root,work]}));
const cache=path.join(work,'compact/cast/bank');

function recipe(id,{width:w,height:h,hasAlpha,isPalette}) {
  // These two atlas cuts use absolute coordinates in the theater projector.
  if(id==='plates/crossings.png')return ['avif',w,58];
  if(id==='plates/father.png'||id==='plates/letters.png')return ['webp',w,86];
  if(/Motion$/.test(id))return ['indexed',w];
  if(!hasAlpha){
    // 960 x 540 viewport. Keep extra detail in chart lettering and pan shots.
    if(/^(map|afterMap)$/.test(id))return ['avif',1056,46];
    if(/^poster/.test(id))return ['avif',512,50];
    if(/^pause/.test(id))return ['avif',1060,51];
    if(/Arena$|^(mine|meadow)$/.test(id))return ['avif',996,42];
    if(/^(bridgeField|mineField)$/.test(id))return ['avif',w,51];
    if(/^road_/.test(id))return ['avif',w,47];
    if(w*h<50000)return ['exact',w];
    return ['avif',Math.min(w,1024),47]
  }
  if(/Face$|^tansyP$/.test(id))return ['avif',384,48];
  // The 1254 x 1254 guardian sheets are cut at different, hand-registered
  // centres. Scale the complete drawing, never trim, rotate or repack cells.
  if(w===1254&&h===1254)return ['avif',672,50];
  if(id==='pauseInk'||id==='plates/sashes.png')return ['avif',900,46];
  if(id==='road_survey')return ['avif',768,50];
  if(/^plates\//.test(id)&&w*h>75000&&id!=='plates/name.png')return ['webp',w,74];
  if(/^friends\//.test(id)&&w*h>40000)return ['webp',w,84];
  if(isPalette||/^(keepers|merchants|residents|landing|linnet)$/.test(id)
      ||/^(face|friends|traveler)\//.test(id)||w*h<12000)return ['exact',w];
  if(w*h>=80000)return ['avif',w,/P$/.test(id)?49:50];
  return ['webp',w,74]
}

async function encode(input,[kind,width,quality],size){
  let p=sharp(input);
  if(width!==size.width)p=p.resize({width});
  switch(kind){
    case 'indexed':{
      // The same scarf or sleeve appears in many different poses. A single
      // palette per hero avoids ringing around every repeated silhouette.
      const master=await p.clone().ensureAlpha().raw().toBuffer();
      const indexed=await p.png({palette:true,colours:256,dither:0,effort:3}).toBuffer();
      const {data,info}=await sharp(indexed).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      // Keep exact silhouettes, including partially transparent strike frames.
      // Retain the source RGB wherever quantisation erased a faint edge.
      for(let i=0;i<data.length;i+=4){
        if(!data[i+3]&&master[i+3])master.copy(data,i,i,i+3);
        data[i+3]=master[i+3]
      }
      p=sharp(data,{raw:{width:info.width,height:info.height,channels:4}});
      // fall through
    }
    case 'exact':return p.webp({lossless:true,effort:5}).toBuffer();
    case 'webp':return p.webp({quality,alphaQuality:100,smartSubsample:true,effort:5}).toBuffer();
    case 'avif':return p.avif({quality,chromaSubsampling:'4:4:4',effort:4}).toBuffer();
    default:throw Error('Unknown art recipe '+kind)
  }
}

async function compile(id,file){
  const input=await fs.readFile(path.join(root,file)),meta=await sharp(input).metadata();
  const spec=recipe(id,meta);
  const hash=createHash('sha256').update(input).update(JSON.stringify([spec,sharp.versions,encode.toString()])).digest('hex');
  const dest=path.join(cache,hash);
  let data;
  try{data=await fs.readFile(dest)}
  catch(e){
    if(e.code!=='ENOENT')throw e;
    data=await encode(input,spec,meta);
    const part=dest+'.'+process.pid+'.tmp';
    await fs.writeFile(part,data);
    await fs.rename(part,dest)
  }
  let codec=spec[0]==='avif'?'avif':'webp';
  if(input.length<=data.length){data=input;codec=meta.format}
  return ['data:image/'+codec+';base64,'+data.toString('base64'),meta.width,meta.height]
}

module.exports=async function cast(files){
  await fs.mkdir(cache,{recursive:true});
  const queue=Object.entries(files),ordered=Array(queue.length);
  let index=0;
  async function worker(){
    while(index<queue.length){
      const at=index++,[id,file]=queue[at];
      ordered[at]=[id,await compile(id,file)]
    }
  }
  await Promise.all(Array.from({length:3},worker));
  return Object.fromEntries(ordered)
};
