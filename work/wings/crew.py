from pathlib import Path
f=Path('world/cabin.js')
s=f.read_text().replace(' return function draw(t=0){',""" // A cutaway of the crew deck. Keep the woodwork and hull from downstairs.
 function quarters(i,t){
   seed=8701+i;
   const cloth=[red,sea,amber,jade,rum,wave,claret,iron][i];
   bevel(58,44,364,139,bark,rum,root);
   for(let y=48;y<178;y+=10)timber(62,y,356,9);
   for(let x=63;x<420;x+=87)pipe(x,44,6,136,true);
   windowLight(306,95,32);windowLight(386,95,20);
   rope(74,53,406,53,13);
   for(let j=0;j<8;j++){
     const x=100+37*j,y=54+R(13*sin(PI*(j+1)/9));
     letter(x,y,14,10,j===i?milk:amber,bronze);rivet(x+6,y)
   }
   for(const y of [97,131])books(92,y,43);
   bevel(79,148,321,32,cloth,amber,root);trim(78,145,324,5);
   for(let x=88;x<393;x+=21)rivet(x,157);
   for(let j=0;j<=i%4;j++)parcel(320+j*14,134-j*3,13,10);
   plant(106,144,22);plant(381,144,26);
   if(i===3)for(let x=290;x<360;x+=19)plant(x,144,20+rnd(14));
   if(i===4||i===6)wheel(325,129,14,t);
   if(i===1||i===7)letter(296,123,34,21);
   shine(304,94,51,'#75fcef28')
 }
 return function draw(t=0,room=-1,beacon=false,star=false){""").replace("   c.save();c.imageSmoothingEnabled=false;c.drawImage(frame", """   if(room>=0)quarters(room,t);
   if(beacon){windowLight(240,36,11);shine(240,36,20,'#85ffff66')}
   if(star)for(let j=-6;j<=6;j++){r(240+j,36,1,1,milk);r(240,36+j,1,1,milk)}
   c.save();c.imageSmoothingEnabled=false;c.drawImage(frame""")
f.write_text(s)
f=Path('game.js');s=f.read_text().replace('crew:()=>TrailGrowth.present(growth)','crew:()=>!flags.joined&&!growth.harbor&&!growth.voyage?[0,1]:TrailGrowth.present(growth)');f.write_text(s)
f=Path('world/deck.js');s=f.read_text().replace('leave,chart,saved){','leave,chart,saved,p){')
s=s.replace(' const near=()=>',""" const names=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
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
 const near=()=>""")
s=s.replace('   d.time+=dt;elapsed+=dt;', '   d.time+=dt;if(room>=0)return;elapsed+=dt;')
s=s.replace('cabin(t);',"""cabin(t,room,api.flag('beacon'),api.flag('watchWon'));
   if(room>=0){
     const name=names[room],face=im[name.toLowerCase()+'P'];
     if(face)c.drawImage(face,0,0,320,320,278,84+Math.round(2*Math.sin(t*2)),320,320);
     ink.gradient(0,337,960,203,[[0,'#10092100'],[.4,'#09051af8'],[1,'#09051a']]);
     if(!hidden){
       ink.type(name+'   /   Crew quarters',480,411,ink.gold,.5);
       ink.type('A D   Change room       E   Talk       X   Deck',480,478,ink.paper,.5)
     }
     c.restore();return
   }""")
s=s.replace("else ink.type('Bunks      Chart      Workbench      Mail',30,499,ink.paper,0,636);","""else{
       ink.type('V   Crew quarters       B   Workshop',30,494,ink.paper,0,465);
       ink.type(workshop(),505,494,ink.gold,0,310)
     }""").replace('return {tick,draw,use,stop,goal:()=>labels','return {tick,draw,use,stop,key,goal:()=>room>=0?names[room]+’s quarters’:labels'.replace('’s quarters’', '"’s quarters"')).replace('dir:d.dir,station:near()','dir:d.dir,room,station:near()')
f.write_text(s)
