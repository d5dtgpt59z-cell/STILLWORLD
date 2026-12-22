// Chapters 5–7. Run from any directory with node tests/crossing-rules.cjs.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {TrailGrowth:G}=require('../combat/growth.js');
const {BellBattle:{rules}}=require('../combat/battle.js');
const file=name=>path.join(__dirname,'..',name),read=name=>fs.readFileSync(file(name),'utf8');
const w={TrailGrowth:G,TideUI:{}};w.window=w;
function run(name){vm.runInNewContext(read(name+'.js'),w,{filename:name+'.js'})}
for(const name of ['type','towns','grove/places','grove/walk','grove/inside','writing','voyage/places','voyage/line','voyage/rest','crossing/rooms','crossing/games'])run(name);
const api={keys:new Set(),live(){},fx(){},checkpoint(){},ok:key=>key==='KeyE'};
const result={rooms:0,stops:0,shops:0,monsters:0,dialogues:0,lines:0,routes:0,solutions:0,hintStates:{}};

// The second column is a full keyboard solution. The third resumes after
// leaving with X at the marked break (cursor and held tag are transient).
const locks={
 ballast:[[0,0,0,0],'E DEDDE','DEDDE',['E','DE','DDE','DDDE'],15],
 splice:[[1,2,0],'EDDE AEDE','DEDE',['EDE','EDDE','DEDE'],5],
 twins:[[-2,1],'W WDSE','WDSE',['W','S','DW','DS'],144],
 press:[[],'DE AEDDE','EDDE',['E','DE','DDE'],3],
 gears:[[2,1,1],'E DEEDE','DEEDE',['E','DE','DDE'],31],
 load:[[],'DE AEDDE','EDDE',['E','DE','DDE'],3]
};
function play(id,book,keys){
 const solved=[];
 let saved;
 const input={...api,checkpoint(){saved=JSON.stringify(book)}};
 const game=w.CrossingGames(input,book,which=>solved.push(which));
 game.open(id);assert(game.active()&&game.help().length>0,id);
 for(const key of keys){
   if(!game.active())break;
   game.key('Key'+key)
 }
 assert.deepEqual(solved,game.active()||keys.endsWith('X')?[]:[id],id+' '+keys);
 if(keys.endsWith('X'))assert(!game.active(),id+' close');
 if(!game.active())assert.equal(saved,JSON.stringify(book),id+' checkpoint');
 if(solved.length){
   // The story commits on dialogue completion. An interruption before that
   // must leave a playable mechanism on disk.
   assert.deepEqual([...book.work[id]],locks[id][0],id+' reset');
   return null
 }
 return book.work[id]
}
for(const [id,[initial,manual,resume,moves,count]] of Object.entries(locks)){
 const [start,end]=manual.split(' '),hint=id==='twins'?'R':'RE',tips=id==='twins'?'R'.repeat(12)+'E':'RE'.repeat(16);
 for(const help of [false,true])for(const abandon of [false,true]){
   let book={};
   const first=help?hint:start,rest=help?tips:abandon?resume:end;
   if(abandon){
     const partial=play(id,book,first+'X');
     assert.notDeepEqual([...partial],initial,id+' no progress');
     book=JSON.parse(JSON.stringify(book))
   }
   assert.equal(play(id,book,(abandon?'':first)+rest),null,id+' '+JSON.stringify({help,abandon}));
   result.solutions++
 }
 // Enumerate every reachable unsolved position, including wrong turns.
 const queue=[initial],seen=new Set();
 for(const position of queue){
   if(seen.has(position.join()))continue;
   seen.add(position.join());
   const attempt=keys=>play(id,{work:{[id]:position.slice()}},keys);
   assert.equal(attempt(tips),null,id+' help from '+position);
   for(const keys of moves){const next=attempt(keys);if(next)queue.push(next)}
 }
 assert.equal(seen.size,count,id+' state space');result.hintStates[id]=seen.size
}

// Flood from each spawn on the actual collision mask. Test that every
// interaction can win the range comparison even with other posts present.
function inspect(name,room){
 const data=fs.readFileSync(file('assets/'+room.art+'.png'));
 const width=data.readUInt32BE(16),height=data.readUInt32BE(20);
 assert.deepEqual([width,height],[1672,941],name);
 const {open}=w.TrailWalk(api,G.restore(),()=>room,()=>room.scale);
 function inside([x,y]){assert(x>=0&&x<width&&y>=0&&y<height,name+' outside art '+[x,y])}
 for(const poly of [room.bounds,...room.holes||[]]){
   assert(poly.length>=3,name);poly.forEach(inside)
 }
 const [sx,sy]=room.spawn,posts=[...room.stops,...room.mobs||[]],missing=new Set();
 assert(open(sx,sy),name+' spawn');
 for(const post of posts){
   const [id,x,y,r,ax,ay,label]=post;
   inside([x,y]);assert(!missing.has(id),name+' duplicate '+id);missing.add(id);
   assert(r>=48&&open(x,y),name+' '+id+' at '+[x,y]);
   if(room.stops.includes(post)){inside([ax,ay]);assert(label?.length>0,id)}
 }
 const queue=[[sx,sy]],seen=new Set([sy*width+sx]);
 for(const [x,y] of queue){
   let best=null,limit=1;
   for(const [id,u,v,r] of posts){
     const d=Math.hypot(x-u,y-v)/r;
     if(d<=limit){limit=d;best=id}
   }
   missing.delete(best);
   if(!missing.size)break;
   for(const [dx,dy] of [[8,0],[-8,0],[0,8],[0,-8]]){
     const u=x+dx,v=y+dy,k=v*width+u;
     if(seen.has(k)||!open(u,v)||!open(x+dx/2,y+dy/2))continue;
     seen.add(k);queue.push([u,v])
   }
 }
 assert.equal(missing.size,0,name+' unreachable '+[...missing]);
 if(room.desk){
   const [,x,y]=room.stops[0],im={[room.art]:{width,height}};
   assert(fs.existsSync(file('assets/'+room.staff+'.png')),name+' shopkeeper');
   assert(!open(room.desk[1],room.desk[2]),name+' counter');
   for(const zoom of [0,1,2]){
     const cam=w.IndoorView.camera(room,im,{x,y},zoom,false);
     assert((room.desk[2]-48*room.desk[3])*cam.z-cam.y>=38,name+' keeper clipped');
     assert(y*cam.z-cam.y<=420,name+' player clipped')
   }
   result.shops++
 }
 result.rooms++;result.stops+=room.stops.length;
 return open
}
const masks={},slots=new Set(),p=G.restore();
assert(G.beginChapter(p));assert(G.recruit(p));
for(let n=3;n<=7;n++){
 assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1));
 if(n<5)continue;
 for(const [name,room] of Object.entries(w.CrossingRooms[n])){
   masks[name]=inspect(name,room);
   for(const [slot] of room.mobs||[]){
     assert(!slots.has(slot),'duplicate '+slot);slots.add(slot);
     const kind=slot.startsWith('voyageWild')?'ray':slot;
     assert(rules.rooms[kind]?.length&&rules.rooms[kind].every(id=>rules.foes[id]),slot);
     assert(G.award(p,kind,slot),slot);
     assert.equal(G.award(p,kind,slot),null,slot+' paid twice');
     result.monsters++
   }
 }
 assert.deepEqual(G.restore(p),p)
}
assert.equal(result.rooms,15);assert.equal(result.shops,3);
assert.deepEqual(slots,new Set(['voyageWild4','voyageWild5','trawl','winch','voyageWild6','voyageWild7','watch','clerk','voyageWild8','voyageWild9','escort','governor']));

// Follow the chapter's own highlighted objectives. Stub the shop and dialogue
// boxes, then compare the direct and prepared victories for both choices.
function follow(story,choice,prepare){
 const b={},p={grants:{},clears:{}},opened=[];
 let finished=false;
 const api={
   flag:()=>!!choice,book(){},tip(){},choose:(q,choices,cb)=>cb(choice),fx(){},music:{cue(){}},
   say(keys,then){for(const key of [keys].flat())assert(w.ChapterLines[key],key);then?.()}
 };
 const journey={
   api,b,p,save:key=>{b[key]=true},grant:key=>{p.grants[key]=1},join:()=>{b.joined=true},
   finish:()=>{finished=true},goal:()=>story.goal(b,p)[1],
   open(lock){opened.push(lock);story.solve(lock,journey)},
   place(room){b.room=room;api.say(story.arrival(b,api)||[]);b['seen_'+room]=true}
 };
 journey.place(Object.keys(story.rooms)[0]);
 for(let steps=0;!finished&&steps<32;steps++){
   const room=story.rooms[b.room];
   if((!prepare||b.prepared)&&room.mobs?.some(([id])=>id===story.boss))p.clears[story.boss]=true;
   const [id]=story.goal(b,p);
   assert(room.stops.some(([key])=>key===id),b.room+' unknown goal '+id);
   assert.notEqual(story.point(id,b,p),false,b.room+' hidden goal '+id);
   story.visit(id,journey)
 }
 assert(finished,story.score+' stalled in '+b.room);
 assert.equal(!!b.prepared,prepare);assert(p.clears[story.boss]);
 assert.equal(opened.length,2);
 result.routes++;
 return opened
}

const roster=read('game.js').match(/const speaker=\(\{(.+?)\}\)\[/)[1];
const actors=new Map([...roster.matchAll(/([A-Z]):'([^']+)'/g)].map(([,id,name])=>[id,name]));
const cast=new Set(),installed=new Set();
for(const [chapter,script] of [[5,'quay'],[6,'city'],[7,'spire']]){
 const old=new Set(Object.keys(w.ChapterLines)),src=read('crossing/'+script+'.js');
 run('crossing/'+script);
 const story=w.Crossings[chapter];
 assert(story,script+' chapter missing');assert.equal(story.rooms,w.CrossingRooms[chapter]);
 assert(slots.has(story.boss)&&w.ChapterLines[story.won],script+' boss');
 function entrance(room,x,y){
   assert(story.rooms[room],script+' unknown room '+room);
   if(x!==undefined)assert(masks[room](+x,+y),room+' arrival '+[x,y])
 }
 entrance(...story.revisit);
 for(const room of Object.values(story.rooms))for(const [id] of room.stops){
   assert(src.includes("case '"+id+"':"),script+' missing interaction '+id)
 }
 for(const [,room,x,y] of src.matchAll(/place\('(\w+)'(?:,\s*(\d+),\s*(\d+))?/g))entrance(room,x,y);
 for(const choice of [0,1])for(const prepare of [false,true]){
   for(const id of follow(story,choice,prepare))installed.add(id)
 }
 for(const [,key] of src.matchAll(/'([qct][A-Z]\w+)'/g))assert(w.ChapterLines[key],script+' '+key);
 for(const [key,lines] of Object.entries(w.ChapterLines)){
   if(old.has(key))continue;
   result.dialogues++;
   for(const row of lines.split('\n')){
     assert(actors.has(row[0])&&/^[A-Z][0-5] .+/.test(row),key+' '+row);
     cast.add(actors.get(row[0]));
     assert(row.slice(3).split(/\s+/).every(word=>w.RidgeType.width(word)<=544),key+' '+row);
     result.lines++
   }
 }
}
for(const [,key] of read('crossing/view.js').matchAll(/'([qct][A-Z]\w+)'/g))assert(w.ChapterLines[key],'scene '+key);
assert.deepEqual(installed,new Set(Object.keys(locks)));
for(const name of ['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush','Kit','Ivo','Dad','Mrs. Fenn'])assert(cast.has(name),'missing '+name);
console.log(JSON.stringify(result,null,2));
