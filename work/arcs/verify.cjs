const fs=require('fs'),vm=require('vm'),assert=require('assert'),read=f=>fs.readFileSync(f,'utf8'),dir='staging/STILLWORLD-Compact/',scenes=JSON.parse(read('qa/scenes.json')),ctx={ChapterLines:{}};ctx.window=ctx;
vm.runInNewContext(read(dir+'quests/stories.js'),ctx)
const {PersonalStories:q,PersonalArc:arc,ChapterLines:c}=ctx;
let cases=0;
for(const [i,entries] of Object.values(scenes).entries()){
 const [seed,,,,hooks]=Object.keys(entries);
 assert.equal(arc(seed,{},'A'),'A\n'+entries[seed]);assert.equal(q[i].won,entries.won)
 for(const key of hooks.split(' ')){
  for(const step of [-1,0,1,2,3])for(let reply of [0,1]){
   const p=step<0?{}:{quests:{[i]:{step,reply}}};
   assert.equal(arc(key,p,'A'),'A\n'+entries[step===3?'route'+reply:hooks]);
   if(step===2)assert.equal(arc(q[i].id+'end',p,'A'),entries['end'+reply]);
   assert.equal(q[i].echo[reply],entries['echo'+reply]); cases++
  }
 }
}
console.log('Passed',cases,'rescue cases');
fs.writeFileSync('qa/answers.json',JSON.stringify(q.map(x=>x.answers)));
