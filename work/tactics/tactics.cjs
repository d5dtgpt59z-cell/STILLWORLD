let {BellBattle}=require('../../outputs/STILLWORLD-First-Light/combat/battle.js');
const src=require('fs').readFileSync('work/tactics/baseline.js','utf8').replace('if(road)startFight();else enterField();','startFight();').replace('return {tick,draw,key,state:describe,pause,destroy,goal,refresh,locked:', 'return {get g(){return game},tick,draw,key,state:describe,pause,destroy,goal,refresh,locked:');
const silent={emit(){},update(){},cue(){},event(){},reset(){}};
const vm={BellBattle,window:{},BellScene:()=>silent,BellPaint:()=>silent,BellHUD:()=>silent};
require('vm').runInNewContext(src,vm);
function run(id,method='E',delay=1,mode='wait',mistakes=[],fps=60){
const e=vm.window.SliceEncounter({keys:new Set(),sound:silent,mode},id);
const g=e.g,s=g.s;
let n=0,frames=0,ts=[],count=0,interrupt=0,stalls=0;
while(!s.result&&frames<fps*220){
 if(g.canAct()){
  if(n++>=delay*fps){
   const l=e.state(),who=s.actor;
   let key='KeyE';
   if(l.state==='command'){
    const list=g.list(), i=s.actor,t=s.team[i],can=i=>!list[i].disabled;
    const death=s.team.some(p=>p.hp<65);
    if(method.includes('Heal')&&can(3)&&death)key='Digit4';
    else if(method.includes('Atk')||mistakes.includes(s.commands))key='Digit1';
    else if(method.includes('Skills'))key=can(1)?'Digit2':'Digit1';
    else if(method==='Teach'){
      if(s.id==='mine'&&s.enemies[1].hp) key=who===1?'Digit2':'Digit1';
      else if(s.intent.key==='toll'&&who!==0&&can(2))key='Digit3';
      else key=can(1)?'Digit2':'Digit1'
    }
   }else if(method.includes('Bat')||method==='Teach'){
     if(id==='mine'&&l.foe===0&&s.enemies[1].hp&&l.target===null&&g.available(l.command==='map'?1:0).includes(1))key='KeyD';
   }
   e.key(key);count++;n=0;
   if(s.action)ts.push(s.action.key+'_'+who);
   else if(l.state==='command'&&e.state().state==='command')stalls++
  }
 }else n=0;
 let before=g.canAct();
 e.tick(1/fps);
 if(before&&s.action?.actor===-1) interrupt++;
 frames++;
}
return {id,method,mode,delay,out:s.result||'stall',time:+(frames/fps).toFixed(2),HP:s.team.map(x=>x.hp).join('/'),enemy:s.enemies.map(x=>x.hp).join('/'),cmd:s.commands,rel:s.relays,count,interrupt,stalls,ts:ts.join(' ')};
}
module.exports=run;
if(!module.parent){
for(let id of ['bridge','mine','parasol','coffin','ray']){
 let ms=['E','Atk','AtkHeal','Skills','SkillsHeal','Teach'];
 if(id==='mine')ms.push('AtkBat','AtkBatHeal');
 for(let m of ms) {
 let r=run(id,m),a=[.5,1,1.5,2,2.5,3].map(d=>run(id,m,d,'active'));
 console.log(id,m,r.out,r.cmd,r.HP,r.enemy,r.rel,r.time,'active',a.map(t=>t.out[0]+t.cmd).join(' '));
 if(id==='bridge'&&m==='E')console.log('E',r.ts+' delay1 '+a[1].ts)
 }
}
for(let m of ['E','Teach','Skills','SkillsHeal']){
 for(let k=1;k<=3;k++){
 let n=0,w=0,hp=0,l=[];
 function recur(j,seq=[]){
  if(seq.length===k){let r=run('bridge',m,0,'wait',seq);n++;w+=r.out==='win';if(r.out!=='win')l.push(seq.join(','));return}
  for(let i=j;i<10;i++)recur(i+1,[...seq,i]);
 }
 recur(0);
 console.log(m,k,w,n,l.slice(0,7))
 }
}
}
