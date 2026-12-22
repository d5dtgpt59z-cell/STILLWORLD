// Rebuild the dialogue book with node tests/return.cjs --write after a script edit.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {TrailGrowth:G}=require('../combat/growth.js');
const resolve=p=>path.join(__dirname,'..',p),read=p=>fs.readFileSync(resolve(p),'utf8');
const w={ChapterLines:{},TrailGrowth:G,MenuInk:()=>({})};
w.window=w;
for(const name of ['campaign','assets','towns','grove/walk','grove/places','voyage/places','crossing/rooms','sequel/early','sequel/late','sequel/finale','sequel/morning'])
 vm.runInNewContext(read(name+'.js'),w,{filename:name+'.js'});
const report={rooms:0,points:0,lines:0,scenes:0,reunions:0,stock:[],saves:0};
const speakers=vm.runInNewContext('('+read('game.js').match(/const speaker=\((\{[^}]+\})\)\[row/)[1]+')');
const letters=vm.runInNewContext(read('sequel/view.js').match(/const letters=(\[[^\]]+\])/)[1]);
const chapters=['IX','X','XI','XII','XIII','XIV','XV','XVI'];
const start=['saltTrain','leafLanding','deepArrival','lTrain','nArrival','oChart','mDock','dRound'];
const sections={
 saltTrain:'The booking office roof',saltShop:'Kit’s counter',saltSquare:'The empty square',saltSurvey:'Who gets the map?',
 leafLanding:'Across the water',leafTansy:'A parcel at the counter',leafPool:'Names in the water',leafBridge:'A way through the trees',leafCall:'Who crosses first?',
 deepArrival:'Back to Lantern Bay',deepNell:'Nell’s shop',deepUp:'A voice in the line',deepRoom:'The flooded station',deepCylinder:'The first release',deepPipe:'The engine or the rear carriage',
 lTrain:'The stranded train',lBess:'Bess and the lifeboat',lSiding:'The conductor',lCab:'Raising steam',lOffer:'Which account goes first?',
 nArrival:'Evidence in Orison',nLetter:'The seventh signature',nClaims:'The families’ copies',nStreet:'Ivo’s shop',nCourt:'The hearing',
 oChart:'The missing survey',oRoutes:'Two ways out',oGate:'The last gate',oReply:'Answers from the houses',
 mDock:'The landing',mKit:'Supplies for the crossing',mEntry:'Seven windows',mWest:'The two desks',mAnswer:'The household replies',mTower:'The tower stairs',mDoor:'Number eight',
 dRound:'Pip’s round',dFenn:'Mrs. Fenn',dSurvey:'The survey',dClerk:'A forwarding address',dMusicians:'Old friends on the lane',dStone:'At the tower',dBill:'Dad’s bill',dBreakfast:'Breakfast',dAfter:'After the round'
};
const calls=vm.runInNewContext(read('sequel/finale.js').match(/const calls=(\[[\s\S]*?\n   \]);/)[1]);
const out=['# STILLWORLD · The Road Home','**Chapters IX–XVI** · Contains the ending.',
 'This dialogue book includes optional visits and alternate replies. Mutually exclusive exchanges share a heading. Each chapter ends with the loose letter a companion can find.',
 '[Chapters IX–XI](Along-the-Line.md) · [Chapters XII–XIV](The-Return-Route.md) · [Chapters XV–XVI](The-Road-Home.md)'];
let idx=-1;
function close(){if(idx>=0)out.push('*Lost mail*','**Pip**  '+letters[idx])}
for(const [id,block] of Object.entries(w.ChapterLines)){
 if(start.includes(id)){
   close();idx++;assert.equal(start[idx],id);
   out.push('## '+chapters[idx]+' · '+w.StillCampaign.chapters[idx+8].title)
 }
 assert(idx>=0,id);
 if(id==='mSix'||id==='mReply'){
   for(const [home,words,,answer] of (id==='mSix'?calls.slice(0,6):calls.slice(6))){
     out.push('**'+home+'**  '+words+'  *'+['Stairs','Wait','Ferry'][answer]+'*')
   }
 }
 if(sections[id])out.push('### '+sections[id]);
 else out.push('⁂');
 for(const line of block.split('\n')){
   const speaker=speakers[line[0]];
   assert(speaker&&/^[A-Z9][0-9] \S/.test(line),id+' '+line);
   out.push('**'+speaker+'**  '+line.slice(3));report.lines++
 }
 report.scenes++
}
close();assert.equal(idx,7);
const script='notes/The-Road-Home-script.md',full=out.join('\n\n')+'\n';
if(process.argv.includes('--write'))fs.writeFileSync(resolve(script),full);
assert(read(script)===full,'Refresh the dialogue book');
const api={keys:new Set(),ok:k=>k==='KeyE',checkpoint(){},live(){},fx(){}};
const p=G.restore();G.beginChapter(p);G.recruit(p);
const saved=p=>{assert.deepEqual(G.restore(JSON.parse(JSON.stringify(p))),p);report.saves++};
for(let n=3;n<=16;n++){
 assert(G.beginVoyage(p,n));
 if(n<=6)assert(G.join(p,n+1));
 if(n<9)continue;
 const story=w.Crossings[n];assert(story,'Missing chapter '+n);
 saved(p);
 for(const i of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]})[n]||[]){
   assert(!G.present(p).includes(i));assert(G.recover(p,i));assert(!G.recover(p,i));
   assert(G.present(p).includes(i));report.reunions++;saved(p)
 }
 if(n>=10){assert(G.swap(p,2));saved(p)}
 for(const id of [17,18,19,20,21,22]){
   const ch=9+2*Math.floor((id-17)/2);
   assert.equal(G.catalog(p).includes(id),ch<=n);
   if(n!==ch)continue;
   const q=G.restore(p),hero=G.active(q)[0],base=G.stats(q,hero);
   assert(G.buy(q,id,hero));saved(q);
   for(const [key,v] of Object.entries(G.wares[id].stats))assert.equal(G.stats(q,hero)[key],base[key]+v);
   report.stock.push(G.wares[id].name)
 }
 for(const [name,room] of Object.entries(story.rooms)){
   assert(w.ArtFiles[room.art],name+' art');
   const {open}=w.TrailWalk(api,p,()=>room,()=>room.scale);
   const [sx,sy]=room.spawn;assert(open(sx,sy),name+' spawn');
   const posts=[...room.stops,...room.mobs||[]],missing=new Set(posts.map(r=>r[0]));
   assert.equal(missing.size,posts.length);
   const queue=[[sx,sy]],seen=new Set();
   for(const [x,y] of queue){
     for(const [id,s,t,r] of posts)if(Math.hypot(x-s,y-t)<r*.60)missing.delete(id);
     if(!missing.size)break;
     for(const [dx,dy] of [[0,10],[10,0],[0,-10],[-10,0]]){
       const u=x+dx,v=y+dy,k=u+v*2000;
       if(seen.has(k)||!open(u,v)||!open(x+dx/2,y+dy/2))continue;
       seen.add(k);queue.push([u,v])
     }
   }
   assert.equal(missing.size,0,name+' '+[...missing]);
   report.rooms++;report.points+=posts.length
 }
}
assert.equal(G.present(p).length,8);
console.log(JSON.stringify(report,null,2));
