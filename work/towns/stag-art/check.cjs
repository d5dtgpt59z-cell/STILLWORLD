const {chromium}=require('../../compact/qa/py/playwright/driver/package'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch();try{
const p=await browser.newPage({viewport:{width:960,height:540}}),src=path.resolve('../../../outputs/STILLWORLD-First-Light/'),errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.addScriptTag({path:src+'/world/stag.js'});
const art=Object.fromEntries(['vennField','pipField'].map(k=>[k,'data:image/png;base64,'+fs.readFileSync(src+'/assets/'+k+'.png').toString('base64')]));
const report=await p.evaluate(async art=>{
 const im={};for(let [k,v] of Object.entries(art)){let img=im[k]=new Image;img.src=v;await img.decode()}
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;let c=canvas.getContext('2d');document.body.append(canvas);let ride=BriarStag(c,im);
 let summary=[];for(let who of ['venn','pip'])for(let dir of ['N','E','S','W']){
 let start=performance.now();
 for(let i=0;i<96;i++){c.clearRect(0,0,960,540);ride(480,270,i/48,dir,Math.min(i/45,1),who,i<60?0:(i-60)/36)}
 const mspf=(performance.now()-start)/96;
 const pic=c.getImageData(0,0,960,540);let a=999,b=999,d=0,e=0;
 for(let y=0;y<540;y++)for(let x=0;x<960;x++){if(pic.data[4*(960*y+x)+3]>180){a=Math.min(a,x);b=Math.min(b,y);d=Math.max(d,x);e=Math.max(e,y)}}
 if(a<400||b<110||d>560||e>280||e-b<72||d-a<42)throw Error('bounds '+[who,dir,a,b,d,e]);
 summary.push({who,dir,width:d-a+1,height:e-b+1,mspf:mspf.toFixed(3)})
 }
 return summary
},art);console.log(report,errors);fs.writeFileSync('metrics.json',JSON.stringify({report,errors},null,2))
}finally{await browser.close()}})()
