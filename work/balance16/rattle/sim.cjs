'use strict';
const assert=require('node:assert/strict');
const {BellBattle:Battle}=require(process.env.BATTLE||'./battle.base.js');
const {TrailGrowth:G}=require(process.env.GROWTH||'./growth.mock.js');
const roads=[null,['bridge','mine'],['grove','warden'],['latch','tidebell'],['echo','chorus'],['trawl','winch'],['watch','clerk'],['escort','governor'],['postmaster'],['leviathan'],['briar'],['diver'],['conductor'],['bailiff'],['sentinel'],['archive'],[]];
const wilds=[null,...Array.from({length:7},()=>['parasol','ray','coffin']),['parasol','ray'],['parasol','ray'],['coffin','parasol'],['ray','coffin'],['coffin','ray'],['parasol','coffin'],['ray','parasol'],['ray','coffin'],[]];
const pool={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
function make(chapter,build,before=false,order=null){
 const p=G.restore();
 if(chapter>=2){
   assert(G.beginChapter(p));assert(G.recruit(p));
   for(let n=3;n<=chapter;n++){
     assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1));
     if(!before||n!==chapter)for(const i of pool[n]||[])assert(G.recover(p,i))
   }
 }
 if(chapter===8)p.reunited=!before;
 if(order)p.lineup=order;
 const equipped=build==='spent'||build==='rich',training=build!=='lean',rich=build==='rich';
 if(equipped){
   for(let n=1;n<chapter;n++){
     for(const k of rich?roads[n]:[roads[n].at(-1)])assert(G.award(p,k));
     if(rich&&n>2)for(const slot of [0,1])assert(G.award(p,wilds[n][slot],'voyageWild'+((n-3)*2+slot)));
   }
 }
 // Projected route levels from real thresholds. All purchases and training
 // spend only the resources available after the preceding chapters.
 const level=G.level(p.xp);
 const heroes=G.active(p);
 if(training)for(const i of heroes){
   for(const j of [0,1,2,4,3,5].slice(0,G.points(p)))assert(G.train(p,i,j));
 }
 if(equipped&&chapter>1){
   const kit=p.bag.map((id,i)=>({i,stats:G.items[id][3]}));
   const rating=({power=0,hp=0,haste=0,guard=0})=>power+haste*.9+hp/6+guard/4;
   kit.sort((l,r)=>rating(r.stats)-rating(l.stats));
   for(const [j,i] of heroes.entries())assert(G.equip(p,i,kit[j].i));
   const gear=G.catalog(p);
   for(const type of ['weapon','armor']){
     const items=gear.filter(k=>G.wares[k].kind===type);
     const choice=items[rich?items.length-1:Math.max(0,items.length-3)];
     for(const i of heroes)if(G.canBuy(p,choice,i)==='')assert(G.buy(p,choice,i))
   }
 }
 return G.bonuses(p)
}
function pick(g,style,guard=0){
 const {team,enemies,actor,threat,redirect,imprint,boss,shield}=g.s,p=team[actor];
 const alive=enemies.filter(e=>e.hp).sort((a,b)=>a.hp-b.hp),target=(style==='attack'||style==='press'?enemies.find(e=>e.hp):alive[0]);
 const hit=[0,target.i],skill=[1,target.i];
 if(style==='attack')return hit;
 const menu=g.list(actor,target.i);
 const use=i=>menu[i]&&!menu[i].disabled;
 const legal=use(1)&&(p.hero!==1||g.available(1).includes(target.i));
 if(style==='press')return legal?skill:hit;
 if(target.hp<=menu[0].damage)return hit;
 const weakest=team.reduce((a,b)=>a.hp<=b.hp?a:b);
 const blocking=redirect||shield===actor||p.guard||p.counter;
 const marked=threat?.target===actor&&!blocking;
 const incoming=marked||threat?.area&&!blocking;
 const heal=weakest.hp<=(guard>2?65:threat?.damage||65)&&!weakest.guard&&!weakest.counter;
 if(heal&&use(3)&&(!marked||weakest.hp===0))return [3,weakest.i];
 if(guard&&marked&&use(2)&&['weigh','tug','shelter','deadbolt','recall','express','halt','borrow','auger'].includes(threat.key))return [2];
 if(guard>1&&threat?.area&&use(2)&&boss.time>=(guard===2?.5:guard===3?1:guard===4?.2:guard===5?.6:.85))return [2];
 if(legal&&p.hero===1)return skill;
 if(legal&&p.hero===2)return skill;
 if(legal&&p.hero===0)return skill;
 if(use(4))return [4,target.i];
 if(legal){
   if(p.hero===3||p.hero===4)return skill;
   if(p.hero===5&&boss.time>=.25)return skill;
   if(p.hero===6&&weakest.hp<weakest.max)return skill;
   if(p.hero===7&&(imprint.damage>p.strength||imprint.area&&alive.length>1))return skill
 }
 return hit;
}
function play(id,build,style='read',mode='wait',guard=0,delay=.5,pet=0){
 let turns=0,downs=0,guards=0,heals=0,links=0,loss=0,phases=1,damage=0,wait=0;
 const g=Battle(mode,(key,d,s)=>{
   if(key==='begin'){
     if(d.actor===-1)turns++;
     else if(d.key==='guard')guards++;
     else if(d.key==='tonic')heals++;
     else if(d.link)links++
   }
   if(key==='phase')phases++;
   if(key==='damage'&&d.target>=0){damage+=d.damage;if(d.down)downs++}
 },id,build),s=g.s;
 let frames=0;
 while(!s.result&&frames<30*480){
   if(!g.canAct())wait=0;
   else if(wait++>=delay*30){
     const args=pick(g,style,guard);
     if(pet&&!s.pet.used&&!g.summonBlock(0))assert(g.summon(0));
     else assert(g.choose(...args),JSON.stringify({id,style,args,hero:s.actor}));
     wait=0
   }
   frames++;g.tick(1/30);
 }
 assert(s.result,id+' '+style+' stalled');
 const total=team=>team.reduce((n,p)=>n+p,0);
 const hp=total(s.team.map(p=>p.hp)),max=total(s.team.map(p=>p.max));
 return {id,outcome:s.result,commands:s.commands,seconds:Math.round(frames/30),turns,downs,guards,heals,links,relays:s.relays,phases,damage,max,hp,left:s.boss.hp}
}
if(require.main===module){
 for(const [n,ids] of roads.entries()){
   if(!n||n===16)continue;
   for(const id of process.env.WILD?wilds[n]:ids){
     const text=[];
     for(const kind of ['lean','trained','spent','rich']){
       const build=make(n,kind,(n===8||n===9)&&id==='parasol');
       const row=['attack','press','read'].map(style=>play(id,build,style,process.env.MODE||'wait',+process.env.GUARD||0));
       const fmt=r=>r.outcome==='loss'?('L'+r.left):r.commands+'/'+r.turns+'/'+Math.round(r.hp/r.max*100);
       text.push(row.map(r=>fmt(r).padStart(10)).join(' '));
     }
     console.log(n.toString().padStart(2)+' '+id.padEnd(11),text.join('  |   '))
   }
 }
}
module.exports={make,play,pick,roads,wilds,G,Battle};
