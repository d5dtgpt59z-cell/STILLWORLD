// Check the full PCM output and scene routing without a browser or audio device.
'use strict';
global.window=global;
const assert=require('node:assert/strict');
require('../audio/motifs.js');
require('../audio/bank.js');
require('../audio/score.js');
require('../combat/sound.js');
const H=HomeThemes,ctx={createBuffer(n,len,sr){
 const samples=Array.from({length:n},()=>new Float32Array(len));
 return {duration:len/sr,getChannelData:i=>samples[i]};
}};
const melody=id=>H.sheet(id).events.filter(e=>e[4]==='pipe'&&e[5]===-.1).map(e=>e[1]);
assert.deepEqual(melody('childhood').slice(0,2),[69,73]);
assert.deepEqual(melody('morningAfter').slice(0,12),[69,73,71,68,66,69,71,73,76,73,71,69]);
const profile={};
for(const id of H.ids){
 const now=performance.now(), b=H.render(ctx,id), ms=Math.round(performance.now()-now);
 let peak=0,sum=0,seam=0;
 for(let i=0;i<2;i++){
   const a=b.getChannelData(i);
   for(const x of a){peak=Math.max(peak,Math.abs(x));sum+=x*x}
   seam=Math.max(seam,Math.abs(a[0]-a.at(-1)));
 }
 const rms=Math.sqrt(sum/(2*b.getChannelData(0).length));
 profile[id]={seconds:+b.duration.toFixed(3),peak:+peak.toFixed(4),rms:+rms.toFixed(4),seam:+seam.toFixed(4),ms};
 assert(peak<1&&rms>.01&&seam<.04,JSON.stringify(profile[id]));
 assert(!ScoreFiles[id]);
}
const route=(stage,room,win=false)=>H.route(GameScore.place(stage,room),stage,room,null,null,false,null,win);
assert.equal(route('spire','lane'),'street');
assert.equal(route('spire','home'),'father');
assert.equal(route('spire','red'),'pip');
assert.equal(route('minutes','measure',true),'hushAfter');
assert.equal(route('minutes','measure'),'archive');
assert.equal(route('minutes','lastStep'),'hushAfter');
assert.equal(H.route('road',null,null,'foot',false,true),'broken');
assert.equal(H.route('road',null,null,'air'),'flight');
assert.equal(H.route('road',null,null,'mount'),'ship');
assert.equal(H.route('homecoming',null,null,'air',true),'ship');
const sound=BattleSound();
sound.reset(false,'archive');
for(let i=1;i<=3;i++){
 assert.equal(sound.score,'heart'+i);
 assert.equal(H.route(sound.score,'minutes','measure'),sound.score);
 if(i<3)sound.event('phase');
}
sound.event('end',{result:'win'});assert.equal(sound.score,'hushAfter');
sound.reset(false,'archive');assert.equal(sound.score,'heart1');
sound.end('loss');assert.equal(sound.score,'loss');
sound.reset(false,'governor');assert.equal(sound.score,'final');
sound.end('win');assert.equal(sound.score,'win');
for(const id of ['home_wait','home_silence'])assert.equal(H.film(null,null,id,10),true);
assert.equal(H.film(null,null,'old',10),false);
console.log(JSON.stringify(profile,null,2));
