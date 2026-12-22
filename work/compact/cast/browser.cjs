global.window=global;require(process.cwd()+'/assets.js');
const cast=require(process.cwd()+'/compact/cast.cjs'),sharp=require('sharp'),fs=require('fs'),regions=require(process.cwd()+'/compact/regions.cjs'),pw=require('playwright');
const files=Object.fromEntries(Object.entries(ArtFiles).filter(([id])=>!regions[id]));
(async()=>{
const bank=await cast(files);
const browsers={chromium:'chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell',webkit:'webkit-2336/pw_run.sh',firefox:'firefox-1572/firefox/Nightly.app/Contents/MacOS/firefox'};
for(const [engine,path] of Object.entries(browsers)){
  const browser=await pw[engine].launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/'+path,headless:true});
  try{
    const page=await browser.newPage();const rows=Object.entries(bank);const t=performance.now();const failed=[];
    while(rows.length){
      const result=await page.evaluate(async imgs=>Promise.all(imgs.map(async ([id,[url,w,h]])=>{
        try{
          const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=w;c.height=h;
          const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);const bits=ctx.getImageData(0,0,w,h).data;
          let live=0;for(let i=3;i<bits.length;i+=4)if(bits[i]>50)live++;
          c.width=c.height=1;
          if(live===0)return [id,'empty'];
          if(Math.abs(img.width*h-img.height*w)>w)return [id,'ratio'];
          return null;
        }catch(e){return [id,String(e)]}
      })),rows.splice(0,5));
      failed.push(...result.filter(Boolean))
    }
    console.log(engine,browser.version(),Object.keys(bank).length,failed,Math.round(performance.now()-t))
  }finally{await browser.close()}
}
})();
