window.BellHUD=function(c,im,P){
 const {box,grad,words,centered,cut,ruby,star,rhomb,frame,cream,gold,ink,brass,rule}=P;
 const icon=(k,x,y,z=1)=>window.BellIcon(c,k,x,y,z);
 const muted='#a6b0cc',red='#ff9984',aqua=TideUI.colors.mint,blue='#89c9fb';
 const width=(s,g=1)=>window.RidgeType.width(s,g);
 const barColors={
  blood:['#ffe4a2','#ff7257','#a42244'],hp:['#bdffea','#42dcc4','#148191'],low:['#ffdd8a','#ee624f','#8b203c'],
  time:['#e2ecff','#799fee','#5449a2'],ready:['#ffffcc','#ffd369','#d17c28'],cast:['#fffabe','#ff9341','#bb3329']
 };
 function bar(x,y,w,h,p,key,ticks=0){
   const n=Math.min(w-4,Math.max(0,Math.round((w-4)*p)));
   cut(x,y,w,h,2,'#8d7258');box(x+1,y+1,w-2,h-2,'#0b0918');box(x+2,y+2,w-4,h-4,'#29283e');
   if(n){
     box(x+2,y+2,n,h-4,grad(y+2,h-4,barColors[key]));
     box(x+1+n,y+2,1,h-4,barColors[key][0]);
   }
   for(let j=1;j<ticks;j++)box(x+2+j*(w-4)/ticks,y+2,1,h-4,'#0e0a2366');
 }
 function plate(x,y,w,h,alpha=1){
    c.save();c.globalAlpha*=alpha;
    cut(x,y,w,h,5,ink+'da');
    cut(x+1,y+1,w-2,h-2,5,brass+'d6');
    cut(x+2,y+2,w-4,h-4,4,grad(y,h,[TideUI.colors.navy+'fa',TideUI.colors.deep+'f5']));c.restore();
 }
 function select(x,y,w,h){
   cut(x,y,w,h,4,'#d4a766');cut(x+1,y+1,w-2,h-2,3,grad(y,h,['#784333','#4b2732']));
   box(x+5,y+1,w-10,1,'#ffdf9477');TideUI.cursor(c,x+1,y+Math.floor(h/2));
 }
 const travelers={
   trawl:{
     place:'The nets come loose.',resume:'Back to the quay.',
     loss:'Target Tinwhistle before it calls.\nGuard when the ray splits the light.',
     win:['Give me the end of that line.', 'A ray and a bat.\nWho was following whom?', 'Can we keep the whistle?', 'Those nets need mending.', 'Mind the hook, Pip.', 'Two flats and a very sharp note.', 'One lost button.\nWho wants to claim it?']
   },
   winch:{
     place:'The tide runs free.',resume:'Return to the winch.',
     loss:'Guard Tidal Charge to expose its flank.\nRefit can repair an ally.',
     win:['Is everybody dry?', 'Look where the water stopped.', 'I think my stamps have come unstuck.', 'I needed a good soaking.', 'Sand in both joints. Wonderful.', 'I could feel the sea change key.', 'Six buckles and a spoon.\nA very good afternoon.']
   },
   watch:{
     place:'The watch has passed.',resume:'Return to Orison.',
     loss:'Stop Latchwing first. Guard Procession\nto expose Pallbear for two hits.',
     win:['Keep close. I can hear footsteps.', 'Those little roofs match the old city.', 'Has anyone checked the mail slot?', 'A fine little shrine.\nI wonder who tends it.', 'A key must fit something here.', 'It can carry a tune, too.', 'I call the brass bits.', 'Hush holds out a little brass key.']
   },
   clerk:{
     place:'The way is clear.',resume:'Return to Orison.',
     loss:'Guard Ticket Punch to expose the Clerk.\nMimic can copy the blow.',
     win:['Do we still need a ticket?', 'I’ve seen that coat on a station map.', 'One ticket for eight, please.', 'Those flowers are still fresh.', 'The punch has a sticking spring.', 'I believe we passed inspection.', 'A whole pocket full of punched stars.', 'Hush straightens the Clerk’s cap.']
   },
   escort:{
     place:'The keys stop turning.',resume:'Return to the Spindle.',
     loss:'Stop Latchwing first. Refit can patch\nup a friend while you fight the Clerk.',
     win:['It knew we were coming.', 'The same flowers, this far out at sea.', 'Eight passengers. All accounted for.', 'I’ll take one cutting. For the grove.', 'A lock in a lock in a lock.', 'That whistle came from below.', 'Does anybody need a spare cuff?', 'Hush pockets a punched ticket.']
   },
   postmaster:{
     place:'The seal breaks.',resume:'Back to the train.',
     loss:'Redirect Postmark to break the seal.\nGuard when Dead Letters comes.',
     win:['Pip, his gears are still turning.',null,'He’s reaching for his stamp again!']
   },
   governor:{
     place:'The crown falls still.',resume:'Return to the regulator.',
     loss:'Guard Stop Work to keep your time.\nThe Warden speeds up at half health.',
     win:['All right. Let’s get them home.', 'That’s the last mark on my chart.', 'I have a lot of letters to deliver.', 'I can hear the lamps again.', 'Careful. There’s still tension on it.', 'Something is still keeping time.', 'The teeth on these wheels are warm.', 'Hush offers Venn a steady hand.']
   },
   latch:{
     place:'The keys fall silent.',resume:'Continue the search.',
     loss:'Guard when it folds its wings. Use\nRedirect to return Needle Dive.',
     win:['One of those keys came loose.\nSee it by the stone?', 'There must be a hundred locks\nin the bay. Which one fits?', 'No address. I’ll have to take this\nto lost property.', 'It’ll grow another key in spring.', 'Give me a minute with that.\nI think I can cut a spare.', 'Did you catch the last note?']
   },
   tidebell:{
     place:'The water settles.',resume:'Return to the water.',
     loss:'Stop Latchwing first. Guard Refraction.\nUse Redirect to return Red Glare.',
     win:['There’s our reflection again.', 'Don’t move. I’m trying to draw\nthe fins before I forget.', 'I can see the bottom from here!', 'Orrik, does your little crab\nknow how to swim?', 'Keep that spring dry for me, Pip.', 'The sea’s in tune again.']
   },
   echo:{
     place:'The echoes fade.',resume:'Return to the abbey.',
     loss:'Target Tinwhistle first. The two foes\nwind each other’s time gauges.',
     win:['I thought my ears were ringing.', 'One called and the other answered.\nJust like the bells back home.', 'Is that the last whistle?\nI’ve been late for three trains.', 'I believe my ears need a rest.\nI think I’ll grow a fresh pair.', 'A key to wind a bat.\nI’d love to see the lock.', 'The little one was singing\na third above the other.']
   },
   chorus:{
     place:'The great pipes go quiet.',resume:'Return to the abbey.',
     loss:'Take down Latchwing first. Use Attune\nto slow the Warden. Guard Refrain.',
     win:['Listen. I can hear the water.', 'That last note made my ink jump.', 'I felt it right through my case.', 'Give me a moment. Some of me\nis still humming.', 'Seven pipes and a spring.\nI’ll have to sketch that.', 'Let it die away.\nWait for the room to answer.']
   },
   grove:{
     place:'The path is clear.',resume:'Return to the grove.',
     loss:'Stop Veilcap first. Guard when Pallbear\ncharges to expose it for two hits.',
     win:['There’s a path under the roots.\nWatch your head.','Two sets of tracks, all the way\nback to the water.','Morrow, I think I sneezed.\nIs that possible?','It’s all right. That little shrine\nhas survived worse.']
   },
   warden:{
     place:'The gate is unguarded.',resume:'Inspect the wheel.',
     loss:'Guard Borrowed Time to expose the Warden.\nWatch for Nightfall. It hits everyone.',
     win:['Is that the mill I can hear?','Look at its shell. Those little stars\nare in exactly the right places.','Does anyone else hear ticking?\nOh. That’s me.','Quiet a moment. I’d like to count\nthe lights again.']
   },
   parasol:{
     tip:'Guard to block spores',loss:'Spores slow your time gauge.\nGuard or send them back with Redirect.',
     win:['Check the folds in your scarf.\nThose spores get everywhere.','I used to mark those as lanterns.\nI owe a few travelers an apology.','Any spores on my hat? I’ve got enough\nto carry without a garden.','Pip, your hat is sprouting.\nWhat have I told you about damp felt?']
   },
   coffin:{
     tip:'Guard to expose Pallbear',loss:'Guard when Pallbear charges.\nYour next two hits will deal more damage.',
     win:['My father used to leave apples out\nfor them in the winter.','Do you see the prints? It was following\nthe same trail we were.','I hope that little house on its back\ndoesn’t get mail.','I know that shrine. I repainted\nthe roof last spring.']
   },
   ray:{
     tip:'Redirect Red Glare',loss:'Guard against Refraction.\nUse Redirect to return Red Glare.',
     win:['That’s the first fish I’ve ever seen\nleave a shadow on a cloud.','See how the glass bends the light?\nKeep an eye on the red spot.','I’m putting “fish” on the report.\nThey can send it back if they like.','I once found a scale from one of those.\nIt made a lovely little window.']
   }
 };
 const {champions:guardians}=BellBattle.rules;
 for(const [id,g] of Object.entries(guardians))travelers[id]={place:g.placeWin,resume:g.resume,loss:g.loss,win:g.win};
 for(const [id,p] of Object.entries(BellBattle.rules.patrols)){
   travelers[id]={place:p.place,loss:p.loss,win:BellBattle.rules.party.map(()=>p.quote)}
 }
 const staged=s=>!!window.BellScene?.bosses?.[s.id];
 const foeColor=e=>e.i===1||e.id==='lacewing'?aqua:gold;
 const counter=s=>s.team.some(p=>p.counter);
 // One consistent crop for the forecast and the rows, independent of
 // active lineup, costume, animation frame and which companion is ready.
 function face(p,x,y,w,h){
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(im[p.id+'0'],0,p.hero===4?7:0,128,91,x,y,w,h);
   c.restore()
 }
 function top(f){
   const {s,time}=f,action=s.action,duo=s.enemies.length===2;
   // In a boss room, pair each life bar with its telegraph on the
   // right. Keep the sky above the boss clear through every windup.
   const b=s.boss,offset=staged(s)?311:0;
   box(0,0,960,88,grad(0,88,['#090616ad','#0b0a1900']));
   for(const e of s.enemies){
     const y=10+e.i*48,hl=f.foe===e.i;
     const attack=action?.actor===-1&&action.foe===e.i;
     const hot=e.intent.warned||attack;
     const col=foeColor(e);
     const t=e.intent;
     if(!e.hp && !attack)continue;
     c.save();c.translate(offset,0);
     plate(14,y,306,45);if(hl)select(16,y+2,302,41);
     if(duo||travelers[s.id]){rhomb(34,y+16,7,ink);rhomb(34,y+16,5,col)}
     else icon('bell',24,y+5);
     const name=e.id==='archive'?['','The Guardian','The Engine','Last Instruction'][e.phase]:e.name;
     c.save();c.translate(52,y+8);c.scale(Math.min(1,152/width(name)),1);
     words(name,0,0,hl?gold:cream,1);c.restore();
     if(e.mark&&duo){icon('mark',168,y+6);words('×'+e.mark,191,y+8,aqua)}
     words(e.hp+' / '+e.max,306,y+8,e.phase>=2?red:gold,1,'right');
     bar(26,y+29,282,10,e.hp/e.max,'blood',4);
     c.restore();
     const hero=s.team[t.target],defense=attack?action.defense:hero;
     const redirected=(attack?defense.redirect:s.redirect)&&s.threat?.foe===e.i&&!t.area&&!t.support;
     const blocked=!!hero&&defense.counter;
     const covered=!t.area&&!t.support&&!redirected&&!blocked&&(attack?defense.split===t.target:s.shield===t.target&&s.threat?.foe===e.i);
     const dest=t.backfire?'Stoker':t.support?s.enemies[t.ally].name:t.area?'Party':redirected?((attack?defense.relay:counter(s))?'Relay':'Return'):blocked?'Counter':covered?'Split':'';
     const label=t.name;
     plate(637,y,309,45);
     if(offset&&attack)select(639,y+2,305,41);
     if(duo)rhomb(655,y+16,5,col);else icon(redirected?'redirect':'time',646,y+6);
     words(label,672,y+8,hot?red:cream);
     const loss=Math.max(0,(defense?.guard?Math.ceil(t.damage/4):t.damage)-(defense?.ward||0));
     const amount=t.backfire?'  -'+t.damage:t.support||redirected||blocked||covered?'':t.area?' up to '+t.damage:'  -'+loss;
     const color=t.backfire||redirected||blocked||covered?aqua:hot?red:gold;
     if(dest)words('> '+dest+amount,932,y+8,color,1,'right');
     else{
       const x=932-width(amount);
       words('>',x-53,y+8,color);
       face(hero,x-37,y+3,33,24);
       words(amount,932,y+8,color,1,'right')
     }
     bar(650,y+29,282,10,attack?1:e.time,'cast',3);
     if(hot&&f.motion)box(652,y+31,277,6,'rgba(255,226,150,'+(0.13+.11*Math.sin(time*10))+')');
   }
   if(!duo){
     c.save();
     // Keep the shovel's flight and the lid of the boiler visible.
     if(b.id==='stoker')c.translate(160,-49);
     else if(offset)c.translate(offset,53);
     if(b.mark){
       plate(14,59,143,30);icon('mark',21,64);words('Exposed ×'+b.mark,45,66,aqua);
     }
     if(b.phase>=2){
       const px=b.mark?163:14;plate(px,59,97,30);centered(b.phase===3?'Phase III':'Phase II',px+49,66,red);
     }
     c.restore()
   }
   if(b.part&&b.hp&&!action&&!f.note){
     const q=b.part;
     const tip=q.left?q.name+' '+q.left+'   ·   '+q.hint:q.name+' broken   ·   '+q.reward;
     const w=Math.min(354,width(tip)+26);
     plate(12,344,w,32);
     centered(tip,12+w/2,352,q.left?gold:aqua,Math.min(1,(w-18)/width(tip)))
   }
   const mode=s.mode==='wait'?'Wait':'Active',y=duo?108:59;
   plate(638,y,308,29,.89);
   const keys=[['T',mode],['B','Study'],['H','Pause']];
   if(f.mute)keys.splice(2,1,['M','Muted']);
   TideUI.keys(c,keys,y+4,792,288,cream,19);
 }
 function status(f){
   const {s,target}=f;
   frame(466,384,482,144);
   const full=s.pet&&s.team.length===3;
   if(full){
     if(s.pet.used)words(s.pet.name+'   ·   Used',491,396,muted);
     else TideUI.hint(c,491,393,'6','Summon',gold)
   }
   else words('Party',497,396,gold,2);
   centered('HP',692,396,gold,1,2);
   centered('Time',862,396,gold,1,2);
   box(485,416,443,1,'#94745777');
   s.team.forEach((p,i)=>{
     const y=420+16*(full?0:3-s.team.length-(s.pet?1:0))+32*i,on=target===null?s.actor===i:target===i;
     const critical=p.hp<=p.max*.3;
     if(on){
       cut(482,y,450,30,4,target===null?'#8356386e':'#3a785c90');
       ruby(490,y+14,6,target===null?'#e65930':'#54e88f');
     }else if(p.hp&&p.time===1)star(490,y+14,5,gold);
     face(p,509,y,43,30);
     const badge=p.counter?'counter':p.guard?'guard':s.orrik===p.i&&s.bolts?'build':p.hero===2&&s.redirect?'redirect':p.hero===3&&s.split?'split':null;
     if(badge&&!s.result&&p.hp){
       icon(badge,563,y+5);
       if(badge==='build')words(String(s.bolts),587,y+7,aqua);
     }

     if(!p.hp)words('Down',561,y+6,red);
     if(p.ward)centered('+'+p.ward,778,y+7,aqua,.85);
     const hp=p.hp+' / '+p.max;
     words(hp,753,y+2,critical?red:cream,1,'right');
     bar(620,y+19,135,8,p.hp/p.max,critical?'low':'hp');
     if(!p.hp){bar(800,y+10,120,10,0,'time');return}
     if(p.time===1){
       bar(800,y+18,120,8,1,'ready');
       centered('Ready',860,y+1,gold);
     }else bar(800,y+10,120,11,p.time,'time',4);
   });
   if(s.pet&&!full){
     const {used,name,label}=s.pet;
     const y=s.team.length===2?492:476;
     box(492,y-7,433,1,'#94745777');
     if(f.summon){
       words('Summon',505,y,gold);
       words(f.summon.blocked||'Free   ·   Once per battle',919,y,f.summon.blocked?red:aqua,1,'right')
     }else{
       words(used?name:'6   Summon',505,y,used?cream:gold);
       words(used?label:name,677,y,cream);
       words(used?'Used':'Free',919,y,used?muted:aqua,1,'right')
     }
   }
 }
 function nextHero(s){
  if(s.actor>=0)return s.team[s.actor];
  if(s.action?.actor>=0)return s.team[s.action.actor];
  const score=p=>p.hp?(1-p.time)*p.speed:1e6;
  return s.team.reduce((a,b)=>score(a)<score(b)?a:b);
 }
 function rows(str,x,y,col){
    const lines=str.split('\n');
    lines.forEach((line,i)=>{
      const fit=x<=162&&x>=155?(y===442?478:272):Infinity;
      if(width(line)<=fit)return words(line,x,y+i*21,col);
      c.save();c.translate(x,y+i*21);c.scale(fit/width(line),1);words(line,0,0,col);c.restore();
    });
 }
 function visibleText(f){
   const {s}=f,a=s.action;
   if(a){
     const e=s.enemies[a.foe];
     if(a.signature)return [a.title,[
       'Strike back to refill\n30% of your gauge.',
       'Chart a weakness. Drain\n30% of the foe’s gauge.',
       'Return a blow to heal\nstanding allies by 24 HP.',
       'A double stands guard.\nWard allies for 24 HP.',
       'Fire now. Save two shots\nfor the next strikes.',
       'Foe gauges lose 25%.\nAlly gauges gain 16%.',
       'Refit one ally. Heal the\nothers by 32 HP.',
       'Echo the copied blow\nat half power.'
     ][a.hero]];
     if(a.link)return [a.title,['A guided strike.','Deliver a star.\\nExpose the foe for 2 hits.','Volley the letter.\\nHeal standing allies.','A double stands guard.','Deliver the crab.\\nTwo shots ready.','Drain 45% from all\\nfoe gauges.','Gather the pieces.\\nHeal each ally by 36 HP.','Catch the echo.\\nRepeat the last blow.'][a.hero]];
     if(a.returned)return [a.title,a.returnType==='relay'?'Redirect the blow.\nCounter strikes back.':e.name+' takes the hit.'];
     if(a.actor===-2&&s.id==='archive')return [a.title,s.boss.phase===2?'Hit exposed conduits to\nslow the engine.':'Block Stay to ward\nthe whole party.'];
     if(a.actor===-2&&guardians[s.id])return [a.title,'Strikes come faster and\nhit harder.'];
     if(a.actor===-2&&s.id==='postmaster')return [a.title,'The Postmaster hits harder\nand acts faster.'];
     if(a.actor===-2)return [a.title,(s.id==='warden'||s.id==='chorus'||s.id==='governor'?'The Warden':'The Keeper')+' hits harder and\nacts faster.'];
     if(a.actor===-1){
       const t=a.intent;
       if(s.boss.part?.left===0&&t.key==='appeal')return ['Backlash','The scales strike back.'];
       if(s.boss.part?.left===0&&t.key==='sap')return ['Reverse Sap','The roots heal the target.'];
       if(a.saved>=0)return [a.title,'The double takes the hit.'];
       if(t.phase===3)return [a.title,t.area?'“The all clear never came.”':'“Stay. I can still\nkeep you safe.”'];
       if(t.phase===2)return [a.title,t.area?'Surge hits everyone. Two\nconduits open.':t.key==='recall'?'Block to expose three\nconduits.':'Guard against the drain.'];
       if(t.key==='shovel')return [a.title,a.hit&&e.jammedBy!=null?'The hatch is jammed!':'Block Shovel to jam\nthe hatch.'];
       if(t.key==='backdraft')return [a.title,t.backfire?'The Stoker takes the blast.':'Flames reach the party.'];
       if(guardians[s.id]&&t.area)return [a.title,({
         sawdust:'Wood chips fly into\nthe party.',whiteout:'The spray hits everyone.',
         mailbag:'The bags fall on everyone.',embers:'Hot embers scatter.',
         bleed:'A burst pipe hits everyone.',overtone:'Unguarded allies lose 15%\nfrom their gauges.',
         washout:'The dock floods.',copies:'Ink strikes everyone.',
         breakers:'A wave strikes the party.',seeds:'Seeds rain down on everyone.',
         vent:'Steam hits everyone. The\nvisor opens for three hits.',steam:'Cinders fall on the party.',appeal:'The scales scatter every\npetition at once.',
         keyring:'The keys swing across\nthe party.',roll:'Chimes hit everyone. The\nclock opens for two hits.'})[t.key]];
       if(t.key==='letters')return [a.title,'A volley of letters hits\nthe party.'];
       if(t.key==='edict')return [a.title,'The crown strikes everyone.'];
       if(t.key==='audit')return [a.title,'A ticket for each traveler.'];
       if(t.key==='spume')return [a.title,'A wave breaks over the party.'];
       if(t.key==='refrain')return [a.title,'Hits every hero and slows\nunguarded time gauges.'];
       if(t.key==='night')return [a.title,'The lamps flare all at once.\nLight sweeps the party.'];
       return [a.title,t.area?(a.returnType?'Counter blocks one hit.':t.key==='refract'?'Light cuts across the party.':'The bell strikes everyone.'):a.returnType?'The blow is turned aside.':
         t.support?s.enemies[t.ally].name+'’s gauge\njumps ahead by 38%.':e.name+' strikes.'];
     }
     const text={counter:'Turn the next hit back.',attack:'Strike '+e.name+'.',
       map:'Expose '+e.name+'.\nNext '+a.marks+' hits deal 1.5×.',guard:'Braced for the next hit.',
       build:'Crab fires after each of\n2 Attacks or Surveys.',
       salvage:'Strike '+e.name+' and\nmend a companion.',
       mimic:a.copy?.area?'Echo the blow to every foe.':'Echo the blow to one foe.',
       tune:'A chord hits every foe.\nDrain 25% from each gauge.',
       split:'A double will take one hit\nand strike back.',
       redirect:counter(s)?'Route the blow to Counter.':'Return the next single hit.',
       tonic:'Restoring HP.'};
     return [a.title,text[a.key]];
   }
   if(s.intent.backfire)return ['Hatch jammed','Backdraft will hit the Stoker.'];
   if(s.intent.area)return [s.intent.name+' incoming',s.shield>=0?'Split absorbs one hit.\nGuard with the others.':'Guard to reduce damage to\na quarter.'];
   if(s.id==='parasol'&&!s.redirect&&!s.split)return ['Curtain Call','Guard to keep spores off\nyour time gauge.'];
   if(s.redirect)return ['Redirect set',counter(s)?'Relay counter ready.':'Return the next blow.'];
   if(s.split)return ['Split set','A double stands ready.'];
   if(s.intent.support)return [s.intent.name,s.enemies[s.intent.foe].name+' speeds up\n'+s.enemies[s.intent.ally].name+'’s next move.'];
   if(counter(s))return ['Counter set',s.team.some(p=>p.hero===2&&p.hp)?'Redirect can turn a hit\ninto a relay counter.':'Ready to strike back.'];
   return ['Time flows',s.enemies[s.intent.foe].name+' is preparing\n'+s.intent.name+'.'];
 }
 function companionImage(pet,x,y,w){
   const face=im[pet.art+'Face'],atlas=im[pet.art];
   c.save();
   if(face){
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     c.drawImage(face,x,y,w,w)
   }else if(atlas)c.drawImage(atlas,0,96,96,96,x,y,w,w);
   c.restore()
 }
 function summonPicker({s,summon}){
   const {index,foe,blocked}=summon,pet=s.pets[index];
   const spacing=Math.min(70,418/s.pets.length),start=235-spacing*(s.pets.length-1)/2;
   for(const [i,p] of s.pets.entries()){
     const x=start+spacing*i,on=i===index;c.save();c.translate(x,430);c.scale(spacing/70,spacing/70);c.translate(-x,-430);
     if(on)select(x-33,395,66,68);
     else plate(x-32,396,64,66,.75);
     companionImage(p,x-31,398,62);
     if(p.evolved)star(x+24,403,5,gold);c.restore()
   }
   const name=pet.name+'   ·   '+pet.label;
   words(name,33,469,gold);
   const rank=pet.evolved?'Evolved':'Bond '+pet.rank+' / 3';
   words(rank,437,469,aqua,1,'right');
   const detail=blocked||(pet.trick==='pounce'&&s.enemies.length>1?
     pet.amount+' damage to '+s.enemies[foe].name+(pet.evolved?' and expose.':'.'):pet.effect);
   centered(detail,235,494,blocked?red:cream,Math.min(1,405/width(detail)))
 }
 function summonCard({s}){
   const {pet}=s;
   companionImage(pet,21,378,124);
   centered(pet.name,83,501,gold,Math.min(1,120/width(pet.name)));
   centered(pet.label,295,408,pet.evolved?aqua:gold,1.15,2);
   box(154,437,280,1,'#ad8b57a9');
   let row='',y=451;
   for(const word of pet.effect.split(' ')){
     if(row&&width(row+' '+word)>264){words(row,157,y,cream);row='';y+=21}
     row+=(row?' ':'')+word
   }
   words(row,157,y,cream)
 }
 function menu(f){
   const {s,target,selected,commands}=f,p=nextHero(s);
   frame(12,384,446,144);
   if(f.summon)return summonPicker(f);
   if(s.action?.key==='summon')return summonCard(f);
   const a=s.action;
   const focus=target??(a?.key==='tonic'?a.target:a?.actor===-1?a.intent.target:-1);
   const portrait=s.team[focus]||p;
   const mood=portrait.hp<=portrait.max*.26?1:a?.actor===portrait.i&&a?.key==='attack'?3:0;
   c.drawImage(im[portrait.id+mood],19,391);
   if(f.foe!==null||target!==null){
     const ally=target!==null,q=ally?s.team[target]:s.enemies[f.foe];
     centered(ally?'Choose a companion':'Choose a foe',296,399,gold);
     const detail=ally?q.hp===q.max?'Already at full HP.':!q.hp?'Revive with '+Math.min(s.tonicHP,q.max)+' HP.':'Restore '+Math.min(s.tonicHP,q.max-q.hp)+' HP.':
       selected===1?commands[1].info.split('\n')[0]:'Deal '+Math.round((p.strength+(commands[selected]?.link?.bonus||0))*(q.mark?1.5:1))+' damage.';
     rows((ally?'':q.name+'   ')+q.hp+' / '+q.max+' HP\n'+detail,161,430,cream);
     box(155,476,282,1,'#aa845780');
     TideUI.keys(c,[['A D','Select'],['E','Use'],['X','Back']],487,296,278,aqua,13);
   }else if(s.actor>=0){
     for(let i=0;i<4;i++){
       const cmd=commands[i],x=149+(i%2)*146,y=395+Math.floor(i/2)*34;
       if(i===selected)select(x,y,144,31);
       c.save();if(cmd.disabled)c.globalAlpha=.56;
       icon(cmd.key,x+10,y+5);words(cmd.name,x+36,y+8,cmd.signature?.tint||(i===selected?gold:cream));c.restore();

     }
     box(153,465,283,1,'#aa845780');
     const cmd=commands[selected];
     rows(cmd.info,157,474,cmd.disabled?'#c0b2b6':'#e1e4f6');
   }else{
     const [title,info]=visibleText(f);
     centered(title,294,407,s.action?.signature?.tint||gold,Math.min(1.1,268/width(title)));
     box(156,437,273,1,'#ad8b57a9');
     rows(info,158,452,cream);
     if(!s.action)bar(159,505,263,6,p.time,'time');
   }
 }
 function advice(f){
   const {s,commands,selected,foe}=f;
   const {team,actor,intent,threat,redirect}=s,p=team[actor];
   if(!p||f.target!==null)return '';
   const targets=s.enemies.filter(e=>e.hp);
   const command=n=>(selected===n?'E':n+1)+'   '+commands[n].name;
   if(foe!==null){
     if(s.id==='mine'&&s.enemies[1].hp&&s.enemies[1].intent.support){
       if(foe===1)return 'Stop Shift Change';
       if(selected!==1||!s.enemies[1].mark)return 'A D   Target Tinwhistle'
     }
     return s.enemies[foe].name
   }
   if(targets.length===1&&commands[0].damage>=targets[0].hp)return command(0)+' to finish';
   if(BellBattle.rules.patrols[s.id]&&!s.commands)return 'Defeat one to expose its ally';
   if(s.id==='mine'&&s.enemies[1].hp&&s.enemies[1].intent.support)return 'Tinwhistle speeds up Slagback';
   if(s.tonics&&team.some(q=>!q.hp))return '4   Tonic revives an ally';
   if(intent.phase===2&&s.boss.mark)return 'Hit conduits to slow the cast';
   if(intent.phase===3&&intent.target===actor&&!p.guard&&!p.counter&&!redirect)return '3   Guard to ward the party';
   if(intent.backfire)return 'Backdraft hits the Stoker';
   if(intent.key==='shovel'&&(redirect||team[intent.target]?.counter||team[intent.target]?.guard))return 'Shovel blocked on impact';
   if(intent.key==='shovel'&&intent.target===actor)return p.hero===0?'2   Counter to jam the hatch':'3   Guard to jam the hatch';
   if(s.quest&&s.quest.hero===p.hero&&!s.commands&&!p.signature)return [
     '2   Counter opens the jaw','2   Survey the squall','2   Redirect Tariff',
     '2   Split stops the bite','2   Construct the crab','2   Attune to expose',
     '3   Guard the flood','3   Guard, then copy'
   ][p.hero];
   if(p.hero===6&&team.some(q=>q.hp&&q.max-q.hp>=36))return command(1)+' to heal and strike';
   if(p.hero===7&&(s.imprint.damage>p.strength||s.imprint.area&&targets.length>1))return command(1)+'   '+s.imprint.name;
   if(p.hero===4&&!s.bolts)return command(1)+(p.signature?' for three shots':' for two shots');
   if(p.hero===5&&targets.length>1)return command(1)+' to slow both foes';
   if(p.hero===3&&!s.split&&!commands[1].disabled)return command(1)+' to shield an ally';
   if(intent.area){
     if(s.shield===actor)return 'Protected by Split';
     if(p.guard||p.counter)return 'Already protected';
     return command(2)+' for '+intent.name
   }
   if(s.id==='bridge'&&team.length===3&&!s.relays&&!redirect&&threat&&!commands[1].disabled){
     if(actor===0&&team[2].hp&&team[1].hp)return 'Relay  1/3    '+command(1);
     if(actor===1&&team[0].counter&&team[2].hp)return 'Relay  2/3    '+command(1);
     if(actor===2&&team[0].counter)return command(1)+'   ·   '+commands[1].reply+' damage'
   }
   if(team.length===1&&p.hero===2&&threat?.key==='curtain'&&!commands[1].disabled)return command(1)+' the spores';
   if(p.hero===2&&threat?.key==='stamp'&&!commands[1].disabled)return command(1)+' to break the seal';
   if(p.hero===2&&counter(s)&&!commands[1].disabled)return 'Relay   '+commands[1].reply+' damage';
   if(s.shield>=0)return 'Split will take the hit';
   if(!redirect&&threat?.target===actor&&!p.guard&&!p.counter){
     if(['coals','march','surge','punch'].includes(threat.key))return 'Guard to expose '+s.enemies[threat.foe].name;
     if(threat.key==='wick')return 'Guard to stop Wick Bite';
     if(threat.key==='kickback')return 'Guard to slow the pump';
     if(threat.key==='dredge')return 'Guard the hook';
     if(['weigh','recall','deadbolt','mallet'].includes(threat.key))return 'Guard to expose for 3 hits';
     if(threat.key==='sap')return 'Guard to stop Sap Draw';
     if(threat.key==='express')return 'Guard to slow the train';
     if(threat.key==='tug'||threat.key==='shelter')return 'Guard to keep your time';
     if(threat.key==='curtain')return 'Guard to block spores'
     if(threat.key==='borrow'||threat.key==='halt')return 'Guard to keep your time'
   }
   if(s.intent.support)return 'Stop '+s.enemies[s.intent.foe].name+' to prevent Haste';
   if(s.ready.length>1)return 'Tab   Switch hero';
   if(s.intent.warned&&!s.redirect&&s.mode==='active')return s.intent.name+' soon';
   return ''
 }
 function caption(f){
   const {s}=f,a=s.action;
   if(f.summon){
     const multiple=s.pets[f.summon.index].trick==='pounce'&&s.enemies.length>1;
     const y=staged(s)?(s.enemies.length===2?108:59):10;
     plate(331,y,298,48);
     TideUI.keys(c,multiple?[['A D','Pet'],['W S','Foe']]:[['A D','Choose companion']],y+2,480,277,gold);
     TideUI.keys(c,[['E','Summon'],['X','Back']],y+25,480,277,aqua);return
   }
   // The attack is already highlighted beside the boss and named in
   // the lower panel. Do not cover a charging enemy with a third copy.
   if(staged(s)&&a?.actor===-1&&!a.returned&&!f.note)return;
   let label=f.note||a?.title||advice(f),sub='',controls=false;
   if(!a&&s.actor>=0&&f.foe===null&&f.target===null&&!f.note){
     const link=f.commands[4]?.link;
     if(link&&!f.commands[4].disabled){
       const pair='5   '+link.name+'   ×'+link.uses;
       if(label)sub=pair;
       else label=pair
     }else if(!s.started)controls=true
   }
   if(!label&&s.actor<0&&!s.redirect&&s.intent.warned)label=s.intent.name+' soon';
   if(!label){label=sub;sub=''}
   if(!label&&!controls)return;
   const two=!!(sub||(controls&&label));
   const w=controls?298:Math.min(298,Math.max(width(label),width(sub))+26);
   c.save();
   if(staged(s))c.translate(0,s.enemies.length===2?98:49);
   plate(Math.round(480-w/2),two?10:14,w,two?48:35);
   if(controls)TideUI.keys(c,[['WASD','Select'],['E','Confirm']],two?33:21,480,278,aqua);
   if(label)centered(label,480,two?15:24,a?.actor===-1&&!a.returned?red:gold,Math.min(1,278/width(label)));
   if(sub)centered(sub,480,36,aqua);
   c.restore()
 }
 // The result sheet is its own composition. It reads the awarded receipt
 // once, so opening the book, pausing and replaying cannot change the payout.
 let edition,print;
 function victory(f){
   const {s,practice,motion}=f,road=travelers[s.id];
   const {paper,mint,ink,gold,sweep,gradient,type,headline,banner,hint,wrap}=edition??=MenuInk(c,im);
   const t=s.ending,clamp=n=>Math.max(0,Math.min(1,n));
   const rise=(start,duration)=>motion?1-(1-clamp((t-start)/duration))**3:1;
   const rule=y=>gradient(44,y,420,1,[[0,'#c79656a8'],[.72,'#e1bc777f'],[1,'#e1bc7700']],true);
   const quiet='#cec7db';
   const place=road?.place||(s.id==='bridge'?'The crossing is clear.':s.id==='mine'?'The lift is clear.':'The road is clear.');
   // The last pose can breathe without the old command or target panels.
   // The opaque page then replaces the stage, before E becomes available.
   if(motion&&t<.63){
     gradient(0,330,960,98,[[0,'#09071600'],[.63,'#090716'],[1,'#090716']]);
     const k=rise(0,.28);
     sweep(1,-157-110*(1-k),479,700,94,-.042);
     headline('Victory',45-46*(1-k),454,380,75,-.047);
     type(place,896,434,gold,1,374,2);
     return
   }
   const r=s.reward;
   const hero=s.team[s.finisher??0];
   const p=s.quest?s.team.find(h=>h.hero===s.quest.hero)||s.team[0]:hero?.hp?hero:s.team.find(h=>h.hp)||s.team[0];
   const key=[0,2].includes(p.hero)?'pause'+p.name:'poster'+p.name;
   const face=im[key]||im[p.id+'2'];
   // All eight paintings share a clock face. Keep the complete right square
   // of the two wide prints, preserving the direction of the dial and gaze.
   if(!print||print.key!==key){
     const sheet=document.createElement('canvas');sheet.width=960;sheet.height=540;
     const ctx=sheet.getContext('2d');ctx.imageSmoothingQuality='high';
     ctx.fillStyle=ink;ctx.fillRect(0,0,960,540);
     if(im.pauseVenn)ctx.drawImage(im.pauseVenn,0,0,514,938,0,0,584,540);
     if(face){
       const edge=Math.min(face.width,face.height);
       ctx.drawImage(face,face.width-edge,0,edge,edge,420,0,540,540)
     }
     const wash=MenuInk(ctx,im).gradient;
     wash(0,0,960,540,[[0,'#090618b5'],[.32,'#090618d8'],[.438,'#090618'],[.60,'#09061832'],[.7,'#09061800']],true);
     wash(0,249,960,291,[[0,'#08051700'],[.38,'#08051722'],[.72,'#080517bc'],[1,'#080517']]);
     print={key,sheet}
   }
   c.drawImage(print.sheet,0,0);
   const enter=rise(.63,.28);
   const shift=Math.round((1-enter)*-68);
   sweep(1,-107+shift,85,647,108,-.047);
   headline('Victory',42+shift,68,374,81,-.053);
   type(practice?'PRACTICE    /    '+place:place,46,119,paper,0,425,practice?1:2);
   const xp=r?.xp??0,coins=r?.coins??0;
   const amount=(x,label,n,color)=>{
     type(label,x,168,quiet,0,85,2);
     banner(n?'+'+n:'0',x+192,187,42,color,108,1)
   };
   amount(46,'XP',xp,mint);amount(260,'Coins',coins,gold);
   rule(205);
   const G=window.TrailGrowth;
   function award(label,value,art,y){
     if(art){BellIcon.socket(c,45,y+5,2);icon(art,45,y+5,2)}
     const x=art?102:46;
     type(label,x,y,quiet,0,340,2);
     banner(value,x,y+49,30,paper,358)
   }
   if(r?.quest){
     const sig=BellBattle.rules.signatures[p.hero];
     award('Weapon equipped',r.name,G?.weapons[p.hero]?.icon,234);
     rule(308);
     award('Signature learned',r.ability||sig.name,BellBattle.rules.party[p.hero][5],333);
     wrap(sig.detail,399).forEach((line,i)=>type(line,46,404+22*i,mint,0,400))
   }else if(r&&G&&Number.isFinite(r.total)&&Number.isFinite(r.old)){
     const first=G.level(r.old),lv=G.level(r.total),next=G.thresholds[lv],base=G.thresholds[lv-1];
     const prev=G.levelGains(first),now=G.levelGains(lv);
     const training=G.points({xp:r.total,earlyPoints:r.earlyPoints})-G.points({xp:r.old,earlyPoints:r.earlyPoints});
     const up=r.up&&lv>first;
     banner('Party level '+lv,46,250,29,paper,237);
     if(up){
       const dx=Math.round((1-rise(.79,.22))*38);
       sweep(2,252+dx,241,251,49,-.049);
       headline('LEVEL UP',374+dx,235,151,26,-.04,true,.5)
     }
     // Fill the current level only. A promotion starts a fresh gauge
     // while the earned amount, total and next threshold stay readable.
     const from=up||!next?0:clamp((r.old-base)/(next-base));
     const target=next?clamp((r.total-base)/(next-base)):1;
     const fill=next?from+(target-from)*rise(.69,.38):1;
     box(46,271,405,8,'#403c50');
     if(fill>0){
       gradient(46,271,405*fill,8,[[0,'#1f919d'],[.8,'#65d6bc'],[1,'#fef2ad']],true);
       rhomb(Math.round(46+405*fill),275,5,paper)
     }
     type(next?r.total+' / '+next+' XP':r.total+' XP',46,293,mint,0,203);
     type(next?(next-r.total)+' XP to next level':'MAX LEVEL',451,293,quiet,1,195);
     if(up){
       const gains=['HP +'+(now.hp-prev.hp),now.power>prev.power?'Attack +'+(now.power-prev.power):'',
         training?'Training +'+training:''].filter(Boolean);
       type(gains.join('     ·     '),46,321,gold,0,405,2)
     }
     rule(353);
     const item=r.item!=null?G.items[r.item]:null;
     if(item||r.name){
       award('Item received',r.name||item[0],item&&BellIcon.itemKey(item[0],item[2]),371);
       if(item)type(item[1],46,435,mint,0,412)
     }else{
       type('Best hit',46,383,quiet,0,155,2);banner(String(s.best),46,435,38,paper);
       type('Commands',246,383,quiet,0,155,2);banner(String(s.commands),246,435,38,paper)
     }
   }else{
     for(const [i,[name,n]] of [['Best hit',s.best],['Commands',s.commands],['Relay counters',s.relays],['Tonics left',s.tonics]].entries()){
       const y=238+i*55;
       type(name,46,y,quiet,0,253,2);
       banner(String(n),448,y+17,32,i===0?gold:paper,110,1);
       if(i<3)rule(y+36)
     }
   }
   const lines=road?road.win:s.id==='bridge'?[
     'I used to race that bell.\nI liked it better when it stayed put.',
     'I can see the far bank again.\nCome on.',
     'Has anyone told the post office?\nThe bell’s changed its address.'
   ]:[
     'That whistle used to mean the end of a shift.\nI’m starting to like it.',
     'My map ends at the lift.\nI’ll draw the rest on the way down.',
     'If anyone asks, the lift was already\nmaking that noise.'
   ];
   const quote=lines[p.hero]||(p.hero===7?'There’s ink on my sleeve.':p.hero===6?'I found a button. Is it yours?':'We’ll leave it in peace.');
   const line=wrap(quote,378);
   line.forEach((text,j)=>type(text,532,464-12*(line.length-1)+24*j,paper,0,382));
   if(motion&&t<.89)box(0,0,960,540,'rgba(6,4,19,'+(.72*(1-enter))+')');
   if(t>=1.08){
     const x=hint(46,492,'E',practice?'Next battle':'Continue',gold);
     if(practice)hint(x,492,'R','Fight again')
   }
 }
 function results(f){
   const {s}=f,bridge=s.id==='bridge',road=travelers[s.id];
   if(s.result==='win'){victory(f);return}
   if(s.ending<1.08){status(f);return}
   box(0,0,960,540,'#0c091452');
   c.save();c.translate(465,-45);
   frame(37,104,414,223);
   centered('Party fallen',244,132,red,1.67,2);
   centered(road?s.boss.name+' bars the way.':bridge?'The Keeper holds the bridge.':'The lift is still guarded.',244,175,cream);
   box(73,204,342,1,'#ad8b57b8');
   for(const [i,[label,value]] of [['Commands',s.commands],['Best hit',s.best],['Relay counters',s.relays],['Tonics left',s.tonics]].entries()){
     words(label,78,218+i*23,muted);words(String(value),402,218+i*23,i===1?gold:cream,1,'right');
   }
   c.restore();frame(12,384,936,144);
   const p=s.quest?s.team.find(q=>q.hero===s.quest.hero)||s.team[0]:s.team.length<3?s.team[0]:{id:'sable'};
   c.drawImage(im[p.id+'1'],23,375);
   words('Try again',158,405,gold,2);
   const retry=s.mode==='active'?'Press T for Wait. Take your time choosing\na move. B lets you study each attack.':
     bridge&&s.relays?'Guard when the bell swings. A tonic can\nbring a fallen companion back.':
     bridge?'Try Counter, Survey, then Redirect.\nGuard when the Keeper prepares Last Toll.':
     road?road.loss:'Target Tinwhistle first. Try Attack, Survey,\nthen Attack before it calls.';
   rows(retry,158,442,cream);
   box(650,406,1,99,'#bc915284');
   TideUI.hint(c,680,405,'E','Retry',gold);
   TideUI.hint(c,680,440,'Q',f.practice?'Next battle':road?'Leave the fight':'Return to field',cream);
   TideUI.hint(c,680,475,'T','Switch to '+(s.mode==='wait'?'Active':'Wait'),muted);
 }
 function draw(f){
   if(f.s.result)results(f);
   else {top(f);status(f);menu(f);caption(f)}
 }
 return {draw};
};
