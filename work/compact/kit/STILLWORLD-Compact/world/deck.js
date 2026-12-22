// Postal landship. The deck has its own coordinates. Parked world coordinates
// and the distance to the next encounter are held until the gangway closes.
window.PostDeck=function(api,context,leave,chart,saved,p){
 'use strict';
 const {c,im,keys}=api,{min,max,hypot,floor}=Math;
 const cabin=LandshipCabin(c,im),ink=MenuInk(c,im);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const d={x:480,y:369,dir:'N',speed:0,distance:0,time:0};
 if(saved&&Number.isFinite(saved.x+saved.y)){
   d.x=clamp(saved.x,134,826);d.y=clamp(saved.y,250,412);
   if(['W','S','E','N'].includes(saved.dir))d.dir=saved.dir
 }
 const names=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
 const before=[
   'Dad taught me to listen for a bent nail. Takes two taps. I still catch myself waiting for him to tell me I got it right.',
   'I’ve left a patch of paper blank. If I draw our street from memory now, I’ll never know which bits I invented.',
   'I put a letter under every pillow. Nobody should wake up and wonder if anyone remembered them.',
   'I planted beans in the cracked mugs. If we’re still travelling in a month, we’ll have supper.',
   'See those two empty sockets above the legs? I’ve been saving them for something.',
   'The left piston knocks a little late. I tried fixing it. Couldn’t sleep until I put it back.',
   'One brass button. That’s all I found in the lining. It’s going on the good coat.',
   'A sketch of eight cups. Steam curls above three. The ink on the others is still wet.'
 ];
 const after=[
   'First time we lifted off I reached for the rail. Pip was already hanging on to my hand.',
   'I can see the roads we missed from up here. There’s a light east of Pearl Quay. Wick Island, I think.',
   'I kept all their letters in the bunks. Even when it was just us. Especially then.',
   'The beans flowered this morning. Up here I have to do the bees’ work with a paintbrush.',
   'Those sockets held. I spent the whole first flight down by the legs with a wrench in each hand.',
   'When the feet left the ground, the rhythm stopped. Then I heard everybody breathing.',
   'The button fits the hole in the window latch. Sorry about the coat.',
   'Eight cups again. This time there’s a ring on the paper where a real one stood.'
 ];
 const crew=api.crew();
 let room=crew.includes(saved?.room)?saved.room:-1;
 const workshop=()=>api.flag('watchWon')?'Brass star fitted   +24 HP':api.flag('beacon')?'Beacon fitted   •   Last Watch south of the Sunwheel':api.flag('wickLens')?'Fit the keeper’s lens':'Find the lens east of Pearl Quay';
 function key(k){
   if(room<0&&k!=='KeyV'&&k!=='KeyB')return false;
   stop();
   if(room<0&&k==='KeyB'){
     if(api.flag('wickLens')&&!api.flag('beacon')){
       api.mark('beacon');api.fx('chest');
       api.localLine('Workshop','The lens catches a glint on the horizon. The party starts ordinary roaming fights with a quarter gauge extra. Look south of the Sunwheel in Chapter XIV.')
     }else api.localLine('Workshop',api.flag('watchWon')?'The brass star adds 24 HP to every traveler in battle.':api.flag('beacon')?'A second light burns south of the Sunwheel. Reach Last Watch in Chapter XIV.':'The empty socket fits a lighthouse lens. The keeper on Wick Island, east of Pearl Quay, might spare one.')
     return true
   }
   if(room<0)room=crew[0];
   else if(['KeyX','KeyV','Tab'].includes(k))room=-1;
   else if(k==='KeyZ')return false;
   else if(k==='KeyA'||k==='KeyD')room=crew[(crew.indexOf(room)+(k==='KeyA'?-1:1)+crew.length)%crew.length];
   else if(api.ok(k)){
     const q=p.quests?.[room],epilogue=q?.step===3?PersonalStories[room].keeps[q.reply]:null;
     api.localLine(names[room],epilogue||(context.chapter>=9?after:before)[room]);return true
   }else return true;
   api.fx('door');api.checkpoint();return true
 }
 const near=()=>d.y>376&&Math.abs(d.x-480)<76?4:
   d.y<=311?[184,384,578,779].findIndex(x=>Math.abs(d.x-x)<82):-1;
 const labels=['Rest in the bunks','Unroll the chart','Change equipment','Read the mail','Return to the helm'];
 const mail=[
   'If anyone finds a boy asking for the bell keeper, please don’t send him up the hill alone.',
   'They left the lamps on for the late crossing. I can see them from my bed. I’ve counted them twice.',
   'My sister is on the packet. She mends nets, so look for a woman with blue thread round her thumb.',
   'Please leave the little window open when the singing starts. My mother knows the tune.',
   'Three boxes washed up this morning. The corners are gone. The names are still there.',
   'They’ve shut the counter. There’s a whole queue of us outside with letters for the same street.',
   'Venn, if there’s a place for me at supper, I’ll bring a chair. I remember where we kept them.',
   'Pip, if a door’s too high to knock on, try the drainpipe. It carries all the way up to the roof.',
   'We’ve put a lamp at the end of the pier. If you see us from the air, dip a wing.',
   'A light came on between the branches tonight. I stayed up to see who would come down.',
   'The sea’s gone quiet under the lighthouse. I heard somebody winding a watch.',
   'Please tell the driver there’s still a passenger on the platform. He’s been here since Tuesday.',
   'This envelope came back with my own address on it. I’d forgotten my hand used to look like that.',
   'Leave the latch up. I’d like to hear the door open from this side.',
   'Seven minutes is enough to boil the kettle. I’ll set out the cups.',
   'First collection of the morning. One envelope. Someone’s drawn a little sun where the stamp should go.'
 ];
 function stop(){keys.clear();d.speed=0}
 function use(){
   stop();
   switch(near()){
     case 0:
       if(!api.flag('rested')){api.mark('rested');api.fx('turn')}
       api.localLine('Bunks','A warm blanket and a little sleep. The party has 12 extra Haste until its next victory.');break;
     case 1:chart();break;
     case 2:api.workbench();break;
     case 3:api.localLine('Postmarked today',mail[context.chapter-1]);break;
     case 4:leave();break
   }
 }
 let elapsed=0,dirty=false;
 function tick(dt){
   d.time+=dt;if(room>=0)return;elapsed+=dt;
   const x=+keys.has('KeyD')-keys.has('KeyA'),y=+keys.has('KeyS')-keys.has('KeyW');
   const n=hypot(x,y),u=d.x,v=d.y;
   const dash=keys.has('ShiftLeft')||keys.has('ShiftRight'),step=(dash?253:148)*dt/(n||1);
   if(n)d.dir=x?x>0?'E':'W':y>0?'S':'N';
   d.x=clamp(d.x+x*step,134,826);d.y=clamp(d.y+y*step,250,412);
   const l=hypot(d.x-u,d.y-v);
   d.speed=l/(dt||1);
   if(l){
     if(floor(d.distance/32)!==floor((d.distance+l)/32))api.step();
     d.distance+=l;dirty=true
   }
   if(dirty&&(!l||elapsed>2)){api.checkpoint();dirty=false;elapsed=0}
 }
 function draw(hidden){
   const t=api.reduced?0:d.time;
   c.save();c.imageSmoothingEnabled=false;cabin(t,room,api.flag('beacon'),api.flag('watchWon'));
   if(room<0&&api.flag('starIron')){
     c.save();c.globalCompositeOperation='lighter';
     for(const xx of [84,874]){
       const light=c.createRadialGradient(xx,355,0,xx,355,54);
       light.addColorStop(0,'#ffa042a8');light.addColorStop(1,'#ff6a1000');
       c.fillStyle=light;c.fillRect(xx-54,301,108,108)
     }
     c.restore()
   }
   if(room>=0){
     const name=names[room],face=im[name.toLowerCase()+'P'];
     if(face)c.drawImage(face,0,0,320,320,278,84+Math.round(2*Math.sin(t*2)),320,320);
     ink.gradient(0,337,960,203,[[0,'#10092100'],[.4,'#09051af8'],[1,'#09051a']]);
     if(!hidden){
       ink.type(name+'   /   Crew quarters',480,411,ink.gold,.5);
       ink.type('A D   Change room       E   Talk       X   Deck',480,478,ink.paper,.5)
     }
     c.restore();return
   }
   const x=Math.round(d.x),y=Math.round(d.y);
   if(context.who==='pip'){
     const row={N:2,W:1,E:3,S:0}[d.dir],fr=d.speed?[0,1,0,2][floor(t*9)%4]:0;
     c.drawImage(im.pipField,fr*96,row*96,96,96,x-48,y-88,96,96)
   }else TideActors.draw(c,im,{...d,x,y,who:'venn',time:t,idle:d.speed?0:1,stride:d.distance/18,run:d.speed>165,reduced:api.reduced});
   if(!hidden){
     ink.gradient(0,461,960,79,[[0,'#10092100'],[1,'#09051af8']]);
     const i=near();
     if(i>=0)TideUI.banner(c,labels[i],480,480);
     else{
       ink.type('I   Decks     V   Crew     B   Workshop',30,494,ink.paper,0,465);
       ink.type(workshop(),505,494,ink.gold,0,310)
     }
     ink.type('Z   Helm',929,499,ink.gold,1)
   }
   c.restore()
 }
 return {tick,draw,use,stop,key,goal:()=>room>=0?names[room]+"’s quarters":labels[near()]||'Rest, plan a crossing, change gear or read the mail.',
   info:()=>({x:d.x,y:d.y,dir:d.dir,room,station:near()})}
};
