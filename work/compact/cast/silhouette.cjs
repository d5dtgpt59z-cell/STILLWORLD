global.window=global;require(process.cwd()+'/assets.js');
const cast=require(process.cwd()+'/compact/cast.cjs'),sharp=require('sharp'),fs=require('fs'),regions=require(process.cwd()+'/compact/regions.cjs'),pw=require('playwright');
const files=Object.fromEntries(Object.entries(ArtFiles).filter(([id])=>!regions[id]));
(async()=>{
const bank=await cast(files);
const rows=Object.entries(bank);const layout=require(process.cwd()+'/combat/cels.js');
const mask={};let attacks=0,largest=0,low=Infinity,drift=0;
for(const [id,[url,w,h]] of rows){
 const src=sharp(files[id]);if(!(await src.metadata()).hasAlpha)continue;
 const source=await src.ensureAlpha().raw().toBuffer();let pix=0;
 for(let i=3;i<source.length;i+=4)pix+=source[i]/255;
 mask[id]=pix/(w*h);
 if(!id.endsWith('Motion'))continue;
 const after=await sharp(Buffer.from(url.split(',')[1],'base64')).ensureAlpha().raw().toBuffer();
 for(let cel=0;cel<layout.count;cel++){
  attacks++;let changed=0,covered=0,h1=0,h2=0,sq=0,nn=0;
  for(let y=0;y<layout.height;y++)for(let x=0;x<layout.width;x++){
   const i=4*((y+Math.floor(cel/layout.columns)*layout.height)*w+x+(cel%layout.columns)*layout.width);
   const a=source[i+3],b=after[i+3]; 
   if(a>127){h1=y;covered++;}if(b>127)h2=y;
   if((a>127)!==(b>127))changed++;
   for(let j=0;j<3;j++){const d=(source[i+j]*a-after[i+j]*b)/255;sq+=d*d;nn+=a||b?1:0}
  }
  if(!covered||!h2)throw Error(id+' empty '+cel);
  largest=Math.max(largest,changed/covered);
  drift=Math.max(drift,Math.abs(h1-h2));
  low=Math.min(low,10*Math.log10(255*255*nn/sq));
 }
}
console.log('tested',attacks,'minimum visible PSNR',low,'max alpha occupancy change',largest,'max silhouette bottom drift',drift);
const browsers={chromium:'chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell',webkit:'webkit-2336/pw_run.sh',firefox:'firefox-1572/firefox/Nightly.app/Contents/MacOS/firefox'};
for(const [engine,path] of Object.entries(browsers)){
 const browser=await pw[engine].launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/'+path,headless:true});
 try{
 const page=await browser.newPage();const test=rows.filter(([k])=>k in mask);const errors=[];let drift=0;
 while(test.length){
 const results=await page.evaluate(async imgs=>Promise.all(imgs.map(async ([id,[url,w,h]])=>{
  const img=new Image();img.src=url;await img.decode();
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);const bits=ctx.getImageData(0,0,w,h).data;let sum=0;
  for(let i=3;i<bits.length;i+=4)sum+=bits[i]/255;c.width=c.height=1;return [id,sum/(w*h)];
 })),test.splice(0,6));
 for(const [id,c] of results){let d=Math.abs(c-mask[id]);if(d>0.01)errors.push([id,d]);drift=Math.max(d,drift)}
 }
 console.log(engine,browser.version(),Object.keys(mask).length,errors,'worst mean alpha deviation',drift);
 }finally{await browser.close()}
}
})()
