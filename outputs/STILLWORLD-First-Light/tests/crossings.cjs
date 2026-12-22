// Run with node tests/crossings.cjs. Start at real overland waypoints or docks.
// Rendering, terrain between sites and the remote town walk are out of scope.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
const {TrailGrowth}=require('../combat/growth.js');
const arrivals=[],lines=[],marks=[],inspections=[];
let pending;
const api={keys:new Set(),live(){},checkpoint(){},fx(){},music:{cue(){}},ok:k=>k==='KeyE',
  flag:k=>marks.includes(k),mark:k=>marks.push(k),localLine:n=>inspections.push(n),
  say(key,after){
    assert(!pending,'overlapping scripts');
    for(const k of [key].flat()){assert(w.ChapterLines[k],k);lines.push(k)}
    pending=after
  }};
const w=vm.createContext({scene:null,api,TrailGrowth,TideUI:{},growth:TrailGrowth.restore(),TownRoutes:()=>({}),
  surveyor(){},geography:()=>map,moveFocus(){api.keys.clear()},mix(){},go:to=>arrivals.push(to)});
w.window=w;
for(const name of ['campaign','towns','grove/places','grove/walk','grove/scene','roaming','writing',
                   'voyage/places','voyage/line','voyage/views','voyage/games','voyage/chapter',
                   'neighborhoods/places','world/land','world/travel'])
  vm.runInContext(read(name),w,{filename:name+'.js'});
// Use the actual game dispatcher so tests catch a missing destination binding.
const game=read('game');
for(const pattern of [/^const route=.*$/m,/^function bearing\([\s\S]*?^}/m,/^function done\([\s\S]*?^}/m,/^function setOut\([\s\S]*?^}/m])
  vm.runInContext(game.match(pattern)[0],w);
const pts=w.TideWorld.sites(false),map={pts,index:()=>0,rock:[0],
  dry:(x,y)=>!pts.some(q=>q.dock&&q.dock[0]===x&&q.dock[1]===y)};
const finish=()=>{const end=pending;pending=null;end()};
function reach(id,action){
  assert(!pending);
  const q=pts.find(p=>p.id===id),boat=w.stage==='sound';
  const [x,y]=boat?q.dock:[q.x,q.y];
  w.setOut({x,y,heading:0,mode:boat?'boat':'foot'});
  const t=w.travel,confirm=()=>t.key('KeyE');
  assert.equal(t.status().near,id);
  if(boat){
    assert.equal(t.status().nearAction,'Moor at '+q.name);
    confirm();assert.equal(t.status().mode,'foot');assert(!pending&&!t.inTown)
  }
  assert.equal(t.status().nearAction,action+' '+q.name);
  confirm();return t
}
function road(stage,id,dest){
  w.stage=stage;
  const before=arrivals.length,stop=stage+'Stop';
  reach(id,'Enter');
  assert.equal(lines.at(-1),stop);assert(!api.flag(stop));assert.equal(arrivals.length,before);
  finish();assert(api.flag(stop));assert.equal(arrivals.at(-1),dest);
  reach(id,'Enter');assert(!pending);assert.deepEqual(arrivals.slice(before),[dest,dest])
}
road('coast','bay','bay');
w.stage='east';
reach('bridge','Inspect');assert(!pending);assert(!api.flag('eastStop'));
const redpost=reach('post','Enter');
assert(!api.flag('eastStop'));finish();assert.equal(w.travel,redpost);
assert.equal(redpost.status().nearAction,'Inspect Redpost');
redpost.key('KeyE');assert(!pending);
assert.deepEqual(inspections,['Bell Bridge','Redpost']);
reach('bridge','Enter');assert.equal(arrivals.at(-1),'bridge');
road('north','works','works');
assert.deepEqual(arrivals,['bay','bay','bridge','works','works']);
assert.deepEqual(marks,['coastStop','eastStop','northStop']);assert.deepEqual(lines,marks);

w.stage='sound';TrailGrowth.beginChapter(w.growth);TrailGrowth.recruit(w.growth);TrailGrowth.beginVoyage(w.growth,3);
function resume(book){
  w.scene=w.Voyage(api,w.growth,1,book,3);w.scene.begin();
  if(!book.seen_rill){assert.deepEqual(lines.slice(-2),['sMap','sPort']);finish()}
  assert(!pending)
}
function locked(id){
  const before=w.scene.snapshot();
  const t=reach(id,'Visit');assert(t.inTown);t.key('KeyX');assert(!t.inTown&&!pending);
  assert.deepEqual(w.scene.snapshot(),before)
}
resume({room:'rill'});locked('bay');
resume({...w.scene.snapshot(),list:true});reach('bay','Enter');
assert.equal(w.scene.room,'harbor');assert.equal(lines.at(-1),'sBay');finish();
assert(w.scene.snapshot().seen_harbor);locked('wood');
reach('rill','Enter');assert.equal(w.scene.room,'rill');assert(!pending);
const {x,y,dir}=w.scene.snapshot();assert.deepEqual([x,y,dir],[1300,423,'W']);
reach('bay','Enter');assert.equal(w.scene.room,'harbor');assert(!pending);
resume({...w.scene.snapshot(),primed:true});locked('rill');
reach('wood','Enter');assert.equal(w.scene.room,'landing');assert.equal(lines.at(-1),'sLanding');finish();
assert(w.scene.snapshot().seen_landing);
resume(w.scene.snapshot());locked('wood');
assert.deepEqual(lines,['coastStop','eastStop','northStop','sMap','sPort','sBay','sLanding']);
console.log(JSON.stringify({arrivals,inspections,lines,finalRoom:w.scene.room}));
