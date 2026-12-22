// Campaign boundary, route geometry, puzzle entry and persistent pet rewards.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {TrailGrowth:G}=require('../combat/growth.js');
const {BellBattle}=require('../combat/battle.js');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const w={ChapterLines:{},TrailGrowth:G,BellBattle,MenuInk:()=>({})};
w.window=w;
for(const name of ['campaign','grove/walk','crossing/rooms','crossing/spire','returns/pets','returns/round','returns/games'])
 vm.runInNewContext(read(name+'.js'),w,{filename:name+'.js'});
const {StillCampaign:C,PostPets:P,Crossings:chapters}=w;
const story=chapters[8],guide=read('notes/One-House-at-a-Time-script.md');
assert.equal(C.total,16);assert.equal(C.built,16);
assert.equal(new Set(C.chapters.map(c=>c.title)).size,16);
assert(C.chapters.every((ch,i)=>ch.number===i+1&&!!ch.stage===(i<16)));
assert.equal(C.shortcuts[8],'round');assert.equal(C.shortcuts[9],'soundings');
for(const warn of [true,false])assert.equal(chapters[7].carry({warn}).warnPilots,warn);
const result={chapters:C.total,available:C.built,rooms:0,points:0,lines:0,puzzles:0,forms:0};
for(const [key,lines] of Object.entries(w.ChapterLines)){
 if(!/^(r[A-Z]|pet_|find_)/.test(key))continue;
 for(const entry of lines.split('\n')){
   assert.match(entry,/^[PVS][0-4] .+$/);
   assert(guide.includes(entry.slice(3)),key+' missing in script '+entry);
   result.lines++
 }
}
const api={keys:new Set(),ok:k=>k==='KeyE',checkpoint(){},live(){},fx(){}};
for(const [name,room] of Object.entries(story.rooms)){
 const {open}=w.TrailWalk(api,G.restore(),()=>room,()=>room.scale);
 const [sx,sy]=room.spawn;
 assert(open(sx,sy),name+' start');
 const queue=[[sx,sy]],seen=new Set(),posts=[...room.stops,...room.mobs||[]];
 const targets=new Set(posts.map(r=>r[0]));
 assert.equal(targets.size,posts.length);
 for(const [id,x,y,r] of posts)assert(r>=45&&open(x,y),name+' '+id+' '+x+','+y);
 // Flood the footprint of the room. The practice bell shares the site
 // of the first parcel and becomes available only when the guardian leaves.
 for(const [x,y] of queue){
   for(const [id,s,t,r] of posts)if(Math.hypot(x-s,y-t)<r*.44)targets.delete(id);
   if(!targets.size)break;
   for(const [dx,dy] of [[0,10],[10,0],[0,-10],[-10,0]]){
     const u=x+dx,v=y+dy,key=u+v*2000;
     if(seen.has(key)||!open(u,v)||!open(x+dx/2,y+dy/2))continue;
     seen.add(key);queue.push([u,v])
   }
 }
 assert.equal(targets.size,0,name+' '+[...targets]);result.rooms++;result.points+=posts.length
}
for(const [kind,sequence] of Object.entries({signal:'DEAEDEXDDE',stamp:'EASXSE',manifest:'EXDE'})){
 let b={},solved=false,game;
 function enter(){
   game=w.ReturnGames(api,b,id=>{assert.equal(id,kind);solved=true});game.open(kind)
 }
 enter();
 for(const key of sequence){
   assert(game.active());game.key('Key'+key);
   if(key==='X'){assert(!game.active());b=JSON.parse(JSON.stringify(b));enter()}
 }
 assert(solved&&!game.active(),kind);result.puzzles++
}
const p=G.restore();G.beginChapter(p);G.recruit(p);
for(let i=3;i<=7;i++){assert(G.beginVoyage(p,i));if(i<7)assert(G.join(p,i+1))}
assert(G.swap(p,0,7));assert(G.equip(p,7,1));assert(G.train(p,7,0));
assert(!G.grant(p,'find_red'));assert(!G.award(p,'postmaster'));
assert(G.beginVoyage(p,8));assert.deepEqual(G.active(p),[2]);assert(!G.swap(p,0,1));
assert(!G.award(p,'parasol','voyageWild12'));assert(!G.grant(p,'find_castle'));
for(const id of P.ids){
 const ctx={p,b:{},api:{...api,say:(k,next)=>next()},save(){}};
 P.visit(id,ctx);
 assert.equal(p.companion,id);
 assert(!G.evolve(p,id));p.pets[id].games=1;assert(!G.evolve(p,id));
 p.pets[id].found=true;assert(G.evolve(p,id));assert(!G.evolve(p,id));
 const bonus=G.petBonus(p);assert.equal(bonus.art,id+'Evo');
 for(const art of [id,bonus.art]){
   const image=name=>fs.readFileSync(path.join(root,'assets',name+'.png'));
   const sprite=image(art),portrait=image(art+'Face');
   assert.equal(sprite.readUInt32BE(16),384);assert.equal(sprite.readUInt32BE(20),384);
   assert(portrait.readUInt32BE(16)>=800);result.forms++
 }
}
p.reunited=true;assert.deepEqual(G.active(p),[2,0]);assert.equal(G.bonuses(p).pets.length,6);
for(const room of Object.keys(P.hides)){
 const k='find_'+room;assert(G.grant(p,k));assert(!G.grant(p,k))
}
assert(G.award(p,'postmaster'));assert(!G.award(p,'postmaster','drill'));
const save=JSON.parse(JSON.stringify(p));
assert.deepEqual(G.restore(save),save);
console.log(JSON.stringify(result,null,2));
