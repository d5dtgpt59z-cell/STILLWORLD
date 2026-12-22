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
 const present=api.crew(),crew=context.chapter>=8?names.map((_,i)=>i):present;
 const keepsakes=['His hammer is where he left it. The loop still holds the shape of his hand.',
   'The tide has taken a corner of the chart. The house she drew in pencil is dry.',
   'The night bag is open. Every letter faces the door.',
   'A bean has pushed through the cloth over the mug. Someone has been watering it.',
   'There’s a ring of oil on the pillow where he kept his tools.',
   'The music stops halfway down the page. A pair of spectacles holds the place.',
   'His spare coat hangs from a nail. There’s still a little warmth in the lining.',
   'A pencil, sharpened at both ends. On the pillow, one word in tiny letters. “Keep.”'];
 let letter=-1;
 const pets=PostPets.ids.filter(id=>p.pets?.[id]);
 let room=crew.includes(saved?.room)?saved.room:-1;
 const workshop=()=>api.flag('watchWon')?'Brass star fitted   +24 HP':api.flag('beacon')?'Beacon fitted   •   Last Watch south of the Sunwheel':api.flag('wickLens')?'Fit the keeper’s lens':'Find the lens east of Pearl Quay';
 function key(k){
   if(letter>=0){
     if(k==='KeyA'||k==='KeyD'){
       letter=(letter+mail.length+(k==='KeyA'?-1:1))%mail.length;api.fx('turn')
     }else if(api.ok(k)||['KeyX','Tab','KeyZ'].includes(k))letter=-1;
     return true
   }
   if(room<0&&k==='KeyR'&&context.chapter>=9){
     stop();
     const r=TrailGrowth.retrofits[p.refits||0];
     const tell=text=>api.localLine('Workshop',text);
     if(!r)tell('All three fittings installed. Every traveler gains 30 HP, 8% haste and 10 attack.');
     else{
       const [chapter,cost,name,effect]=r;
       if(context.chapter<chapter)tell(name+' plans arrive in Chapter '+chapter+'. '+effect+'.');
       else if(p.coins<cost)tell(name+' costs '+cost+' coins. You have '+p.coins+'. '+effect+'.');
       else api.choose(name+'   '+effect+'   '+cost+' coins',['Later','Install'],i=>{
         if(i&&TrailGrowth.install(p)){api.fx('chest');api.checkpoint();tell(name+' installed. '+effect+' for the rest of the journey. '+p.coins+' coins left.')}
       })
     }
     return true
   }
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
     if(!present.includes(room)){api.localLine('An empty bunk',keepsakes[room]);return true}
     const q=p.quests?.[room],epilogue=q?.step===3?PersonalStories[room].keeps[q.reply]:null;
     const line=context.chapter===8&&room===2?'I leave the lamp on and shut the door. From the hall it looks as if somebody is home.':
       context.chapter>=9&&!api.flag('wingsSeen')&&room===0?'The floor moves the same way it used to. I keep expecting everyone to be here.':(context.chapter>=9?after:before)[room];
     api.localLine(room===7?'Hush’s notebook':names[room],epilogue||line);return true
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
 mail.length=Math.min(context.chapter,mail.length);
 // Replies come back with each traveler. A letter cannot precede its author.
 const replies=[
   'Pip, I heard you at the door. I thought I’d forgotten how to answer. Then my hand knocked twice all by itself.',
   'I’ve put the route home in the margin. The paper is thin there. Hold it up to the lamp and you can see the old road too.',
   '',
   'You kept my beans alive. I left one in your mug. There’s a nail hole in the bottom, which is just right.',
   'I turned the key over and over until I wore a line in the table. I’ve left the key there. You can ask me about it now.',
   'I wrote down the sounds you make on the stairs. The last note is always higher when you’re bringing good news.',
   'When you handed me the envelope I nearly asked if you’d seen my friends. Then I looked up.',
   'A small drawing of a mail bag. Seven pairs of hands are reaching down to help carry it.'
 ];
 if(context.chapter>=8)for(const i of present)if(replies[i])mail.push(names[i]+'   /   '+replies[i]);
 if(api.flag('familyPost'))mail.push('Please cross us off the missing board. We found one another. We’re staying on a few days to help read the names.');
 if(api.flag('witnessWire'))mail.push('We played the reel for the families. Someone in the back knew her voice. The whole hall stood for the conductor.');
 function stop(){keys.clear();d.speed=0}
 function use(){
   stop();
   switch(near()){
     case 0:
       if(!api.flag('rested')){api.mark('rested');api.fx('turn')}
       api.localLine('Bunks','A warm blanket and a little sleep. The party has 12 extra Haste until its next victory.');break;
     case 1:chart();break;
     case 2:api.workbench();break;
     case 3:letter=mail.length-1;api.fx('turn');break;
     case 4:leave();break
   }
 }
 let elapsed=0,dirty=false;
 function tick(dt){
   d.time+=dt;if(room>=0||letter>=0)return;elapsed+=dt;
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
   c.save();c.imageSmoothingEnabled=false;cabin(t,room,api.flag('beacon'),api.flag('watchWon'),!present.includes(room));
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
     if(!present.includes(room)){c.fillStyle='#11193293';c.fillRect(0,0,960,540)}
     else if(face)c.drawImage(face,0,0,320,320,278,84+Math.round(2*Math.sin(t*2)),320,320);
     ink.gradient(0,337,960,203,[[0,'#10092100'],[.4,'#09051af8'],[1,'#09051a']]);
     if(!hidden){
       ink.type(name+(present.includes(room)?'   /   Crew quarters':'   /   Bunk unused'),480,411,ink.gold,.5);
       ink.type('A D   Change room       E   '+(present.includes(room)?'Talk':'Examine')+'       X   Deck',480,478,ink.paper,.5)
     }
     c.restore();return
   }
   for(const [j,id] of pets.entries()){
     const phase=t*(.39+j*.011)+j*2.4,move=Math.abs(Math.cos(phase))>.34&&!api.reduced;
     const px=480+(280-18*j)*Math.sin(phase),py=292+(j%3)*40+16*Math.cos(phase*2);
     const art=TrailGrowth.petBonus(p,id)?.art||id;
     if(im[art])PostPets.sprite(c,im,art,move?floor(t*8)%4:PostPets.idle(t+j),px,py,.7,Math.cos(phase)<0)
   }
   const x=Math.round(d.x),y=Math.round(d.y);
   if(context.who==='pip'){
     const row={N:2,W:1,E:3,S:0}[d.dir],fr=d.speed?[0,1,0,2][floor(t*9)%4]:0;
     c.drawImage(im.pipField,fr*96,row*96,96,96,x-48,y-88,96,96)
   }else TideActors.draw(c,im,{...d,x,y,who:'venn',time:t,idle:d.speed?0:1,stride:d.distance/18,run:d.speed>165,reduced:api.reduced});
   if(letter>=0&&!hidden){
     c.fillStyle='#0e0a21cb';c.fillRect(0,0,960,540);
     c.fillStyle='#603130';c.fillRect(144,106,672,338);
     c.fillStyle='#f4daa1';c.fillRect(150,112,660,324);
     c.fillStyle='#ab462c';c.fillRect(160,121,640,4);c.fillRect(160,422,640,4);
     ink.type('Ship’s mail   /   '+(letter+1)+' of '+mail.length,480,157,'#78332e',.5,590,2);
     ink.wrap(mail[letter],556).forEach((line,i)=>ink.type(line,480,226+i*33,'#361e30',.5,565));
     ink.type('A D   Browse letters         X   Close',480,469,ink.paper,.5);
     c.restore();return
   }
   if(!hidden){
     ink.gradient(0,461,960,79,[[0,'#10092100'],[1,'#09051af8']]);
     const i=near();
     if(i>=0)TideUI.banner(c,labels[i],480,480);
     else{
       ink.type(context.chapter>=9?'I  Decks   V  Crew   B  Lens   R  Upgrades':'I   Decks     V   Crew     B   Workshop',30,494,ink.paper,0,465);
       ink.type(workshop(),505,494,ink.gold,0,310)
     }
     ink.type('Z   Helm',929,499,ink.gold,1)
   }
   c.restore()
 }
 return {tick,draw,use,stop,key,goal:()=>room>=0?names[room]+"’s quarters":labels[near()]||'Rest, plan a crossing, change gear or read the mail.',
   info:()=>({x:d.x,y:d.y,dir:d.dir,room,station:near()})}
};
