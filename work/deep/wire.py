from pathlib import Path
def edit(file,*pairs):
 f=Path(file);s=f.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 f.write_text(s)
edit('index.html',('<script src="world/travel.js">','<script src="world/depths.js"></script>\n<script src="world/travel.js">'))
edit('world/deck.js',("V   Crew quarters       B   Workshop","I   Decks     V   Crew     B   Workshop"))
edit('world/travel.js',(' let cabin=null',""" let below=null;
 function descend(data){
   rest();
   below=PostalDepths(api,context,()=>{
     below=null;rest();sync();api.fx('door');commit()
   },data);
   if(!saved?.below||data!==saved.below){api.fx('door');commit()}
 }
 let cabin=null"""),(' function key(k){',""" function key(k){
   if(below)return below.key(k);
   if(!h.atlas&&!town&&k==='KeyU'&&!cabin){
     if(chapter<12)return say('The postal lifts reopen with the Drowned Line in Chapter XII.');
     if(flying()||afloat())return say('Land on solid ground before calling the postal lift.');
     return descend({id:({ribs:'field',city:'city',archive:'vault',line:'rail'})[here()?.id]||'field'})
   }
   if(cabin&&!h.atlas&&k==='KeyI')return descend({id:'captain'});"""),(' function tick(dt){',' function tick(dt){\n   if(below)return below.tick(dt);'),("   return {deck:cabin", "   return {below:below?.state(),deck:cabin"),(' return {tick,key,board',""" if(valid&&saved.below&&(cabin||chapter>=12)&&!town)descend(saved.below);
 return {tick,key,board"""),("draw(hidden){if(cabin","draw(hidden){if(below)below.draw(hidden);else if(cabin"),("status:()=>({...h,local","status:()=>({...h,below:below?.state(),local"),("pause(open){rest();","pause(open){rest();below?.stop();"),("interior:()=>!!cabin","interior:()=>!!below||!!cabin"),("goal:()=>cabin","goal:()=>below?.goal()||cabin"),("place:()=>cabin?","place:()=>below?below.place():cabin?"),("h.helpText=(pilot", "h.helpText=(pilot") if False else ("'    Y   Map    Tab   '","(chapter>=12&&!pilot?'    U   Below':'')+'    Y   Map    Tab   '"))
edit('game.js',('const slots={};',"""quickKeys[17]=storageKey+'.plus';
const slots={};"""),('route.indexOf(save.stage)>=route.indexOf(launches[n])',"(n==='17'||route.indexOf(save.stage)>=route.indexOf(launches[n]))"),('  watchBattle(){',"""  get age(){return elapsed},
  trial(k,kind,name,text){
    const q=TrailGrowth.roam(growth,kind);
    if(!q||flags[k])return;
    Object.assign(q,{trial:k,alias:name,scale:k==='crownDeep'?8:k==='starIron'?5:3});
    groveBattle(q,won=>{if(won)localLine(name,text);save()})
  },
  watchBattle(){"""),(" if(foe?.watch)flags", """ if(foe?.trial)flags[foe.trial]=true;
 if(foe?.rare){flags[foe.rare]=true;receipt.name=(receipt.name?receipt.name+' + ':'')+(foe.rare==='pearlArmor'?'Pearl coat':'Glass fang')}
 if(foe?.watch)flags"""),(" flags['saw_'+kind]=true;", """ if(q.chapter>=5&&Math.random()<.09){
   const rare=kind==='ray'?'pearlArmor':'fang';
   if(!flags[rare])Object.assign(q,{rare,alias:kind==='ray'?'Pearl Ray':'Glass '+(kind==='coffin'?'Pallbear':'Veilcap'),scale:1.7})
 }
 flags['saw_'+kind]=true;"""),("    if(flags.watchWon)for", """    party.crown=!!flags.crownDeep;
    for(const b of party){
      b.power=(b.power||0)+(flags.starIron?8:0)+(flags.crownDeep?10:0)+(flags.fang?5:0);
      b.hp=(b.hp||0)+(flags.pearlArmor?18:0);
      if(flags.legacy?.[b.hero])b.signature=true
    }
    for(const [k,id,name,art] of [['tidePet','brine','Brine','dewEvo'],['emberPet','kindle','Kindle','cinderEvo']])
      if(flags[k]&&party.pets)party.pets.push({id,name,art,rank:3,evolved:true});
    if(flags.watchWon)for"""),("validKeys.add('KeyO');","validKeys.add('KeyO');validKeys.add('KeyU');validKeys.add('KeyN');"),("   if(travel&&['KeyV'","   if(travel&&['KeyU','KeyV'"),(" if(k==='KeyG'&&!combat",""" if(k==='KeyN'&&stage==='morning'&&!paused&&!dialogue&&!film&&!overlay&&!combat&&!travel&&scene.snapshot?.()?.completed){
   const legacy=Array.from({length:8},(_,i)=>!!(growth.clears['vow'+i]||flags.legacy?.[i]));
   return choose(slots[17]?'Replace the New Game + journey?':'Start New Game + in a separate slot?',['Cancel','Begin'],j=>{
     if(!j)return;
     inQuick=17;flags={legacy,plus:true,tidePet:!!flags.tidePet,emberPet:!!flags.emberPet};
     growth=TrailGrowth.restore();elapsed=0;tide={};seed=crypto.getRandomValues(new Uint32Array(1))[0];go('ridge')
   })
 }
 if(k==='KeyG'&&!combat"""),(" if(stage==='title'){"," if(stage==='title'){"))
edit('combat/battle.js',("const tricks={nib:","const tricks={brine:'ward',kindle:'blaze',nib:"),("const watch=roam?.watch===true&&id==='ray';","const watch=roam?.watch===true&&id==='ray',trial=!!roam?.trial;"),("watch?6:1","watch?6:roam.scale||1"),("watch?1.65:roam?","watch?1.65:trial?1.5:roam?"),("watch?'Last Watch':name","watch?'Last Watch':roam?.alias||name"),("const s={id,mode,team","const s={crown:bonuses.crown,trial,id,mode,team"),("   if(watch){","""   if(trial&&e.phase===2){
     const live=team.filter(living);
     if(e.turn%3===0)key='refract';
     else if(live.length)index=live.reduce((a,b)=>a.hp/a.max<b.hp/b.max?a:b).i
   }
   if(watch){"""),("b.hp&&(watch||","b.hp&&(trial||watch||"),("title:watch?","title:trial?'The shell breaks':watch?"),(" function choose(index,target){",""" function ultimate(){
   if(!canAct()||s.actor<0||s.team[s.actor].spent||!s.team[s.actor].charged)return false;
   const p=s.team[s.actor];
   if(!choose(0,enemies.find(living).i))return false;
   p.spent=true;
   Object.assign(s.action,{ultimate:true,title:['Last Hammer','Northern Crown','Seven Letters','Wild Orchard','Iron Choir','High Note','Salvage Moon','Ink Storm'][p.hero],impact:1.32,duration:1.95});
   return true
 }
 function choose(index,target){"""),("       harmEnemy(e,p.strength+(a.link?.bonus||0),p.i);","""       harmEnemy(e,p.strength*(a.ultimate?3:1)+(a.link?.bonus||0),p.i);
       if(a.ultimate){
         if([0,6].includes(p.hero))expose(e,2);
         if([1,5].includes(p.hero))slowAll(.55);
         if([2,3].includes(p.hero))for(const ally of team)repair(ally,54);
         if([4,7].includes(p.hero))for(const foe of enemies)if(foe.hp)harmEnemy(foe,36,p.i)
       }"""),("   a.hit=true;emit('impact',a);","   if(a.actor>=0)team[a.actor].charged=true;\n   a.hit=true;emit('impact',a);"),(" return {s,tick,list,choose,"," return {s,tick,list,choose,ultimate,"))
