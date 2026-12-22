const sharp=require("sharp"), fs=require("fs");
(async()=>{
  for(const filename of fs.readdirSync("art").filter(f=>f.endsWith(".png"))){
    let key=filename.split('.')[0];
    const w=key==='valley'?1536:key==='survey'?1152:(key.includes('field')||key==='venn-facing')?256:640;
    if (key==='valley'){
      // Store the original framing across three registered plates. The top and bottom slices
      // overlap only outside the visible portion of the middle strip in the engine.
      const data=await sharp('art/'+filename).resize(1536,864).png().toBuffer();
      for(let [part,y,height] of [['sky',0,330],['town',300,294],['road',564,300]]) {
        await sharp(data).extract({left:0,top:y,width:1536,height}).webp({quality:98,effort:5,smartSubsample:true}).toFile('assets/'+part+'.webp');
      }
    } else {
      await sharp('art/'+filename).resize(w).webp({quality:96,alphaQuality:100,effort:5,smartSubsample:true}).toFile('assets/'+key+'.webp');
    }
  }
})();
