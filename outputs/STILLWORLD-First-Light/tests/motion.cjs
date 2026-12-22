// Exercise the production pose sampler without drawing the stage.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const G=require('../combat/cels.js');
const env={window:{},BattleCels:G,document:{createElement:()=>({getContext:()=>({})})}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../combat/actors.js'),'utf8'),env);
const slots=[[574,339,1.27],[708,306,1.24],[857,369,1.32]],air=[124,185,161,186];
const step=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const create=()=>env.window.BattleActors({slots,step,mix:(a,b,u)=>a+(b-a)*u,fx:{wake(){}}});
let samples=0;
const runs={};
for(const [who,id] of ['venn','sable','pip','morrow','orrik','vesper','noll','hush'].entries()){
 const i=[0,1,2,1,0,2,1,0][who];
 const img=fs.readFileSync(path.join(__dirname,'../assets',id+'Motion.png'));
 assert.equal(img.readUInt32BE(16),G.width*G.columns);
 assert.equal(img.readUInt32BE(20),G.height*Math.ceil(G.count/G.columns));
 const a=create(),s={},hero={i,hero:who,hp:100},tracks={};
 function sample(){
   const p=a.pose(s,hero,air);
   assert.deepEqual(a.pose(s,hero,air),p,'Pose changed on repeated draw');
   assert.ok(Number.isInteger(p.n)&&p.n>=0&&p.n<G.clips[p.clip].n);
   assert.ok(p.y<=p.base&&p.base<=378);
   if(!tracks[p.clip])tracks[p.clip]=new Set();
   tracks[p.clip].add(p.n);samples++;return p
 }
 function wait(seconds){
   for(let t=0;t<Math.round(seconds*120);t++){sample();a.update(1/120)}
 }
 wait(2.5);
 assert.equal(tracks.idle.size,G.clips.idle.n);
 const special=[['counter',.78],['map',1.05],['redirect',.91],['split',1.04],['build',1.13],['tune',1.14],['salvage',1.12],['mimic',1.16]][who];
 for(const [key,duration] of [['attack',.9],['guard',.66],['tonic',.96],special]){
   const impact=duration*.48;
   s.action={actor:i,hero:who,key,impact,duration,age:0};
   for(let t=0;t<duration;t+=1/120){
     s.action.age=t;
     if(t>=impact&&t<impact+1/120)a.emit('impact',s.action);
     const p=sample();
     if(key==='attack'&&t>=impact&&t<impact+1/120){
       assert.equal(p.n,8);
       if(who===0){
         assert.ok(Math.abs(p.x-43*p.k-air[2])<=1);
         assert.ok(Math.abs(p.y-76*p.k-air[3])<=1)
       }
     }
     if(who>=4&&key===special[0]&&t>=impact&&t<impact+1/120){
       assert.equal(p.clip,'skill');assert.equal(p.n,8)
     }
     a.update(1/120)
   }
   s.action=null;
   hero.guard=key==='guard';wait(hero.guard?1.3:.24);hero.guard=false
 }
 a.emit('damage',{target:i,guarded:true});wait(.35);
 a.emit('damage',{target:i});wait(.58);
 hero.hp=0;a.emit('damage',{target:i,down:true});wait(.72);assert.equal(sample().n,7);
 hero.hp=100;a.emit('heal',{target:i,revived:true});wait(.55);assert.equal(sample().clip,'idle');
 if(who===0){
   s.action={actor:-1,impact:.6,defense:{},returnType:'relay'};
   for(let k=0;k<142;k++){
     s.action.age=.6+k/120;
     const p=sample();
     if(k===62){assert.equal(p.clip,'skill');assert.equal(p.n,8)}
     a.update(1/120)
   }
   s.action=null
 }
 if(who===4){
   // Orrik keeps time in Duet. Only Construct plays the deployment cels.
   s.action={actor:2,hero:5,link:{with:i},key:'attack',impact:.734,duration:1.32,age:.734};
   const p=sample();assert.equal(p.clip,'attack');assert.equal(p.n,8);
   s.action=null
 }
 s.result='win';
 for(let k=0;k<352;k++){s.ending=k/120;sample();a.update(1/120)}
 for(const [clip,{n}] of Object.entries(G.clips)){
   assert.ok(tracks[clip],id+' lacks '+clip);
   assert.equal(tracks[clip].size,n,id+' missed cels in '+clip)
 }
 runs[id]=Object.fromEntries(Object.entries(tracks).map(([name,x])=>[name,x.size]))
}
console.log(JSON.stringify({samples,runs},null,2))
