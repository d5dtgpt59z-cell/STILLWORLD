const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const p=await browser.newPage({viewport:{width:960,height:540}}),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.setContent('<body style="margin:0"><canvas width="960" height="540"></canvas>');
  await p.evaluate(()=>{Object.assign(window,{ChapterLines:{},Crossings:{15:{rooms:{lastStep:{}}}},CrossingRooms:{7:{lane:{},home:{}}}})});
  for(const path of ['type.js','combat/menu-ink.js','home-art.js','quests/stories.js','sequel/morning.js'])await p.addScriptTag({path});
  const data=await p.evaluate(async()=>{
   const im={};await LoadHomeArt(im);
   const api={c:document.querySelector('canvas').getContext('2d'),im,flag:()=>true,reduced:false};
   const b={sat:true,garden:true,reed:true},growth={quests:Array.from({length:8},(_,i)=>({step:3,reply:i%2})),pets:{purl:{evolved:true},nib:{}}};
   const s=Crossings[16],roll=s.album(api,b,growth),min=s.album({...api,flag:()=>false},{},{});
   for(const q of [...min,...roll])if(!im['home_'+q.art])throw Error('missing '+q.art);
   window.render=(i,reduced=false)=>s.credits(i*7+2,{...api,reduced},b,growth);
   roll.forEach((q,i)=>render(i,i%2===0));
   return {roll,min,prev:s.turnPage(0,api,b,growth,-1),next:s.turnPage(7*roll.length-1,api,b,growth,1)}
  });
  assert.deepEqual(errs,[]);assert.equal(data.prev,7*(data.roll.length-1)+.4);assert.equal(data.next,.4);
  for(const i of [0,4,8,11]){await p.evaluate(i=>render(i),i);await p.screenshot({path:'../../work/homecoming/qa/credits'+i+'.png'})}
  console.log(JSON.stringify(data,null,2))
 } finally {await browser.close()}
})()
