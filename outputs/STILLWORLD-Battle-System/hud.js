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
 const foeColor=e=>e.id==='whistle'?aqua:gold;
 function top(f){
   const {s,time}=f,action=s.action,duo=s.id==='mine';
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
     if(duo){rhomb(34,y+16,7,ink);rhomb(34,y+16,5,col)}
     else icon('bell',24,y+5);
     words(e.name,52,y+8,hl?gold:cream,1);
     if(e.mark&&duo){icon('mark',155,y+6);words('×'+e.mark,180,y+8,aqua)}
     words(e.hp+' / '+e.max,306,y+8,e.phase===2?red:gold,1,'right');
     bar(26,y+29,282,10,e.hp/e.max,'blood',4);
     const hero=s.team[t.target],defense=attack?action.defense:hero;
     const redirected=(attack?defense.redirect:s.redirect)&&s.threat?.foe===e.i&&!t.area&&!t.support;
     const blocked=!!hero&&defense.counter;
     const dest=t.support?'Slagback':t.area?'Party':redirected?((attack?defense.relay:s.team[0].counter)?'Relay':'Return'):blocked?'Counter':hero.name;
     const label=t.name;
     plate(637,y,309,45);
     if(duo)rhomb(655,y+16,5,col);else icon(redirected?'redirect':'time',646,y+6);
     words(label,672,y+8,hot?red:cream);
     const amount=t.support||redirected||blocked?'':t.area?' up to '+t.damage:'  -'+(defense?.guard?Math.ceil(t.damage/4):t.damage);
     words('> '+dest+amount,932,y+8,redirected||blocked?aqua:hot?red:gold,1,'right');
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
   const key=f.mute?'Muted':'H   Guide';
   const w=width(mode+'    ·    '+key)+29;
   plate(946-w,duo?108:59,w,28,.89);
   centered(mode+'    ·    '+key,946-w/2,duo?114:65,cream);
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
     const badge=p.counter?'counter':p.guard?'guard':i===2&&s.redirect?'redirect':null;
     if(badge&&!s.result)icon(badge,565,y+5);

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
     if(a.returned)return [a.title,a.returnType==='relay'?'Pip routes the blow to Venn.\nVenn strikes back.':e.name+' takes the hit.'];
     if(a.actor===-2)return ['The bell quickens','The Keeper hits harder and\nacts faster.'];
     if(a.actor===-1){
       const t=a.intent;
       return [a.title,t.area?(a.returnType?'Venn blocks his own hit.':'The bell strikes everyone.'):a.returnType?'The blow is turned aside.':
         t.support?'Slagback’s gauge jumps\nahead by 38%.':e.name+' targets '+s.team[t.target].name+'.'];
     }
     const text={counter:'Venn will turn a hit back.',attack:'Strike '+e.name+'.',
       map:'Expose '+e.name+'.\nNext 3 hits deal 1.5×.',guard:'Braced for the next hit.',
       redirect:s.team[0].counter?'The blow is bound for Venn.':'Return the next single hit.',
       tonic:'Restoring '+s.team[a.target].name+'’s HP.'};
     return [a.title,text[a.key]];
   }
   if(s.intent.area)return ['Last Toll incoming','Guard to reduce damage to\na quarter.'];
   if(s.redirect)return ['Redirect set',s.team[0].counter?'Venn is ready to counter.':'Pip will return the blow.'];
   if(s.intent.support)return ['Shift Change','Tinwhistle is speeding up\nSlagback’s next charge.'];
   if(s.team[0].counter)return ['Counter set','Pip can send the next\nsingle hit to Venn.'];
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
       selected===1?'Deal 23 and expose.':'Deal '+Math.round(p.strength*(q.mark?1.5:1))+' damage.';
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
 function caption(f){
   const {s}=f,a=s.action;
   let label=f.note||a?.title;
   if(!label&&f.foe!==null)label=s.enemies[f.foe].name;
   if(!label&&s.intent.area)label='Guard for Last Toll';
   if(!label&&s.intent.warned&&!s.redirect)label=s.intent.name+' soon';
   if(!label&&s.actor>=0){
     if(s.ready.length>1)label='Tab   Switch hero';
     else if(!s.started)label='WASD   Select    E   Confirm';
     else if(s.team[0].counter&&s.actor===2&&!s.redirect)label='Relay available';
     else if(s.id==='mine'&&s.intent.support)label='Silence Tinwhistle';
   }
   if(!label)return;
   const w=width(label)+34;
   plate(Math.round(480-w/2),14,w,35);
   centered(label,480,24,a?.actor===-1&&!a.returned?red:gold);
 }
 function guide(f){
   const {s}=f,field=f.field,id=f.id;
   box(0,0,960,540,'#080719ad');frame(131,46,698,448);
   const heading=field?(id==='bridge'?'Bell Bridge':'The Copper Lift'):'Battle paused';
   centered(heading,480,73,gold,1.45,2);
   rule(333,84,120,false);rule(627,84,120,true);
   const notes=field?[
     ['mark','Walk with WASD. Hold Shift to run.'],
     ['bell','When a creature notices you, back away or make contact.'],
     ['attack',id==='bridge'?'The Keeper watches the river. Cross by the left railing.':'The pair guards the east side. Pass to the west of the rock.'],
     ['time','T   Timing     '+(f.mode==='wait'?'Wait':'Active')+'        M   Sound     '+(f.mute?'Off':'On')],
     ['guard','Each encounter starts with a fresh party and four tonics.']
   ]:[
     ['time',s.mode==='wait'?'Wait freezes gauges whenever a hero is ready.':'Active keeps gauges moving while you choose.'],
     ['counter','Venn blocks his next hit and counters for 116.'],
     ['map','Sable exposes a foe. The next 3 hits on it deal 1.5× damage.'],
     ['redirect','Pip returns a hit. If Venn is ready to counter, they team up.'],
     [id==='bridge'?'bell':'guard',id==='bridge'?'Guard for Last Toll. A tonic can revive a fallen companion.':'Guard Hot Coals to expose Slagback. Stop the bat first.']
   ];
   notes.forEach(([k,label],i)=>{icon(k,164,118+i*33);words(label,200,121+i*33,cream)});
   box(169,289,621,1,'#bc915284');
   const rows=field?[
     ['E   Start battle here','Q   Change area'],['R   Reset this area','F   Fullscreen'],['H   Resume','Esc   Back']
   ]:[
     ['WASD   Select    E   Confirm','Tab   Switch ready hero'],
     ['1 – 4   Choose command','X   Back      T   Timing'],
     ['R   Retry     M   Sound','Q   Return to field']
   ];
   rows.forEach(([l,r],i)=>{words(l,172,309+31*i,gold);words(r,523,309+31*i,cream)});
   box(169,410,621,1,'#bc915284');
   centered('Esc   Resume',480,440,aqua,1.12,2);
 }
 function results(f){
   const {s}=f,win=s.result==='win',bridge=s.id==='bridge';
   if(s.ending<1.08){status(f);return}
   if(!win)box(0,0,960,540,'#0c091452');
   c.save();if(!win)c.translate(465,-45);
   frame(37,104,414,223);
   centered(win?'Victory':'Party fallen',244,132,win?gold:red,1.67,2);
   centered(win?(bridge?'The crossing is clear.':'The lift is clear.'):(bridge?'The Keeper holds the bridge.':'The lift is still guarded.'),244,175,cream);
   box(73,204,342,1,'#ad8b57b8');
   for(const [i,[label,value]] of [['Commands',s.commands],['Best hit',s.best],['Relay counters',s.relays],['Tonics left',s.tonics]].entries()){
     words(label,78,218+i*23,muted);words(String(value),402,218+i*23,i===1?gold:cream,1,'right');
   }
   c.restore();frame(12,384,936,144);
   const p=win?(s.team[2].hp?s.team[2]:s.team[1].hp?s.team[1]:s.team[0]):s.team[1];
   const lines=bridge?[
     'I used to race that bell.\nI liked it better when it stayed put.',
     'I can see the far bank again.\nCome on.',
     'I’ve got a letter for the bell tower.\nDo you think the bell can sign for it?'
   ]:[
     'That whistle used to mean the end of a shift.\nI’m starting to like it.',
     'My map ends at the lift.\nI’ll draw the rest on the way down.',
     'If anyone asks, the lift was already\nmaking that noise.'
   ];
   c.drawImage(im[p.id+(win?'2':'1')],23,375);
   words(win?p.name:'Sable’s notes',158,405,gold,2);
   rows(win?lines[p.i]:bridge?'Try Counter, Survey, then Redirect.\nGuard when the Keeper prepares Last Toll.':'All three of us can hit Tinwhistle before\nit calls. Then guard Slagback’s charge.',158,442,cream);
   box(650,406,1,99,'#bc915284');
   words(win?'E   Return to field':'E   Retry',680,408,gold);
   words(win?'R   Fight again':'Q   Return to field',680,443,cream);
   words('T   '+(s.mode==='wait'?'Wait':'Active'),680,478,muted);
 }
 function draw(f){
   if(f.s.result)results(f);
   else {top(f);status(f);menu(f);caption(f)}
   if(f.paused)guide(f);
 }
 return {draw,guide};
};
