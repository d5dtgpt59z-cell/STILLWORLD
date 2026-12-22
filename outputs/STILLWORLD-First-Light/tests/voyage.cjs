// Check native room coordinates, story bindings and the two playable instruments.
// Run with node tests/voyage.cjs from the extracted game.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const w={};w.window=w;
function run(file){vm.runInNewContext(read(file),w,{filename:file})}
for(const f of ['type','towns','grove/places','grove/walk','grove/inside','writing','voyage/places'])run(f+'.js');
const old=new Set(Object.keys(w.ChapterLines));
for(const f of ['line','games','organ','rest'])run('voyage/'+f+'.js');
const result={locations:0,stops:0,patrols:0,dialogues:0,lines:0,states:0,pours:0,tones:0};
const scripts=read('voyage/line.js')+read('voyage/rest.js');
const roster=read('game.js').match(/const speaker=\(\{(.+?)\}\)\[/)[1];
const actors=new Set([...roster.matchAll(/([A-Z]):'/g)].map(m=>m[1]));
for(const [key,lines] of Object.entries(w.ChapterLines)){
  if(old.has(key))continue;
  result.dialogues++;
  for(const row of lines.split('\n')){
    assert(actors.has(row[0])&&/^[A-Z][0-5] .+/.test(row),key+' '+row);
    assert(row.slice(3).split(/\s+/).every(word=>w.RidgeType.width(word)<=544));
    result.lines++
  }
}
for(const [,key] of scripts.matchAll(/'([as][A-Z][a-zA-Z]+)'/g)){
  assert(w.ChapterLines[key],key)
}
const {TrailGrowth:G}=require('../combat/growth.js');
const keys=new Set(),api={keys,checkpoint(){},step(){},fx(){},live(){},music:{cue(){}},
  ok:k=>k==='KeyE',direction:k=>Number(k==='KeyD')-Number(k==='KeyA')};
w.TrailGrowth=G;w.TideUI={};
for(const story of [w.SoundingLine,w.LongRest]){
 for(const [name,room] of Object.entries(story.rooms)){
   result.locations++;
   assert(fs.existsSync(path.join(__dirname,'../assets',room.art+'.png')));
   const walk=w.TrailWalk(api,G.restore(),()=>room,()=>room.scale||1);
   const reachable=([x,y],label,radius=0)=>{
     for(let a=-radius;a<=radius;a+=2)for(let b=-radius;b<=radius;b+=2)if(walk.open(x+a,y+b))return;
     throw Error(name+' '+label+' outside walkable bounds')
   };
   reachable(room.spawn,'entry');
   for(const [id,x,y,reach] of room.stops){
     assert(reach>=48);reachable([x,y],id,8);result.stops++
   }
   for(const [id,x,y] of room.mobs||[]){
     reachable([x,y],id);result.patrols++
   }
   if(!room.desk)continue;
   const [,x,y]=room.stops[0];
   const im={[room.art]:{width:1672,height:941}};
   for(const zoom of [0,1,2]){
     const cam=w.IndoorView.camera(room,im,{x,y},zoom,false);
     assert((room.desk[2]-48*room.desk[3])*cam.z-cam.y>=38);
     assert(y*cam.z-cam.y<=420);
   }
 }
}
const cap=[8,5,3],all=[[8,0,0]],seen=new Set();
for(const a of all){
  if(seen.has(a.join()))continue;
  seen.add(a.join());
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const n=Math.min(a[i],cap[j]-a[j]);
    if(i!==j&&n>0){const t=a.slice();t[i]-=n;t[j]+=n;all.push(t)}
  }
  if(a.join()==='4,4,0')continue;
  const b={tanks:a.slice()},g=w.VoyageGames(api,b,()=>{});g.open('balance');
  for(let turns=0;turns<16&&g.active();turns++){
    g.key('KeyR');g.key('KeyE');result.pours++;
    assert.equal(b.tanks.reduce((x,y)=>x+y),8);
    assert(b.tanks.every((v,i)=>v>=0&&v<=cap[i]))
  }
  result.states++;assert(!g.active());assert.equal(b.tanks.join(),'4,4,0')
}
const notes=[],solved=[],book={};
api.fx=id=>{if(id.startsWith('pipe:'))notes.push(Number(id.slice(5)))};
const instrument=w.VoyageGames(api,book,id=>solved.push(id));
instrument.open('organ');instrument.key('KeyS');
for(let i=0;i<90;i++)instrument.tick(.05);
assert.deepEqual(notes,[62,69,64,62]);
result.tones=notes.length;
for(const k of 'EDDDDEAAAEWAE')instrument.key('Key'+k);
assert.equal(solved[0],'organ');
instrument.open('focus');instrument.key('KeyX');assert(!instrument.active());
instrument.open('focus');
for(const k of 'RRRRRE')instrument.key('Key'+k);
assert.equal(solved[1],'focus');
console.log(JSON.stringify(result,null,2));
