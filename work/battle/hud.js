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
 function glyph(key,x,y,lit){
   c.save();c.translate(x,y);
   const color=lit?gold:cream;
   if(key==='pause'){
    box(4,3,4,14,color);box(12,3,4,14,color);
   }else if(key==='full'){
    for(let i=0;i<4;i++){
     c.save();c.translate(i%2?19:0,i>=2?19:0);c.scale(i%2?-1:1,i>=2?-1:1);
     box(2,2,6,2,color);box(2,4,2,4,color);c.restore();
    }
   }else{
    box(1,8,4,5,color);for(let j=0;j<4;j++)box(4+j,7-j,2,7+j*2,color);
    if(key==='sound'){box(11,8,2,5,color);box(15,7,2,7,color);box(14,5,2,2,color);box(14,14,2,2,color)}
    else {for(let j=0;j<6;j++){box(11+j,7+j,2,2,red);box(16-j,7+j,2,2,red)}}
   }c.restore();
 }
 let hits=[];
 function add(key,x,y,w,h,label){hits.push({key,x,y,w,h,label})}
 function top(f){
   const {s,time,hover}=f,b=s.boss,intent=s.intent;
   const attacking=s.action?.actor===-1;
   // Two compact meters, leaving the eclipse unobstructed.
   box(0,0,960,81,grad(0,81,['#09061692','#0b0a1900']));
   plate(14,12,316,54);
   icon('bell',25,20);
   words('Bell Keeper',53,22,cream,2);
   words(b.hp+' / '+b.max,315,22,b.phase===2?red:gold,1,'right');
   bar(27,45,290,11,b.hp/b.max,'blood',4);
   if(b.mark){
     plate(14,69,148,29);icon('mark',21,73);words('Exposed ×'+b.mark,45,76,aqua);
   }
   if(b.phase===2){
     const px=b.mark?168:14;plate(px,69,104,29);centered('Phase II',px+52,76,red);
   }
   const controls=[['mode',108,'Switch timing (T)'],['sound',34,'Toggle music and effects (M)'],['pause',35,'Pause and battle guide (Esc)'],['full',35,'Full screen (F)']];
   let right=946;
   for(const [key,w,label] of controls.reverse()){
     if(key==='full'&&!document.fullscreenEnabled)continue;
     right-=w;const x=right;
     plate(x,10,w,31);if(hover===key)select(x+2,12,w-4,27);
     if(key==='mode'){icon('time',x+8,15);words(s.mode==='wait'?'Wait':'Active',x+34,18,gold)}
     else glyph(key==='sound'&&(!f.audio||f.mute)?'off':key,x+7,16,hover===key);
     add(key,x,10,w,31,label);right-=5;
   }
   const hot=intent.warned||attacking;
   const target=intent.area?'Party':s.team[intent.target].name;
   const name=intent.name;
   plate(640,48,306,55);
   if(s.redirect)icon('redirect',650,56);else icon('time',650,56);
   words(name,679,59,hot?red:cream);
   const col=s.redirect?aqua:hot?red:gold;
   const dest=s.redirect?(s.team[0].counter?'Venn':'Return'):target;
   words('> '+dest,933,59,col,1,'right');
   bar(654,82,278,10,attacking?1:b.time,'cast',3);
   if(hot&&f.motion)box(657,84,271,6,'rgba(255,226,150,'+(0.13+.11*Math.sin(time*10))+')');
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
     if(badge)icon(badge,565,y+5);
     if(target!==null||s.ready.includes(i))add('party'+i,483,y,448,31,p.name+' — '+p.hp+' HP');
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
   const {s}=f;
   if(s.action){
     const a=s.action,hit=a.hit;
     if(a.returned)return [a.title,a.returnType==='relay'?'Pip and Venn send it back.':'The Keeper takes the hit.'];
     if(a.actor===-2)return ['The bell quickens','The Keeper hits harder and\nacts faster.'];
     if(a.actor===-1)return [a.title,a.returnType?'The blow is turned aside.':a.intent.area?'The bell strikes everyone.':'The Keeper targets '+s.team[a.intent.target].name+'.'];
     const text={counter:'Ready to turn a hit back.',attack:'Strike the Keeper.',map:'The next three hits deal\nextra damage.',guard:'Braced for the next hit.',redirect:s.team[0].counter?'The blow is bound for Venn.':'Return to sender.',tonic:'Restoring '+s.team[a.target].name+'’s HP.'};
     return [a.title,text[a.key]];
   }
   if(s.redirect)return ['Redirect set',s.team[0].counter?'Venn is ready to counter.':'Pip will return the blow.'];
   if(s.intent.area)return ['Last Toll incoming','Guard to reduce damage to\na quarter.'];
   if(s.boss.mark)return ['Weak point exposed',s.boss.mark+' boosted hit'+(s.boss.mark===1?'':'s')+' left.'];
   if(s.team[0].counter)return ['Counter set','Pip can redirect the next\nsingle hit to Venn.'];
   return ['Time flows','Watch the Keeper’s gauge.'];
 }
 function menu(f){
   const {s,target,selected,commands}=f,p=nextHero(s);
   frame(12,384,446,144);
   const mood=p.hp<=p.max*.26?1:s.action?.actor===p.i&&s.action?.key==='attack'?3:0;
   c.save();c.beginPath();c.rect(18,351,127,145);c.clip();
   c.drawImage(im[p.id+mood],17,369);c.restore();
   box(19,496,122,1,brass);centered(p.name,80,501,gold,1,2);
   if(target!==null){
     centered('Choose a companion',296,400,gold);
     const q=s.team[target];
     rows(q.name+'   '+q.hp+' / '+q.max+' HP\n'+(q.hp===q.max?'Already at full HP.':!q.hp?'Revive with 105 HP.':'Restore '+Math.min(105,q.max-q.hp)+' HP.'),164,430,cream);
     for(let i=0;i<2;i++){
       const x=159+i*142;plate(x,479,130,32);
       if(i===0&&q.hp<q.max)select(x+1,480,128,30);
       centered(i?'Back':'Use tonic',x+65,487,cream);
       add(i?'cancel':'confirm',x,479,130,32,i?'Cancel':'Use tonic on '+q.name);
     }
   }else if(s.actor>=0){
     for(let i=0;i<4;i++){
       const cmd=commands[i],x=149+(i%2)*146,y=395+Math.floor(i/2)*34;
       if(i===selected)select(x,y,144,31);
       c.save();if(cmd.disabled)c.globalAlpha=.56;
       icon(cmd.key,x+10,y+5);words(cmd.name,x+36,y+8,i===selected?gold:cream);c.restore();
       add('cmd'+i,x,y,144,31,cmd.name+'. '+cmd.info.replace(/\n/g,' '));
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
 function fieldCaption(f){
   const {s,hover}=f,a=s.action;
   let label='';
   if(f.note)label=f.note;
   else if(hover)label=({mode:'Switch timing  ·  T',sound:'Toggle sound  ·  M',pause:'Pause and guide  ·  Esc',full:'Full screen  ·  F'})[hover]||'';
   if(!label&&a)label=a.title;
   if(!label&&s.intent.warned&&!s.redirect)label=s.intent.name+' soon';
   if(!label)return;
   const w=width(label)+54;
   plate(Math.round(480-w/2),16,w,34);
   centered(label,480,25,a?.actor===-1&&!a.returned?red:gold);
 }
 function overlayButton(f,i,key,label,x,y,w){
   if(f.choice===i)select(x,y,w,36);else plate(x,y,w,36);
   centered(label,x+Math.round(w/2),y+10,i===f.choice?gold:cream);
   add(key,x,y,w,36,label);
 }
 function pause(f){
   const {s}=f;hits=[];
   box(0,0,960,540,'#080719ba');frame(143,51,674,439);
   centered('Battle paused',480,77,gold,1.52,2);
   rule(342,89,126,false);rule(618,89,126,true);
   const notes=[
    ['time',s.mode==='wait'?'Wait freezes gauges when a hero is ready.':'Active keeps gauges moving during commands.'],
    ['counter','Counter blocks the next hit on Venn and hits back.'],
    ['map','Survey increases the next three hits by half.'],
    ['redirect','Redirect returns a single hit or feeds Venn’s counter.'],
    ['bell','Last Toll hits everyone. Guard or use a tonic to revive.']
   ];
   notes.forEach(([k,label],i)=>{icon(k,181,119+i*33);words(label,215,122+i*33,cream)});
   box(184,289,592,1,'#bc915284');
   words('Arrows   Move cursor',187,307,gold);words('Enter   Confirm',510,307,gold);
   words('Tab   Switch ready hero',187,336,cream);words('Esc   Back or pause',510,336,cream);
   words('1 – 4   Choose command',187,365,cream);words('M   Sound      F   Full screen',510,365,cream);
   overlayButton(f,0,'resume','Resume',181,419,176);
   overlayButton(f,1,'timing',s.mode==='wait'?'Use Active':'Use Wait',392,419,176);
   overlayButton(f,2,'retry','Restart',603,419,176);
 }
 function results(f){
   const {s}=f,win=s.result==='win';
   hits=[];
   if(s.ending<1.08){status(f);return}
   if(!win)box(0,0,960,540,'#0c091452');
   c.save();if(!win)c.translate(466,-79);
   frame(37,114,414,210);
   centered(win?'Victory':'Party fallen',244,139,win?gold:red,1.67,2);
   centered(win?'The bridge is quiet again.':'The Keeper holds the bridge.',244,182,cream);
   box(73,212,342,1,'#ad8b57b8');
   words('Commands',78,228,muted);words(String(s.commands),402,228,cream,1,'right');
   words('Best hit',78,254,muted);words(String(s.best),402,254,gold,1,'right');
   words('Relay counters',78,280,muted);words(String(s.relays),402,280,aqua,1,'right');
   c.restore();frame(12,384,936,144);
   const p=win?(s.team[2].hp?s.team[2]:s.team[1].hp?s.team[1]:s.team[0]):s.team[1];
   const lines=[
     'I used to race that bell.\nNever thought I’d have to fight it.',
     'There. The bridge is back on my map.\nLet’s go before it changes its mind.',
     'One letter for the clock tower.\nDoes anyone know who signs for it?'
   ];
   c.drawImage(im[p.id+(win?'2':'1')],23,375);
   words(win?p.name:'Sable’s notes',158,405,gold,2);
   rows(win?lines[p.i]:'We can read its next move. Try Counter,\nthen Survey, then Redirect.',158,442,cream);
   overlayButton(f,0,'again',win?'Fight again':'Retry',677,408,237);
   overlayButton(f,1,'other',s.mode==='wait'?'Try Active mode':'Try Wait mode',677,463,237);
 }
 function draw(f){
   hits=[];
   if(f.s.result){results(f);return hits}
   top(f);status(f);menu(f);fieldCaption(f);
   if(f.paused)pause(f);
   return hits;
 }
 return {draw};
};
