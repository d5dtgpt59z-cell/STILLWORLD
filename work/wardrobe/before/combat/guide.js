// Sable's sketches reuse the battle joints on a separate clock.
// Page turns and demonstrations have no access to the battle resolver.
window.FieldGuide=function(c,im,label){
 'use strict';
 const {foes,moves}=BellBattle.rules;
 const {box,frame,words,centered,rhomb,star,cut,grad,gold,cream,ink,ruby}=BellPaint(c);
 const {min,max,round:R,sin,PI}=Math;
 const clamp=v=>min(1,max(0,v)),step=(x,a,b)=>clamp((x-a)/(b-a)),mix=(a,b,t)=>a+t*(b-a);
 const ramp=(x,a,b)=>{const u=step(x,a,b);return u*u*(3-2*u)},hold=(x,a,b,d,e)=>ramp(x,a,b)-ramp(x,d,e);
 const mint='#93f3e2',pale='#c8cae3',copper='#ce9251';
 const entries={
   parasol:['Western roads','I once put three of these on a map as street lamps.','meadow','#f488ad'],
   coffin:['Western roads','The shrine rocks when it walks. The little lamp stays lit.','meadow','#ffd076'],
   ray:['Western roads','Its shadow passed over the grass before I saw it in the sky.','meadow','#82edff'],
   keeper:['Bell Bridge','Venn used to swing from its thumb. I can see where the stone wore smooth.','bridge','#71f7ee'],
   whistle:['Copper Lift','A whistle used to call the next shift. Listen for the breath before the note.','mine','#fab166'],
   slag:['Copper Lift','When it lowers its horns, the coals on its back burn white.','mine','#ff9265'],
   breaker:['Pearl Quay','I picked up a piece of sea glass at the wharf. It turned out to be a tooth.','quayArena','#77fbf8'],
   inspector:['Orison','The flowers on its lapel smell of rain. It punched a star in my map.','cityArena','#ffd17e'],
   regent:['The Spindle','The crown has a second hand for every town. One is holding still.','spireArena','#ff9b80'],
   lacewing:['Lantern Bay','Each feather is a different key. One of them fits the lock on my drawing case.','tideArena','#80eeff'],
   choir:['Cantor Abbey','I heard seven notes. Orrik found seven tiny pipes tucked behind its shell.','choirArena','#ffb2ee'],
   warden:['The Lower Gate','I counted seven lights around its wheel. Halfway through, they turn back.',im.sluiceArena?'sluiceArena':'groveArena','#ffc970']
 };
 const hints={
   surge:'Guard the charge to expose Breakwater for two hits. Noll can strike and mend a standing ally in one turn.',
   spume:'Spray washes over everyone. Guard to take a quarter of the hit, or set Split to protect the weakest traveler.',
   punch:'Guard Ticket Punch to expose the Clerk for two hits. Hush can copy its full force even if you guard.',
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
   fist:'Set Counter with Venn, then Survey with Sable. Have Pip use Redirect. Venn will catch the blow and strike the weak point.',
   crush:'The raised fist marks a heavy strike. Guard with the hero in its path, or use Redirect to send it back.',
   toll:'The bell hits everyone. Counter protects Venn alone. Have Sable and Pip Guard. At half health, the Keeper gets faster and hits harder.',
   shift:'Tinwhistle pushes its partner’s gauge ahead by 38%. Target the bat first. Use Attack, Survey, then Attack before it calls.',
   shriek:'Even alone, Tinwhistle can still shriek. Finish it with a direct attack or turn the sound back with Redirect.',
   coals:'Guard with the target of the charge. Slagback will expose its flank for two hits. Redirect would prevent that opening.',
   curtain:'Spores drain a partly filled time gauge. Guard to keep your progress or use Pip’s Redirect to turn the spores back.',
   march:'Guard with the hero in its path. Your next two hits deal 50% more damage. Redirect prevents that opening.',
   refract:'The light splits and strikes everyone. Pip cannot send it back. Use Guard if the ray will survive your next attack.',
   glare:'The red eye fixes on one hero. Pip can send the beam back. If Venn has Counter ready, he can take it for them.'
 };
 const all=Object.keys(entries);
 let page=0,line=0,age=0,ids=[],observed={},victories={},drawing=null,freeze=false,back=false;
 const current=()=>ids[page],attacks=id=>[...new Set(foes[id].pattern.map(a=>a[0]))];
 function wrap(str,w){
   const out=[];let row='';
   for(const word of str.split(' ')){
     const next=row?row+' '+word:word;
     if(RidgeType.width(next,1)>w){out.push(row);row=word}else row=next
   }
   return out.concat(row)
 }
 function select(i){
   page=(i+ids.length)%ids.length;
   const id=current();
   line=max(0,attacks(id).indexOf(observed[id]?.move));age=0;drawing=null;announce()
 }
 function announce(){
   const id=current(),key=attacks(id)[line];
   label?.(foes[id].name+'. '+moves[key][0]+'. '+hints[key])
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
   if(id==='choir')ChoirArmor(im);
   if(id==='breaker'||id==='regent')SpindleArmor(im);
   const boss=id==='keeper',lift=id==='slag'||id==='breaker'||id==='whistle';
   const frames=[0,1,2,3].map(n=>{
     if(boss)return im['bell'+n];
     const pic=document.createElement('canvas');pic.width=pic.height=320;
     pic.getContext('2d').drawImage(im[id],n%2*320,(n>>1)*320,320,320,0,0,320,320);return pic
   });
   const draw=(boss?KeeperPoses:lift?MinePoses:RoadPoses)({id,frames,step,ramp,hold,mix,clamp,...EnemyParts(frames)});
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
     const [left,y,k]={breaker:[-31,-65,1],inspector:[-31,-54,1],regent:[-31,-55,1],choir:[-31,-55,1],lacewing:[8,2,.85],keeper:[-4,18,.85],warden:[-31,-55,1],ray:[5,17,.90],whistle:[-39,-49,1],
       slag:[-31,-65,1],coffin:[-38,-54,1],parasol:[-31,-54,1]}[id];
     c.save();c.translate(244,356);c.scale(1,.126);
     const shadow=c.createRadialGradient(0,0,0,0,0,164);
     shadow.addColorStop(0,'#0b081bf7');shadow.addColorStop(1,'#11081900');box(-164,-164,328,328,shadow);
     c.restore();c.drawImage(plate,left+R(dx),R(y+dy),R(k*plate.width),R(k*plate.height))
   }
 }
 function picture(id,t,move){
   const [,story,place,tint]=entries[id],image=im[place];
   c.save();c.beginPath();c.rect(43,76,402,307);c.clip();
   const scale=max(402/image.width,307/image.height),w=image.width*scale;
   const shift={breaker:.32,inspector:.53,regent:.47,choir:.46,lacewing:.34,ray:.1,coffin:.63,parasol:.96,whistle:.13,slag:.86,keeper:.68,warden:.48}[id];
   c.imageSmoothingEnabled=true;c.drawImage(image,43-R((w-402)*shift),76,R(w),R(image.height*scale));
   c.imageSmoothingEnabled=false;
   box(43,76,402,307,grad(76,307,['#170d2d84','#17132820','#0a0b1eca']));
   const glow=c.createRadialGradient(243,215,28,243,218,215);
   glow.addColorStop(0,tint+'5e');glow.addColorStop(.8,tint+'0c');glow.addColorStop(1,'#100b2180');
   box(43,76,402,307,glow);
   for(let j=0;j<19;j++){
     const x=53+(j*159)%376,y=100+((j*127+250-21*t)%250);
     rhomb(x,R(y),1+(j%4===0?1:0),j%3?tint:cream)
   }
   if(!drawing)drawing=study(id);
   drawing(t,move,observed[id]?.phase||1);
   c.restore();
   for(const y of [75,382]){box(43,y,402,1,copper);for(const x of [44,444])rhomb(x,y,3,gold)}
   const lines=wrap(story,368);
   lines.forEach((s,i)=>centered(s,244,418-(lines.length-1)*11+i*22,cream));
 }
 function draw(){
   const id=current(),foe=foes[id],live=observed[id],list=attacks(id),move=list[line];
   const [where,,,accent]=entries[id],stage=live?.phase||1;
   const recorded=Object.values(victories).filter(k=>BellBattle.rules.rooms[k]?.includes(id)).length;
   const t=freeze?0:Math.floor(age*30)/30;
   c.save();c.imageSmoothingEnabled=false;
   box(0,0,960,540,'#08061ad2');
   frame(26,18,908,502);
   box(456,32,17,426,grad(30,450,['#17132933','#0908179a','#120c220b']));
   for(const x of [457,471])box(x,34,1,419,'#bf824651');
   for(const y of [55,238,432]){rhomb(464,y,5,ink);rhomb(464,y,4,'#c79253');rhomb(464,y,3,'#562a37')}
   centered('SABLE’S FIELD GUIDE',244,39,gold,1,3);
   picture(id,t,move);
   words(where,494,44,accent,2);
   words((page+1)+' / '+ids.length,896,44,pale,1,'right');
   const cap=id==='ray'&&!live&&ids.includes('lacewing')?'309 or 610':foe.hp;
   words('HP   '+(live?live.hp+' / ':'')+(live?.max||cap),494,124,cream);
   const mark=live?.hp===0?'Defeated':stage===2?'Phase II':recorded?'Wins   '+recorded:live?'In battle':'Sighted';
   words(mark,897,124,mint,1,'right');
   c.save();c.translate(494,77);c.scale(1.8,1.8);words(foe.name,0,0,gold,2);c.restore();
   box(493,155,405,1,'#ac744ca0');
   list.forEach((k,i)=>{
     const y=172+i*39,[title,base]=moves[k],on=i===line;
     const damage=Math.round(base*(stage===2?1.22:1));
     const area=['refract','toll','night','refrain','spume','audit','edict'].includes(k),assist=k==='shift'||k==='turn';
     const target=live?.hp&&live.move===k?live.target:null;
     const effect=assist?'+38% Time':(area?'Party':target||'One hero')+'   -'+damage;
     if(on){
       cut(494,y,401,33,5,'#daa76c');
       cut(495,y+1,399,31,4,grad(y,33,['#7d4335','#482339']));
       ruby(497,y+16,6)
     }
     BellIcon(c,assist?'time':area?'bell':'attack',510,y+7);
     words(title,543,y+9,on?gold:cream);
     words(effect,880,y+9,on?cream:pale,1,'right')
   });
   if(list.length<3){
     const y=185+list.length*39;
     const note={surge:'Guard to expose Breakwater',spume:'Cannot be redirected',punch:'Guard to expose the Clerk',audit:'Cannot be redirected',
       halt:'Guard to keep your gauge',edict:'Cannot be redirected',shift:'Speeds up a partner',turn:'Speeds up a partner',needle:'Can be redirected',shriek:'Can be redirected',glare:'Can be redirected',
       refract:'Cannot be redirected',march:'Guard to expose Pallbear',curtain:'Guard to prevent Slowed',
       coals:'Guard to expose Slagback'}[move];
     words(note,496,y,pale)
   }
   box(493,295,405,1,'#ac744ca0');star(506,321,7,accent);
   words('Tactics',527,313,accent,2);
   if(!freeze&&age<2.4){
     box(793,320,104,3,'#101022');box(793,320,R(104*age/2.4),3,accent);
     rhomb(850,321,4,gold)
   }
   wrap(hints[move],399).forEach((line,i)=>words(line,495,349+i*23,cream));
   box(56,463,848,1,'#a97549a1');
   const help=[ids.length>1?'A D   Creature':'',list.length>1?'W S   Move':'',!freeze?'E   Replay':'',back?'B   Back':'B   Resume'].filter(Boolean).join('       ');
   centered(help,480,482,gold);
   c.restore()
 }
 function state(){return {id:current(),move:attacks(current())[line],known:ids.slice(),age}}
 return {open,draw,key,state,fromHelp:()=>back,tick(dt,reduced){
   freeze=reduced;age=freeze?0:min(2.4,age+dt)
 }}
};
