const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const p=await browser.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(['warning','error'].includes(m.type()))errs.push(m.text())});
  await p.setContent('<button onclick="GameScore.unlock()">Play</button>');
  for(const path of ['audio/bank.js','audio/motifs.js','audio/score.js','combat/sound.js'])await p.addScriptTag({path});
  await p.click('button');
  const report=await p.evaluate(async()=>{
   const result={},films={};
   for(const id of [...HomeThemes.ids,'hushAfter']){
    const t=performance.now();
    GameScore.mix(id,false,false);
    await Promise.resolve();
    const state=GameScore.state();
    if(state.failed||state.playing!==(id==='hushAfter'?'':id)||state.cached.length>2)throw Error(JSON.stringify(state));
    result[id]=Math.round(performance.now()-t);
    if(id==='childhood'){GameScore.kettle();GameScore.knock(.39);GameScore.wind()}
   }
   GameScore.mix('hushAfter',true,true);
   if(!GameScore.state().paused||!GameScore.state().muted)throw Error('pause');
   GameScore.mix('morningAfter',false,false);
   for(const id of [...Object.keys(HomeThemes.films),'home_silence','home_wait']){
    const ctx=new OfflineAudioContext(2,22050*3,22050);
    if(!HomeThemes.film(ctx,ctx.destination,id,3))throw Error('film '+id);
    const a=(await ctx.startRendering()).getChannelData(0);
    let peak=0;for(const x of a)peak=Math.max(peak,Math.abs(x));
    if(!(peak<1)||(!peak)!==['home_silence','home_wait'].includes(id))throw Error('peak '+id);
    films[id]=+peak.toFixed(3);
   }
   const accents={};
   for(const wind of [true,false]){
    const ctx=new OfflineAudioContext(2,22050*3,22050);
    HomeThemes.wood(ctx,ctx.destination,wind,.39);
    const a=(await ctx.startRendering()).getChannelData(0);
    let peak=0;for(const x of a)peak=Math.max(peak,Math.abs(x));
    const delay=a.findIndex(x=>Math.abs(x)>.001)/22050;
    if(!(peak>0&&peak<1&&Math.abs(delay-.39)<.002))throw Error('wood');
    accents[wind?'wind':'knock']={peak,delay}
   }
   return {result,films,accents,state:GameScore.state()}
  });
  assert.deepEqual(errs,[]);console.log(JSON.stringify(report,null,2));
 } finally {await browser.close()}
})()
