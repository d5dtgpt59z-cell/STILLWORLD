'use strict';
const assert=require('node:assert/strict');
global.window=global;
Object.assign(global,{ChapterLines:{},Crossings:{15:{rooms:{lastStep:{}}}},CrossingRooms:{7:{lane:{},home:{}}}});
require('../quests/stories.js');
require('../sequel/morning.js');
const story=Crossings[16];
const gallery=(flags={},p={},b={})=>story.album({flag:id=>flags[id]},b,p);
const page=(pages,name)=>pages.find(q=>q.title===name);
const sparse=gallery();
assert(!page(sparse,'The nursery register'));
assert(!page(sparse,'The missing board'));
assert(!page(sparse,'Under the table'));
assert(!page(sparse,'Last Watch'));
for(const n of ['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'])assert(page(sparse,n));
for(const reply of [0,1]){
 const flags={namesDeep:reply,ledgerDeep:true,lanes_bay_home:true,lanes_bay_lit:true,
   reliefRun:true,witnessWire:true,fireDeep:true,record_vault:true,millReplies:Array(7).fill('wait'),
   tidePet:true,meal13:true,sharedPot:true,handRoute:reply,chartPublic:reply,childrenFirst:reply,warnPilots:reply};
 const p={quests:Array.from({length:8},()=>({step:3,reply})),pets:{purl:{evolved:true},nib:{}}};
 const roll=gallery(flags,p);
 for(const q of PersonalStories)assert(roll.some(row=>row.after===q.keeps[reply]));
 assert(page(roll,'The missing board').after.includes('Nettie'));
 assert(page(roll,'Under the table').line.includes('Hearth guardian'));
 assert(page(roll,'Under the table').after.includes('Brine'));
 assert(page(roll,'The nursery register').line.includes(reply?'wall':'envelopes'));
 assert(page(roll,'The Saltmead crossing').line.includes(reply?'pilots':'lower works'));
 assert(page(roll,'Seven replies'));
 assert(page(roll,'Last Watch').after.includes('signal fire'));
 assert(roll.every(row=>row.art&&row.line&&row.after));
}
for(const film of [true,false])for(const hill of [true,false]){
 const b={boots:true,call:hill},spoken=[],api={flag:()=>false,
  say(keys,done){spoken.push(...[keys].flat());done?.()},
  choose(question,options,cb){cb(0)},
  playFilm(id,done){assert.equal(id,'morning');if(film)done();return film}
 };
 const visit=id=>story.visit(id,{api,b,save:k=>b[k]=true,finish:()=>b.completed=true});
 visit('meal');assert(b.meal&&b.tea&&b.call);
 assert.equal(spoken.includes('dReturn'),!hill);
 visit('window');assert(b.completed);assert.equal(spoken.includes('dLater'),!film);
}
console.log('Morning album, eight quest endings, route choices and both window paths passed.');
