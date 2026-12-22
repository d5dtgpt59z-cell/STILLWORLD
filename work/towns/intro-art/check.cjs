const {chromium}=require('../../compact/qa/py/playwright/driver/package'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const browser=await chromium.launch({args:['--allow-file-access-from-files']}); try{
let p=await browser.newPage({viewport:{width:640,height:360}}); const errors=[];
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')console.error('console',m.text().slice(0,150))});
await p.goto(pathToFileURL(path.resolve('../../../outputs/STILLWORLD-First-Light/theater/stage.html')).href+'#ridge');
console.log('errors',errors); console.log(await p.evaluate('ready'));
const checks=await p.evaluate(async()=>{
const {stage,scene,seek,audio,im}=window.project;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
need(stage.frames===1152&&StillTheater.frames(Reels.opening)===864,'runtime');
const lines=scene.captions.map(([a,b,s,t])=>[a,b,s,t,t.split('\n').map(l=>RidgeType.width(l)),stage.render(a).speaker===s&&stage.render(b-1).line===t&&stage.render(b).line!==t]);
const stills={};
for(const f of [48,80,84,144,191,202,216,225,240,256,282,288,328,351,493,731,1070]){
let a=stage.render(f);const first=a.canvas.toDataURL('image/png');stage.render(0);stage.render(1151);need(first===stage.render(f).canvas.toDataURL('image/png'),'seek '+f);stills[f]=first.split(',')[1];}
return {lines,stills}
});
for(let [i,b] of Object.entries(checks.stills))fs.writeFileSync('ridge-'+i+'.png',Buffer.from(b,'base64'));
console.log(checks.lines);
let metrics=await p.evaluate(async()=>{
const {stage,scene,seek,audio,im}=window.project;
const ac=new OfflineAudioContext(2,48000*48,48000);
const mix=await StillTheater.mix(ac,ac.destination,scene,audio,{offline:true});
const out=await ac.startRendering();
const peaks=[];let max=0;
for(let sec=0;sec<48;sec++){
let sum=0; for(let channel=0;channel<2;channel++) {
const data=out.getChannelData(channel);
for(let i=sec*48000;i<(sec+1)*48000;i++){sum+=data[i]**2;max=Math.max(max,Math.abs(data[i]));}}
peaks.push(Math.round(10*Math.log10(sum/96000)))}
const missing=[];for(let f=0;f<288;f++){const ctx=stage.render(f).canvas.getContext('2d');if(!ctx.getImageData(0,0,1,1).data[3])missing.push(f)}
return {max,peaks,missing,voiced:mix.voiced}
});
console.log(metrics,errors);fs.writeFileSync('test.json',JSON.stringify({lines:checks.lines,metrics,errors},null,2))
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
