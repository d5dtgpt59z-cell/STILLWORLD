// Sable's sketches reuse the battle joints on a separate clock.
// Page turns and demonstrations have no access to the battle resolver.
window.FieldGuide=function(c,im,label){
 'use strict';
 const {foes,moves,champions:guardians,guardianMoves,partyHits,phasePower}=BellBattle.rules;
 const {box,rhomb}=BellPaint(c);
 const {paper,gold,mint,ink,gradient,type,wrap,sweep,banner,keys,headline}=MenuInk(c,im);
 const {min,max,round:R,sin,PI}=Math;
 const clamp=v=>min(1,max(0,v)),step=(x,a,b)=>clamp((x-a)/(b-a)),mix=(a,b,t)=>a+t*(b-a);
 const ramp=(x,a,b)=>{const u=step(x,a,b);return u*u*(3-2*u)},hold=(x,a,b,d,e)=>ramp(x,a,b)-ramp(x,d,e);
 const pale='#d1d1e5';
 const entries={
   parasol:['Western roads','I once put three of these on a map as street lamps.','meadow','#f488ad'],
   coffin:['Western roads','The shrine rocks when it walks. The little lamp stays lit.','meadow','#ffd076'],
   ray:['Western roads','Its shadow passed over the grass before I saw it in the sky.','meadow','#82edff'],
   keeper:['Bell Bridge','Venn used to swing from its thumb. I can see where the stone wore smooth.','bridge','#71f7ee'],
   whistle:['Copper Lift','A whistle used to call the next shift. Listen for the breath before the note.','mine','#fab166'],
   slag:['Copper Lift','When it lowers its horns, the coals on its back burn white.','mine','#ff9265'],
   breaker:['Pearl Quay','I picked up a piece of sea glass at the wharf. It turned out to be a tooth.','quayArena','#77fbf8'],
   inspector:['Orison','The flowers on its lapel smell of rain. It punched a star in my map.','cityArena','#ffd17e'],
   postmaster:['The mail train','Pip tells me it can sort a hundred letters a minute. The ones without addresses go in its saddlebag.','returnArena','#ffa079'],
   regent:['The Spindle','The crown has a second hand for every town. One is holding still.','spireArena','#ff9b80'],
   lacewing:['Lantern Bay','Each feather is a different key. One of them fits the lock on my drawing case.','tideArena','#80eeff'],
   choir:['Cantor Abbey','I heard seven notes. Orrik found seven tiny pipes tucked behind its shell.','choirArena','#ffb2ee'],
   warden:['The Lower Gate','I counted seven lights around its wheel. Halfway through, they turn back.',im.sluiceArena?'sluiceArena':'groveArena','#ffc970']
 };
 const hints={
   stamp:'Use Redirect to return the stamp and split the seal. The next two hits deal 50% more damage. Add Counter for a relay.',
   letters:'Dead Letters hits both travelers. Guard to take a quarter of the damage. At half health the Postmaster speeds up and hits harder.',
   surge:'Guard the charge to expose Breakwater for two hits. Refit can strike and mend a standing ally in one turn.',
   spume:'Spray washes over everyone. Guard to take a quarter of the hit, or set Split to protect the weakest traveler.',
   punch:'Guard Ticket Punch to expose the Clerk for two hits. Mimic copies its full force even after a block.',
   audit:'This light hit reaches everyone. A Mimic after Roll Call will reach both the Clerk and a flying partner.',
   halt:'Guard to expose the Crown Warden for two hits. An unguarded blow drains up to 35% of a partial gauge.',
   edict:'Guard against the party hit. When the crown ignites at half health, both attacks get stronger and faster.',
   turn:'Latchwing winds its partner’s gauge forward by 38%. Focus on the bird first. On its own it can only dive.',
   needle:'The bird folds its keys and dives at one traveler. Counter, Split or Redirect will stop the blow.',
   refrain:'The pipes drain 15% of every partial time gauge they hit. Guard to keep your time. Attune delays the next chorus.',
   peal:'Watch for the pipes to rise. Use Guard to soften this heavy blow or Redirect to send it back. The Warden speeds up at half HP.',
   borrow:'Guard with the target to keep your gauge and expose the Warden for two hits. An unguarded blow drains up to 35% of a partial gauge.',
   night:'Guard against Nightfall. Split protects the ally with the least HP who has no Counter. The Warden gets faster at half health.',
   snuff:'Watch for the wheel tipping forward. Use a double, Counter or Redirect to turn this heavy single hit back on the Warden.',
   fist:'Set Counter, then use Survey and Redirect. The counter will land on the exposed weak point.',
   crush:'The raised fist marks a heavy strike. Guard with the hero in its path, or use Redirect to send it back.',
   toll:'The bell hits everyone. Counter protects one traveler. Guard with the others. At half health, the Keeper gets faster and hits harder.',
   shift:'Tinwhistle pushes its partner’s gauge ahead by 38%. Target the bat first. Use Attack, Survey, then Attack before it calls.',
   shriek:'Even alone, Tinwhistle can still shriek. Finish it with a direct attack or turn the sound back with Redirect.',
   coals:'Guard with the target of the charge. Slagback will expose its flank for two hits. Redirect would prevent that opening.',
   curtain:'Spores drain a partly filled time gauge. Guard to keep your progress or use Redirect to turn the spores back.',
   march:'Guard with the hero in its path. Your next two hits deal 50% more damage. Redirect prevents that opening.',
   refract:'The light splits and strikes everyone. Redirect cannot send it back. Use Guard if the ray will survive your next attack.',
   glare:'The red eye fixes on one hero. Send the beam back with Redirect. Set Counter first for a relay.'
 };
 for(const [id,g] of Object.entries(guardians))entries[id]=[g.place,g.note,g.arena,g.tint];
 for(const [move,values] of Object.entries(guardianMoves))hints[move]=values[3];
 const all=Object.keys(entries);
 let page=0,line=0,age=0,ids=[],observed={},victories={},drawing=null,freeze=false,back=false;
 const current=()=>ids[page];
 const casts=id=>guardians[id]?.casts?.[observed[id]?.phase];
 const attacks=id=>casts(id)?Object.keys(casts(id)):[...new Set(foes[id].pattern.map(a=>a[0]))];
 const titleOf=(id,k)=>casts(id)?.[k]||moves[k][0];
 function tactic(id,k){
   if(!casts(id))return hints[k];
   return ({
     Stay:'Guard or return Stay. Each standing traveler gets at least 24 points of shielding, and the next three hits are exposed.',
     Intake:'Guard the drain to expose two conduits. Each exposed hit drains 12% of the engine’s gauge.',
     Recall:'Block Recall to expose three conduits. Each exposed hit drains 12% of the engine’s gauge.',
     Surge:'Surge hits everyone, then opens two conduits. Hit them to slow the next attack.',
     Chimes:'Guard the volley. The shield line breaks for two hits.',
     'All Clear':'Guard against the party hit. The next two strikes deal 50% more damage.'
   })[titleOf(id,k)]||hints[k]
 }
 function select(i){
   page=(i+ids.length)%ids.length;
   const id=current();
   line=max(0,attacks(id).indexOf(observed[id]?.move));age=0;drawing=null;announce()
 }
 function announce(){
   const id=current(),key=attacks(id)[line];
   label?.(foes[id].name+'. '+titleOf(id,key)+'. '+tactic(id,key))
 }
 function open(known,focus,clears,reduced,fromHelp=false){
   const prev=current();
   ids=all.filter(k=>known.includes(k));if(!ids.length)return false;
   observed=focus?.seen||{};victories=clears;freeze=reduced;back=fromHelp;
   select(max(0,ids.indexOf(focus?.id||prev)));return true
 }
 function key(code){
   if(['KeyB','KeyX','Escape','KeyH','KeyP'].includes(code))return false;
   if(code==='KeyA'||code==='KeyD')select(page+(code==='KeyD'?1:-1));
   else if(code==='KeyW'||code==='KeyS'){
      const n=attacks(current()).length;
      line=(line+n+(code==='KeyW'?-1:1))%n;age=0;announce()
   }else if(['KeyE','Enter','NumpadEnter','Space','KeyZ'].includes(code))age=0;
   return true
 }
 function study(id){
   const machine=Machines.key(id);
   if(id!=='ray'&&im['iron_'+machine])return (clock,move,phase)=>{
     Machines.paint(c,im,machine,236,354,355,274,freeze?0:clock,freeze?0:Math.max(0,1-Math.abs(clock-1)*3),phase||1,0,true)
   };
   const draw=EnemyRig(im,id,{step,ramp,hold,mix,clamp});
   const plate=document.createElement('canvas');plate.width=560;plate.height=510;
   const g=plate.getContext('2d');g.imageSmoothingEnabled=false;
   return (clock,move,phase)=>{
     // Half speed at the windup, normal recovery, then hold the resting pose.
     const q=freeze?-.176:clock<1.32?clock*.5-.66:clock-1.32;
     g.clearRect(0,0,560,510);g.save();g.translate(115,109);
     draw(g,{t:clock,move:q<.65?move:'',q,stage:phase,hurt:-1,phase:-1,fall:-1,power:1});
     g.restore();
     const air=id==='whistle'||id==='ray'||id==='lacewing',u=freeze?0:hold(q,-.26,-.04,.05,.44);
     const dy=air?sin(clock*4)*5:id==='coffin'?-12*sin(PI*u):0;
     const dx=id==='coffin'?u*25:id==='slag'?u*21:0;
     // Register to the spread of the moving limbs, including phase two.
     const [left,y,k]=guardians[id]?[-31,-55,1]:{postmaster:[-31,-55,1],breaker:[-31,-65,1],inspector:[-31,-54,1],regent:[-31,-55,1],choir:[-31,-55,1],lacewing:[8,2,.85],keeper:[-4,18,.85],warden:[-31,-55,1],ray:[5,17,.90],whistle:[-39,-49,1],
       slag:[-31,-65,1],coffin:[-38,-54,1],parasol:[-31,-54,1]}[id];
     c.save();c.translate(244,356);c.scale(1,.126);
     const shadow=c.createRadialGradient(0,0,0,0,0,164);
     shadow.addColorStop(0,'#0b081bf7');shadow.addColorStop(1,'#11081900');box(-164,-164,328,328,shadow);
     c.restore();c.drawImage(plate,left+R(dx),R(y+dy),R(k*plate.width),R(k*plate.height))
   }
 }
 // Bleed each habitat into the page, keeping the horizon behind the
 // feet and room for the widest attack poses. Text stays on the ink.
 function picture(id,t,move){
   const [,,place,tint]=entries[id],image=im[place];
   const shift=guardians[id] ? .5 : {postmaster:.5,breaker:.32,inspector:.53,regent:.47,choir:.46,lacewing:.34,ray:.1,coffin:.63,parasol:.96,whistle:.13,slag:.86,keeper:.68,warden:.48}[id];
   box(0,0,960,540,ink);
   c.save();c.globalAlpha=.63;
   c.drawImage(im.pauseVenn,0,0,422,938,0,0,960,540);c.restore();
   const k=max(556/image.width,413/image.height);
   c.save();c.beginPath();c.rect(0,0,556,413);c.clip();
   c.imageSmoothingEnabled=true;
   c.drawImage(image,-R((image.width*k-556)*shift),0,R(image.width*k),R(image.height*k));
   c.imageSmoothingEnabled=false;
   gradient(0,0,556,413,[[0,'#06031ce6'],[.2,'#170d2d80'],[.6,'#130e206c'],[.82,'#08071a88'],[1,ink]]);
   gradient(355,0,201,413,[[0,'#07061900'],[1,ink]],true);
   const glow=c.createRadialGradient(217,227,19,217,227,217);
   glow.addColorStop(0,tint+'56');glow.addColorStop(1,tint+'00');
   box(0,0,460,413,glow);
   for(let j=0;j<19;j++){
     const x=17+(j*159)%429,y=58+((j*127+301-21*t)%301);
     rhomb(x,R(y),j%4===0?2:1,j%3?tint:paper)
   }
   if(!drawing)drawing=study(id);
   const scale=id==='stoker'?1.09:1.16;
   c.translate(225,351);c.scale(scale,scale);c.translate(-244,-356);
   drawing(t,move,observed[id]?.phase||1);
   c.restore();
   gradient(0,349,556,65,[[0,'#09071b00'],[.6,'#09071bc2'],[1,ink]]);
   gradient(0,379,960,161,[[0,'#09071a00'],[1,'#050311df']]);
 }
 function notebook(id){
   // The observer's portrait belongs to her notes, not the creature plate.
   c.save();c.beginPath();c.moveTo(0,374);c.lineTo(132,368);
   c.lineTo(113,480);c.lineTo(0,480);c.closePath();c.clip();
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(im.posterSable,-39,339,176,176);
   gradient(0,355,135,125,[[0,ink],[.23,'#08051b00'],[.74,'#08051b00'],[1,'#08051b96']]);
   c.restore();
   type('FIELD NOTES',143,374,gold,0,310,2);
   const lines=wrap(entries[id][1],316);
   lines.forEach((s,i)=>type(s,143,400+i*22,paper,0,316))
 }
 function draw(){
   const id=current(),foe=foes[id],live=observed[id],list=attacks(id),move=list[line];
   const [where,,,accent]=entries[id],stage=live?.phase||1;
   const recorded=Object.values(victories).filter(k=>BellBattle.rules.rooms[k]?.includes(id)).length;
   const t=freeze?0:Math.floor(age*30)/30;
   c.save();c.imageSmoothingEnabled=false;
   picture(id,t,move);
   notebook(id);
   type('FIELD GUIDE',30,24,paper,0,200,3);
   type(where.toUpperCase(),502,24,accent,0,320,2);
   type((page+1)+' / '+ids.length,925,24,paper,1);
   sweep(1,436,100,563,87,-.055);
   headline(foe.name.replace(' ','  '),493,91,438,60,-.046);
   const cap=id==='parasol'&&!live&&ids.includes('postmaster')?'149 or 298':id==='ray'&&!live&&ids.includes('lacewing')?'309 or 610':foe.hp;
   type('HP   '+(live?live.hp+' / ':'')+(live?.max||cap),502,135,paper);
   const mark=live?.hp===0?'Defeated':stage===3?'Phase III':stage===2?'Phase II':recorded?'Wins   '+recorded:live?'In battle':'Sighted';
   type(mark,925,135,mint,1);
   list.forEach((k,i)=>{
     const y=181+i*44,title=titleOf(id,k),base=moves[k][1],on=i===line;
     const damage=Math.round(base*phasePower(id,stage));
     const area=partyHits.has(k),assist=k==='shift'||k==='turn';
     const target=live?.hp&&live.move===k?live.target:null;
     const portrait=target&&!area&&!assist&&im[target.toLowerCase()+'P'];
     const effect=target==='Stoker'?'Stoker   -'+guardians[id].backfire:assist?'+38% Time':(area?'Party':portrait?'': 'One hero')+'   -'+damage;
     if(on){sweep(0,442,y+12,688,66,-.01);TideUI.cursor(c,487,y+8)}
     BellIcon(c,assist?'time':area?'bell':'attack',505,y-2);
     type(title,539,y,on?ink:paper,0,216,2);
     if(portrait){
       c.save();c.imageSmoothingEnabled=true;
       c.drawImage(portrait,0,0,320,320,824,y-12,39,39);c.restore()
     }
     type(effect,922,y,on?ink:pale,1,159)
   });
   if(list.length<3){
     const y=186+list.length*44;
     const note=move==='backdraft'&&live?.move===move&&live.target==='Stoker'?'Hatch jammed. Party safe.':guardians[id]?(partyHits.has(move)?'Strikes the party':'Can be redirected'):{stamp:'Redirect to break the seal',letters:'Cannot be redirected',surge:'Guard to expose Breakwater',spume:'Cannot be redirected',punch:'Guard to expose the Clerk',audit:'Cannot be redirected',
       halt:'Guard to keep your gauge',edict:'Cannot be redirected',shift:'Speeds up a partner',turn:'Speeds up a partner',needle:'Can be redirected',shriek:'Can be redirected',glare:'Can be redirected',
       refract:'Cannot be redirected',march:'Guard to expose Pallbear',curtain:'Guard to prevent Slowed',
       coals:'Guard to expose Slagback'}[move];
     type(note,504,y,pale,0,419)
   }
   banner('Tactics',502,349,32,accent);
   if(!freeze){
     const x=641,y=339,w=283;
     box(x,y,w,2,'#49415b');box(x,y,R(w*age/2.4),2,accent);
     rhomb(x+R(w*age/2.4),y+1,4,gold)
   }
   wrap(tactic(id,move),425).forEach((s,i)=>type(s,503,369+i*22,paper,0,425));
   box(23,480,914,1,'#efcc9666');
   keys([ids.length>1&&['A D','Creature'],list.length>1&&['W S','Move'],!freeze&&['E','Replay'],['B',back?'Back':'Resume']].filter(Boolean));
   c.restore()
 }
 function state(){return {id:current(),move:attacks(current())[line],known:ids.slice(),age}}
 return {open,draw,key,state,fromHelp:()=>back,tick(dt,reduced=freeze){
   freeze=reduced;age=freeze?0:min(2.4,age+dt)
 }}
};
