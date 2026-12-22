const {chromium}=require('../../compact/qa/py/playwright/driver/package'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch();try{
const p=await browser.newPage({viewport:{width:960,height:540}}),src=path.resolve('../../../outputs/STILLWORLD-First-Light/'),errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.addScriptTag({path:src+'/world/landship.js'});
const art=Object.fromEntries(['vennField','pipField'].map(k=>[k,'data:image/png;base64,'+fs.readFileSync(src+'/assets/'+k+'.png').toString('base64')]));
const report=await p.evaluate(async art=>{
 const im={};for(let [k,v] of Object.entries(art)){let img=im[k]=new Image;img.src=v;await img.decode()}
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;let c=canvas.getContext('2d',{willReadFrequently:true});document.body.append(canvas);let ride=Landship(c,im);
 let summary=[];for(let who of ['venn','pip'])for(let dir of ['N','E','S','W']){
 let start=performance.now();for(let i=0;i<144;i++){c.clearRect(360,80,240,216);ride(480,270,i/48,dir,Math.min(i/60,1),who)}
 const mspf=(performance.now()-start)/144;
 let minX=960,minY=540,maxX=0,maxY=0,w=0,h=0,states=new Set();
 for(let i=0;i<96;i++){
   c.clearRect(360,80,240,216);ride(480,270,3+i/24,dir,i<24?0:i<48?.46:1,who);
   const pic=c.getImageData(360,80,240,216);let a=999,b=999,d=0,e=0,hash=17;
   for(let y=0;y<216;y++)for(let x=0;x<240;x++){const off=(y*240+x)*4;
   if(pic.data[off+3]>180){a=Math.min(a,x);b=Math.min(b,y);d=Math.max(d,x);e=Math.max(e,y);hash=Math.imul(hash^pic.data[off],31)>>>0}}
   if(a<=8||b<=16||d>=232||e>=208||e-b<114||d-a<90)throw Error('bounds '+[who,dir,i,a,b,d,e]);
   states.add(hash);minX=Math.min(minX,a);minY=Math.min(minY,b);maxX=Math.max(maxX,d);maxY=Math.max(maxY,e);w=Math.max(w,d-a+1);h=Math.max(h,e-b+1)
 }
 summary.push({who,dir,width:w,height:h,maxXOffset:Math.max(120-minX,maxX-120),maxYOffset:maxY-190,states:states.size,mspf:mspf.toFixed(3)})
 }
 return summary
},art);console.log(report,errors);fs.writeFileSync('ship-qa.json',JSON.stringify({report,errors},null,2))
}finally{await browser.close()}})()
