window.BellHUD=function(c,im,P){
 const {box,grad,words,centered,cut,ruby,star,rhomb,frame,cream,gold,ink,brass,rule}=P;
 const icon=(k,x,y,z=1)=>window.BellIcon(c,k,x,y,z);
 const muted='#a6b0cc',red='#ff9984',aqua='#79eedc',blue='#89c9fb';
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
    cut(x,y,w,h,5,'#130f1dda');
    cut(x+1,y+1,w-2,h-2,5,'#dba96a9e');
    cut(x+2,y+2,w-4,h-4,4,grad(y,h,['#29223bfa','#0a0c1af5']));c.restore();
 }
 function select(x,y,w,h){
   cut(x,y,w,h,4,'#d4a766');cut(x+1,y+1,w-2,h-2,3,grad(y,h,['#784333','#4b2732']));
   box(x+5,y+1,w-10,1,'#ffdf9477');rhomb(x+1,y+Math.floor(h/2),4,gold);
 }
 const travelers={
   trawl:{
     place:'The nets come loose.',resume:'Back to the quay.',
     loss:'Target Tinwhistle before it calls.\nGuard when the ray splits the light.',
     win:['Give me the end of that line.', 'A ray and a bat.\nWho was following whom?', 'Can we keep the whistle?', 'Those nets need mending.', 'Mind the hook, Pip.', 'Two flats and a very sharp note.', 'One lost button.\nWho wants to claim it?']
   },
   winch:{
     place:'The tide runs free.',resume:'Return to the winch.',
     loss:'Guard Tidal Charge to expose its flank.\nNoll can repair an ally with Refit.',
     win:['Is everybody dry?', 'Look where the water stopped.', 'I think my stamps have come unstuck.', 'I needed a good soaking.', 'Sand in both joints. Wonderful.', 'I could feel the sea change key.', 'Six buckles and a spoon.\nA very good afternoon.']
   },
   watch:{
     place:'The watch has passed.',resume:'Return to Orison.',
     loss:'Stop Latchwing first. Guard Procession\nto expose Pallbear for two hits.',
     win:['Keep close. I can hear footsteps.', 'Those little roofs match the old city.', 'Has anyone checked the mail slot?', 'A fine little shrine.\nI wonder who tends it.', 'A key must fit something here.', 'It can carry a tune, too.', 'I call the brass bits.', 'Hush holds out a little brass key.']
   },
   clerk:{
     place:'The way is clear.',resume:'Return to Orison.',
     loss:'Guard Ticket Punch to expose the Clerk.\nHush can copy the blow with Mimic.',
     win:['Do we still need a ticket?', 'I’ve seen that coat on a station map.', 'One ticket for eight, please.', 'Those flowers are still fresh.', 'The punch has a sticking spring.', 'I believe we passed inspection.', 'A whole pocket full of punched stars.', 'Hush straightens the Clerk’s cap.']
   },
   escort:{
     place:'The keys stop turning.',resume:'Return to the Spindle.',
     loss:'Stop Latchwing first. Refit can patch\nup a friend while you fight the Clerk.',
     win:['It knew we were coming.', 'The same flowers, this far out at sea.', 'Eight passengers. All accounted for.', 'I’ll take one cutting. For the grove.', 'A lock in a lock in a lock.', 'That whistle came from below.', 'Does anybody need a spare cuff?', 'Hush pockets a punched ticket.']
   },
   governor:{
     place:'The crown falls still.',resume:'Return to the regulator.',
     loss:'Guard Stop Work to keep your time.\nThe Warden speeds up at half health.',
     win:['All right. Let’s get them home.', 'That’s the last mark on my chart.', 'I have a lot of letters to deliver.', 'I can hear the lamps again.', 'Careful. There’s still tension on it.', 'Something is still keeping time.', 'The teeth on these wheels are warm.', 'Hush offers Venn a steady hand.']
   },
   latch:{
     place:'The keys fall silent.',resume:'Continue the search.',
     loss:'Guard when it folds its wings. Pip can\nsend Needle Dive back to the bird.',
     win:['One of those keys came loose.\nSee it by the stone?', 'There must be a hundred locks\nin the bay. Which one fits?', 'No address. I’ll have to take this\nto lost property.', 'It’ll grow another key in spring.', 'Give me a minute with that.\nI think I can cut a spare.', 'Did you catch the last note?']
   },
   tidebell:{
     place:'The water settles.',resume:'Return to the water.',
     loss:'Stop Latchwing first. Guard Refraction.\nPip can return Red Glare.',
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
     tip:'Redirect Red Glare',loss:'Guard against Refraction.\nPip can return Red Glare.',
     win:['That’s the first fish I’ve ever seen\nleave a shadow on a cloud.','See how the glass bends the light?\nKeep an eye on the red spot.','I’m putting “fish” on the report.\nThey can send it back if they like.','I once found a scale from one of those.\nIt made a lovely little window.']
   }
 };
 const foeColor=e=>e.i===1||e.id==='lacewing'?aqua:gold;
 const counter=s=>s.team.some(p=>p.counter);
 function top(f){
   const {s,time}=f,action=s.action,duo=s.enemies.length===2;
   const b=s.boss;
   box(0,0,960,88,grad(0,88,['#090616ad','#0b0a1900']));
   for(const e of s.enemies){
     const y=10+e.i*48,hl=f.foe===e.i;
     const attack=action?.actor===-1&&action.foe===e.i;
     const hot=e.intent.warned||attack;
     const col=foeColor(e);
     const t=e.intent;
     if(!e.hp && !attack)continue;
     plate(14,y,306,45);if(hl)select(16,y+2,302,41);
     if(duo||travelers[s.id]){rhomb(34,y+16,7,ink);rhomb(34,y+16,5,col)}
     else icon('bell',24,y+5);
     words(e.name,52,y+8,hl?gold:cream,1);
     if(e.mark&&duo){icon('mark',168,y+6);words('×'+e.mark,191,y+8,aqua)}
     words(e.hp+' / '+e.max,306,y+8,e.phase===2?red:gold,1,'right');
     bar(26,y+29,282,10,e.hp/e.max,'blood',4);
     const hero=s.team[t.target],defense=attack?action.defense:hero;
     const redirected=(attack?defense.redirect:s.redirect)&&s.threat?.foe===e.i&&!t.area&&!t.support;
     const blocked=!!hero&&defense.counter;
     const covered=!t.area&&!t.support&&!redirected&&!blocked&&(attack?defense.split===t.target:s.shield===t.target&&s.threat?.foe===e.i);
     const dest=t.support?s.enemies[t.ally].name:t.area?'Party':redirected?((attack?defense.relay:counter(s))?'Relay':'Return'):blocked?'Counter':covered?'Split':hero.name;
     const label=t.name;
     plate(637,y,309,45);
     if(duo)rhomb(655,y+16,5,col);else icon(redirected?'redirect':'time',646,y+6);
     words(label,672,y+8,hot?red:cream);
     const amount=t.support||redirected||blocked||covered?'':t.area?' up to '+t.damage:'  -'+(defense?.guard?Math.ceil(t.damage/4):t.damage);
     words('> '+dest+amount,932,y+8,redirected||blocked||covered?aqua:hot?red:gold,1,'right');
     bar(650,y+29,282,10,attack?1:e.time,'cast',3);
     if(hot&&f.motion)box(652,y+31,277,6,'rgba(255,226,150,'+(0.13+.11*Math.sin(time*10))+')');
   }
   if(!duo){
     if(b.mark){
       plate(14,59,143,30);icon('mark',21,64);words('Exposed ×'+b.mark,45,66,aqua);
     }
     if(b.phase===2){
       const px=b.mark?163:14;plate(px,59,97,30);centered('Phase II',px+49,66,red);
     }
   }
   // The center of the sky stays clear. Key legends are text, not buttons.
   const mode=s.mode==='wait'?'Wait':'Active';
   const key=f.mute?'Muted':'H   Pause';
   const legend=mode+'   ·   B   Study   ·   '+key;
   const w=width(legend)+25;
   plate(946-w,duo?108:59,w,28,.89);
   centered(legend,946-w/2,duo?114:65,cream);
 }
 function status(f){
   const {s,target}=f;
   frame(466,384,482,144);
   words('Party',497,396,gold,2);
   centered('HP',692,396,gold,1,2);
   centered('Time',862,396,gold,1,2);
   box(485,416,443,1,'#94745777');
   s.team.forEach((p,i)=>{
     const y=420+32*i,on=target===null?s.actor===i:target===i;
     const critical=p.hp<=p.max*.3;
     const color=p.hp?(on?gold:cream):'#9894aa';
     if(on){
       cut(482,y,450,30,4,target===null?'#8356386e':'#3a785c90');
       ruby(490,y+14,6,target===null?'#e65930':'#54e88f');
     }else if(p.hp&&p.time===1)star(490,y+14,5,gold);
     words(p.name,505,y+7,color);
     const badge=p.counter?'counter':p.guard?'guard':s.orrik===p.i&&s.bolts?'build':p.hero===2&&s.redirect?'redirect':p.hero===3&&s.split?'split':null;
     if(badge&&!s.result&&p.hp){
       icon(badge,579,y+5);
       if(badge==='build')words(String(s.bolts),602,y+7,aqua);
     }

     if(!p.hp)words('Down',586,y+6,red);
     const hp=p.hp+' / '+p.max;
     words(hp,753,y+2,critical?red:cream,1,'right');
     bar(620,y+19,135,8,p.hp/p.max,critical?'low':'hp');
     if(!p.hp){bar(800,y+10,120,10,0,'time');return}
     if(p.time===1){
       bar(800,y+18,120,8,1,'ready');
       centered('Ready',860,y+1,gold);
     }else bar(800,y+10,120,11,p.time,'time',4);
   });
 }
 function nextHero(s){
  if(s.actor>=0)return s.team[s.actor];
  if(s.action?.actor>=0)return s.team[s.action.actor];
  const score=p=>p.hp?(1-p.time)*p.speed:1e6;
  return s.team.reduce((a,b)=>score(a)<score(b)?a:b);
 }
 function rows(str,x,y,col){
    const lines=str.split('\n');
    lines.forEach((line,i)=>words(line,x,y+i*21,col));
 }
 function visibleText(f){
   const {s}=f,a=s.action;
   if(a){
     const e=s.enemies[a.foe];
     if(a.link)return [a.title,['Sable guides Venn’s strike.','Pip delivers a star.\nExpose the foe for 2 hits.','Venn volleys the letter.\nHeal standing allies.','Sable guides Morrow.\nA double stands guard.','Pip delivers Orrik’s crab.\nTwo shots ready.','Orrik keeps time. Drain\n45% from all foe gauges.','Orrik gathers the pieces.\nHeal each ally by 36 HP.','Vesper catches the echo.\nRepeat the last blow.'][a.hero]];
     if(a.returned)return [a.title,a.returnType==='relay'?'Pip routes the blow to Venn.\nVenn strikes back.':e.name+' takes the hit.'];
     if(a.actor===-2)return [a.title,(s.id==='warden'||s.id==='chorus'||s.id==='governor'?'The Warden':'The Keeper')+' hits harder and\nacts faster.'];
     if(a.actor===-1){
       const t=a.intent;
       if(a.saved>=0)return [a.title,'The double protects '+s.team[a.saved].name+'.'];
       if(t.key==='edict')return [a.title,'The crown strikes everyone.'];
       if(t.key==='audit')return [a.title,'A ticket for each traveler.'];
       if(t.key==='spume')return [a.title,'A wave breaks over the party.'];
       if(t.key==='refrain')return [a.title,'Hits every hero and slows\nunguarded time gauges.'];
       if(t.key==='night')return [a.title,'The lamps flare all at once.\nLight sweeps the party.'];
       return [a.title,t.area?(a.returnType?'Venn blocks his own hit.':t.key==='refract'?'Light cuts across the party.':'The bell strikes everyone.'):a.returnType?'The blow is turned aside.':
         t.support?s.enemies[t.ally].name+'’s gauge\njumps ahead by 38%.':e.name+' targets '+s.team[t.target].name+'.'];
     }
     const text={counter:'Venn will turn a hit back.',attack:'Strike '+e.name+'.',
       map:'Expose '+e.name+'.\nNext '+a.marks+' hits deal 1.5×.',guard:'Braced for the next hit.',
       build:'Crab fires after each of\n2 Attacks or Surveys.',
       salvage:'Strike '+e.name+' and\nmend a companion.',
       mimic:a.copy?.area?'Echo the blow to every foe.':'Echo the blow to one foe.',
       tune:'A chord hits every foe.\nDrain 25% from each gauge.',
       split:'A double will take one hit\nand strike back.',
       redirect:counter(s)?'The blow is bound for Venn.':'Return the next single hit.',
       tonic:'Restoring '+s.team[a.target].name+'’s HP.'};
     return [a.title,text[a.key]];
   }
   if(s.intent.area)return [s.intent.name+' incoming',s.shield>=0?'Split protects '+s.team[s.shield].name+'.\nGuard with the others.':'Guard to reduce damage to\na quarter.'];
   if(s.id==='parasol'&&!s.redirect&&!s.split)return ['Curtain Call','Guard to keep spores off\nyour time gauge.'];
   if(s.redirect)return ['Redirect set',counter(s)?'Venn is ready to counter.':'Pip will return the blow.'];
   if(s.split)return ['Split set','Morrow’s double is waiting.'];
   if(s.intent.support)return [s.intent.name,s.enemies[s.intent.foe].name+' speeds up\n'+s.enemies[s.intent.ally].name+'’s next move.'];
   if(counter(s))return ['Counter set',s.team.some(p=>p.hero===2&&p.hp)?'Pip can send the next\nsingle hit to Venn.':'Venn is ready to counter.'];
   return ['Time flows',s.enemies[s.intent.foe].name+' is preparing\n'+s.intent.name+'.'];
 }
 function menu(f){
   const {s,target,selected,commands}=f,p=nextHero(s);
   frame(12,384,446,144);
   const mood=p.hp<=p.max*.26?1:s.action?.actor===p.i&&s.action?.key==='attack'?3:0;
   c.save();c.beginPath();c.rect(18,351,127,145);c.clip();
   c.drawImage(im[p.id+mood],17,369);c.restore();
   box(19,496,122,1,brass);centered(p.name,80,501,gold,1,2);
   if(f.foe!==null||target!==null){
     const ally=target!==null,q=ally?s.team[target]:s.enemies[f.foe];
     centered(ally?'Choose a companion':'Choose a foe',296,399,gold);
     const detail=ally?q.hp===q.max?'Already at full HP.':!q.hp?'Revive with 105 HP.':'Restore '+Math.min(105,q.max-q.hp)+' HP.':
       selected===1?commands[1].info.split('\n')[0]:'Deal '+Math.round((p.strength+(commands[selected]?.link?.bonus||0))*(q.mark?1.5:1))+' damage.';
     rows(q.name+'   '+q.hp+' / '+q.max+' HP\n'+detail,161,430,cream);
     box(155,476,282,1,'#aa845780');
     centered('A D   Select    E   Use    X   Back',296,490,aqua);
   }else if(s.actor>=0){
     for(let i=0;i<4;i++){
       const cmd=commands[i],x=149+(i%2)*146,y=395+Math.floor(i/2)*34;
       if(i===selected)select(x,y,144,31);
       c.save();if(cmd.disabled)c.globalAlpha=.56;
       icon(cmd.key,x+10,y+5);words(cmd.name,x+36,y+8,i===selected?gold:cream);c.restore();

     }
     box(153,465,283,1,'#aa845780');
     const cmd=commands[selected];
     rows(cmd.info,157,474,cmd.disabled?'#c0b2b6':'#e1e4f6');
   }else{
     const [title,info]=visibleText(f);
     centered(title,294,407,gold,1.1);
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
   if(s.id==='mine'&&s.enemies[1].hp&&s.enemies[1].intent.support)return 'Tinwhistle speeds up Slagback';
   if(s.tonics&&team.some(q=>!q.hp))return '4   Tonic revives an ally';
   if(p.hero===6&&team.some(q=>q.hp&&q.max-q.hp>=36))return command(1)+' to heal and strike';
   if(p.hero===7&&(s.imprint.damage>p.strength||s.imprint.area&&targets.length>1))return command(1)+'   '+s.imprint.name;
   if(p.hero===4&&!s.bolts)return command(1)+' for two shots';
   if(p.hero===5&&targets.length>1)return command(1)+' to slow both foes';
   if(p.hero===3&&!s.split&&!commands[1].disabled)return command(1)+' to shield an ally';
   if(intent.area){
     if(s.shield===actor)return 'Split protects '+p.name;
     if(p.guard||p.counter)return p.name+' is protected';
     return command(2)+' for '+intent.name
   }
   if(s.id==='bridge'&&!s.relays&&!redirect&&threat&&!commands[1].disabled){
     if(actor===0&&team[2].hp&&team[1].hp)return 'Relay  1/3    '+command(1);
     if(actor===1&&team[0].counter&&team[2].hp)return 'Relay  2/3    '+command(1);
     if(actor===2&&team[0].counter)return command(1)+'   ·   '+commands[1].reply+' damage'
   }
   if(p.hero===2&&counter(s)&&!commands[1].disabled)return 'Relay   '+commands[1].reply+' damage';
   if(s.shield>=0)return 'Split protects '+team[s.shield].name;
   if(!redirect&&threat?.target===actor&&!p.guard&&!p.counter){
     if(['coals','march','surge','punch'].includes(threat.key))return 'Guard to expose '+s.enemies[threat.foe].name;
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
   let label=f.note||a?.title||advice(f),sub='';
   if(!a&&s.actor>=0&&f.foe===null&&f.target===null&&!f.note){
     const link=f.commands[4]?.link;
     if(link&&!f.commands[4].disabled){
       const pair='5   '+link.name+'   ×'+link.uses;
       if(label)sub=pair;
       else {label=pair;sub=s.team[s.actor].name+' + '+s.team[link.with].name}
     }else if(!s.started)sub='WASD   Select    E   Confirm'
   }
   if(!label&&s.actor<0&&!s.redirect&&s.intent.warned)label=s.intent.name+' soon';
   if(!label){label=sub;sub=''}
   if(!label)return;
   const w=Math.min(298,Math.max(width(label),width(sub))+26);
   plate(Math.round(480-w/2),sub?10:14,w,sub?48:35);
   centered(label,480,sub?17:24,a?.actor===-1&&!a.returned?red:gold,Math.min(1,278/width(label)));
   if(sub)centered(sub,480,36,aqua)
 }
 function results(f){
   const {s}=f,win=s.result==='win',bridge=s.id==='bridge',road=travelers[s.id];
   if(s.ending<1.08){status(f);return}
   if(!win)box(0,0,960,540,'#0c091452');
   c.save();if(!win)c.translate(465,-45);
   const reward=s.reward;
   if(win&&reward){
     const {xp,old,up,base,item,name}=reward;
     const progress=f.motion?Math.min(1,(s.ending-1.08)/.58):1;
     const count=old+Math.round(xp*(1-(1-progress)**3));
     const lv=TrailGrowth.level(count),cap=TrailGrowth.thresholds[lv],start=TrailGrowth.thresholds[lv-1];
     frame(31,46,433,310);
     centered('Victory',247,68,gold,1.62,2);
     rule(76,82,88,true);rule(419,82,88,false);
     centered(road?.place||(road?'The road is clear.':bridge?'The crossing is clear.':'The lift is clear.'),247,110,cream);
     box(63,141,368,1,'#ad8b57b8');
     words('Party XP    +'+xp,68,156,cream);
     words('Level '+lv,427,156,gold,1,'right');
     bar(68,182,360,11,cap?(count-start)/(cap-start):1,'hp');
     words(cap?count+' / '+cap+' XP':count+' XP    MAX',69,204,muted);
     if(up&&count>=base)words('Level up!',427,204,gold,1,'right');
     icon(TrailGrowth.items[item][2],68,236);
     words(name,98,239,aqua);words('K   Gear and skills',428,239,cream,1,'right');
     centered(up?'Each hero gains 5 HP and a skill point.':TrailGrowth.items[item][1],247,271,gold);
     box(63,301,368,1,'#ad8b57b8');
     centered('Best hit   '+s.best+(reward.coins?'        Coins   +'+reward.coins:'        Relays   '+s.relays),247,316,reward.coins?gold:muted);
   }else{
   frame(37,104,414,223);
   centered(win?'Victory':'Party fallen',244,132,win?gold:red,1.67,2);
   centered(road?(win?(road.place||'The road is clear.'):s.boss.name+' bars the way.'):win?(bridge?'The crossing is clear.':'The lift is clear.'):(bridge?'The Keeper holds the bridge.':'The lift is still guarded.'),244,175,cream);
   box(73,204,342,1,'#ad8b57b8');
   for(const [i,[label,value]] of [['Commands',s.commands],['Best hit',s.best],['Relay counters',s.relays],['Tonics left',s.tonics]].entries()){
     words(label,78,218+i*23,muted);words(String(value),402,218+i*23,i===1?gold:cream,1,'right');
   }
   }
   c.restore();frame(12,384,936,144);
   const finisher=s.team[s.finisher??2];
   const p=win?(finisher.hp?finisher:s.team.find(q=>q.hp)):{id:'sable'};
   const lines=road?road.win:bridge?[
     'I used to race that bell.\nI liked it better when it stayed put.',
     'I can see the far bank again.\nCome on.',
     'Has anyone told the post office?\nThe bell’s changed its address.'
   ]:[
     'That whistle used to mean the end of a shift.\nI’m starting to like it.',
     'My map ends at the lift.\nI’ll draw the rest on the way down.',
     'If anyone asks, the lift was already\nmaking that noise.'
   ];
   c.drawImage(im[p.id+(win?'2':'1')],23,375);
   words(win?p.name:'Sable’s notes',158,405,gold,2);
   const retry=s.mode==='active'?'Press T for Wait. Take your time choosing\na move. B lets you study each attack.':
     bridge&&s.relays?'Guard when the bell swings. A tonic can\nbring a fallen companion back.':
     bridge?'Try Counter, Survey, then Redirect.\nGuard when the Keeper prepares Last Toll.':
     road?road.loss:'Target Tinwhistle first. Try Attack, Survey,\nthen Attack before it calls.';
   rows(win?(lines[p.hero]||(p.hero===7?'Hush brushes off a sleeve.':p.hero===6?'I found a button. Is it yours?':'We’ll leave it in peace.')):retry,158,442,cream);
   box(650,406,1,99,'#bc915284');
   if(win){
     words('E   Continue',680,425,gold);
     words(road?.resume||(f.grove?'Return to the path.':road?'Back to the road.':bridge?'Cross the bridge.':'Board the lift.'),680,460,cream);
   }else{
     words('E   Retry',680,408,gold);
     words(road?'Q   Leave the fight':'Q   Return to field',680,443,cream);
     words('T   Switch to '+(s.mode==='wait'?'Active':'Wait'),680,478,muted);
   }
 }
 function draw(f){
   if(f.s.result)results(f);
   else {top(f);status(f);menu(f);caption(f)}
 }
 return {draw};
};
