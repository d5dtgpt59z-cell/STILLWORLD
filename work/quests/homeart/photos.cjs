const {chromium}=require('playwright'),fs=require('fs');
const routes=require('../routes.json');
(async()=>{
const browser=await chromium.launch({executablePath:chromium.executablePath().replace('1234','1254')});try{
const page=await browser.newPage({viewport:{width:960,height:540}});
page.on('pageerror',e=>console.log('browser:',e.message));
await page.goto('file://'+process.cwd()+'/index.html');
await page.waitForFunction(()=>window.sliceReady);
await page.evaluate(async()=>{
 const c=document.createElement('canvas');c.width=960;c.height=540;
 const im={};await Promise.all(Object.entries(ArtFiles).map(([id,src])=>new Promise(r=>{const img=new Image();img.onload=r;img.onerror=r;img.src=src;im[id]=img})));
 const noop=()=>{},snapshots={};document.body.replaceChildren(c);
 window.qa={snapshots,api:{im,c:c.getContext('2d'),checkpoint:noop,keys:new Set(),tip:noop,ok:k=>k==='KeyE',fx:noop,step:noop,zoom:1},
 snap:(q,key)=>{q.draw(false);const pic=document.createElement('canvas');pic.width=960;pic.height=540;pic.getContext('2d').drawImage(c,0,0);snapshots[key]=pic;return true}};
});
for(let i=0;i<8;i++){
 const shots=await page.evaluate(({i,route})=>{
   const {api,snap}=qa;
   const p={lineup:[i,(i+1)%8,(i+2)%8]};
   const r={step:0};
   const q=QuestPlace(api,p,i,r,{solved(){r.step=1}});
   const tap=k=>{q.key('Key'+k.toUpperCase());q.tick(.05)};
   const go=id=>{
     const [x,y]=route[id];
     for(let j=0;j<11;j++){
       const {x:a,y:b}=q.state(),dx=x-a,dy=y-b;
       if(Math.max(Math.abs(dx),Math.abs(dy))<12)break;
       const dirs=[];
       if(Math.abs(dx)>=12)dirs.push(dx>0?'KeyD':'KeyA');
       if(Math.abs(dy)>=12)dirs.push(dy>0?'KeyS':'KeyW');
       const step=Math.min(...[dx,dy].map(Math.abs).filter(n=>n>=12)),n=Math.max(1,Math.round(step*Math.sqrt(dirs.length)/12.5));
       for(const k of dirs.concat('ShiftLeft'))api.keys.add(k);
       for(let z=0;z<n;z++)q.tick(.05);api.keys.clear();q.tick(.05)
     }
   };
   let out={};for(let id of ['trail','tool','trial']){go(id);tap('e')}
   for(let k of route.answer.slice(0,-1))tap(k);
   out.trial=snap(q,'trial');tap(route.answer.at(-1));q.tick(.67);out.solved=snap(q,'solved');
   go('boss');out.boss=snap(q,'boss');return out
 },{i,route:routes[i]});
 for(const which of Object.keys(shots)){await page.evaluate(k=>qa.api.c.drawImage(qa.snapshots[k],0,0),which);await page.screenshot({path:__dirname+'/vow'+i+'-'+which+'.png'})}
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
