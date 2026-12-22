// The still hour. A separate presentation clock runs while the world is frozen.
// Page navigation, journal data, preferences and combat remain with the chapter.
window.PauseScreen=function(c,im){
 'use strict';
 const {round:R,min,max,sin,PI}=Math;
 const {box,gem}=TideUI,F=RidgeType;
 const {paper,gold,mint,ink,gradient,type,wrap,sweep,hint,handset,banner}=MenuInk(c,im);
 const commands={
   resume:'Resume',party:'Party',pets:'Pets',quests:'Quests',notes:'Journal',map:'Atlas',
   guide:'Bestiary',settings:'Settings',controls:'Controls',chapters:'Chapters',title:'Title'
 };
 const settings=['Sound','Battle timing','Walking view','Full screen'];
 const numerals=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'];
 const label=id=>commands[id]||'Pause';
 const clamp=n=>max(0,min(n,1)),ease=n=>1-(1-clamp(n))**3;
 const time=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
 let age=0,slide=0,previous='',current='';
 function reset(){age=slide=0;previous=current=''}
 function tick(dt){age+=dt;slide+=dt}
 function fan(m){
   const list=m.items,n=list.length;
   if(m.selected!==current){previous=current;current=m.selected;slide=0}
   const speed=m.reduced?1:ease(slide/.135),intro=m.reduced?1:ease(age/.25);
   const gap=min(84,326/(n-1)),target=[];
   const weight=i=>list[i]===current?(previous?speed:1):list[i]===previous?1-speed:0;
   let sum=0;
   for(let i=0;i<n;i++){
     const id=list[i],a=weight(i),s=label(id).toUpperCase(),pair=handset(s);
     const grow=a*32;
     const y=245-(n-1)*gap/2-16+gap*i+sum+grow/2;
     sum+=grow;
     const angle=(235-y)*.00092;
     const right=364+42*Math.cos((y-240)*.012);
     const raw=pair.light.width/pair.light.height;
     const w=min(353,raw*53+47)+(s.length<7?105:84)*a;
     const h=min(69,gap*1.05)+a*20;
     const x=max(32,right-w+(min(52,raw*10)+max(0,w-384))*a);
     const progress=m.reduced?1:ease((age-.017*i)/.21);
     target.push({id,a,pair,y,angle,w,h,x,progress})
   }
   // Bring the selected brush to rest first, then print the staggered type.
   function place(q){
     c.translate(222,q.y);
     c.transform(1,q.angle,-.11-q.angle*.25,1,0,0);
     c.translate(-222-(1-q.progress)*135,0);
     c.globalAlpha=q.progress
   }
   for(const q of target)if(q.a){
     c.save();place(q);c.globalAlpha*=q.a;
     const reach=q.x+q.w+120;
     c.save();c.beginPath();c.rect(-35,-98,(reach+35)*(.72+.28*intro),205);c.clip();
     sweep(1,-104,15,reach+88,119,-.013);sweep(0,-84,1,reach+70,122,-.008);
     c.restore();c.restore()
   }
   for(const q of target){
     const {pair,x,h,w,a}=q,on=a>=.54;
     c.save();place(q);
     if(!on){
       c.drawImage(pair.dark,x+3,4-h/2,w,h);
       c.drawImage(pair.dark,x-1,1-h/2,w,h)
     }
     c.drawImage(on?pair.dark:pair.light,x,-h/2,w,h);
     c.restore()
   }
 }
 function foil(m){
   if(m.reduced||m.film)return;
   const t=age;
   c.save();c.globalCompositeOperation='screen';
   for(const [x,y,phase] of [[m.broken?781:777,m.broken?201:181,0],[531,110,3],[866,66,1.7],[710,65,4.4],[484,90,5.8]]){
     const f=(t+phase)%7.2,v=f<1?sin(PI*f)**4:0;
     if(v>.01){c.globalAlpha=.58*v;c.drawImage(im['plates/flash.png'],x-38,y-14,76,28)}
   }
   for(const [x,y,p] of [[400,380,0],[622,266,2.1],[472,530,1.5],[950,327,3.3],[470,250,3.2],[357,160,1],[588,112,4.6],[836,80,2.6],[509,442,2.45],[688,412,.35]]){
     const u=((t+p)%5)/5;c.globalAlpha=.76*sin(PI*u)**2;
     c.drawImage(im['plates/sun.png'],R(x+48*u),R(y-85*u),14,11)
   }
   c.restore()
 }
 function painting(m){
   if(m.film){
     c.drawImage(m.film.surface,0,0,960,540);
     gradient(0,0,685,540,[[0,'#050515fa'],[.5,'#070614de'],[1,'#05051200']],true);
   }else{
     const poster=m.broken&&!m.title?im.pausePip:im.pauseVenn;
     const d=m.reduced?0:R(24*(1-ease(age/.38)));
     c.drawImage(poster,-d,-d,960+d*2,540+d*2);
     foil(m)
   }
   gradient(0,395,960,145,[[0,'#05051500'],[1,'#070512bf']]);
 }
 function pool(y,r,opacity){
   c.save();c.translate(860,560);c.scale(1,(560-y)/r);
   const g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,'#080519');g.addColorStop(.57,'#070519dd');g.addColorStop(1,'#08051900');
   c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(-r,-r,r*2,r);c.restore()
 }
 function preview(m){
   const where=m.battle?'In battle':'Chapter '+numerals[m.chapter];
   switch(m.selected){
     case 'quests':return ['L    /    Quests','Personal quests','Follow a traveler to a place they left behind. Earn a weapon and a signature skill.'];
     case 'pets':return ['C    /    Pets','Travel companions','Play together, choose a battle helper or use Q on the road to find lost mail.'];
     case 'notes':return ['J    /    Journal',m.chapterTitle,'Read the clues and promises from this chapter.'];
     case 'map':if(m.copper)return ['Y    /    Map','Copperworks','Follow the ore line. Check the cage, tunnels and rooms you’ve visited.'];
     if(m.local)return ['Y    /    Local map',m.location,'Tab here for the atlas. Tab outdoors to travel.'];
     return ['Y    /    World atlas',m.chapter>8?'The way home':m.broken?'The postal route':'The first survey',m.chapter>8?'Follow the crossings marked on the new survey.':m.broken?'Follow the old road from Redpost to Larkwell.':'See the world before the disappearance.'];
     case 'guide':return ['B    /    Bestiary','Field guide',m.seen+(m.seen===1?' creature recorded.':' creatures recorded.')+' Study their attacks and counters.'];
     case 'settings':return ['Settings','Adventure settings',(m.mute?'Sound off':'Sound on')+'   ·   '+(m.timing==='active'?'Active':'Wait')+' ATB   ·   '+['Wide','Near','Close'][m.zoom]+' view'];
     case 'controls':return ['Keyboard','Controls','Review travel, menu and battle commands.'];
     case 'chapters':return ['Contents','Chapters','Begin or resume a separate journey from any chapter.'];
     case 'title':return [m.storeWorks?'Autosave':'Session save','Return to title','Continue later from your last checkpoint.'];
     default:return ['Paused   /   '+where,m.location,m.objective]
   }
 }
 function field(m){
   // One continuous strip of ink under the type, never a portrait frame.
   pool(315,600,.94);
   const [head,name,detail]=preview(m);
   const lines=wrap(detail,442);
   const y=lines.length>2?20:0;
   type(head.toUpperCase(),930,367-y,gold,1,430,2);
   banner(name,930,419-y,36,paper,441,1);
   lines.forEach((s,i)=>type(s,930,431-y+i*20,paper,1,447));
   const info=m.battle?m.tonics+' tonics':m.coins+' coins';
   const next=TrailGrowth.thresholds[m.level];
   const entries=['Lv. '+m.level,next?(next-m.xp)+' XP to go':'Max level',info,time(m.elapsed)];
   sweep(2,438,509,627,44,-.012);
   type(entries.join('   ·   '),929,498,ink,1,445,2)
 }
 function lineup(m){
   // In a battle show actual, frozen HP including fallen travelers. On
   // the road, show the equipped maximum and current formation order.
   const start=935-m.party.length*138;
   pool(300,560,1);
   const G=TrailGrowth,next=G.thresholds[m.level],train=G.partySize(m.growth)>2;
   const remaining=next?(next-m.xp)+' XP to Lv. '+(m.level+1):'Max level';
   gradient(455,298,505,96,[[0,'#08061900'],[.48,'#080619d2'],[1,'#08061900']]);
   type('Party Lv. '+m.level+'    /    '+remaining,928,329,paper,1,401,2);
   m.party.forEach(({name,hp,maxHP},i)=>{
     const x=start+138*i+66;
     c.save();c.globalAlpha=hp?1:.54;
     c.drawImage(im[name.toLowerCase()+'P'],0,0,320,320,x-64,349,128,128);c.restore()
   });
   gradient(0,418,960,122,[[0,'#09051800'],[.36,'#09061efa'],[1,'#08071aff']]);
   m.party.forEach(({name,hp,maxHP},i)=>{
     const x=start+138*i+66;
     type('HP  '+hp+(m.battle?' / '+maxHP:''),x,467,gold,.5,130,2);
     box(c,x-50,492,100,4,'#5b3540');box(c,x-50,492,R(100*hp/maxHP),4,hp<maxHP/4?'#f56250':mint);
     if(train){
       const hero=BellBattle.rules.party.findIndex(([title])=>title===name);
       const free=m.points-G.spent(m.growth.skills[hero]);
       type(free?free+(free===1?' pt free':' pts free'):m.nextPoint?'0 pts free':'Fully trained',x,506,free?mint:paper,.5,126)
     }
   })
 }
 function home(m){
   painting(m);
   if(m.film){
     const s=m.film;
     type('SCENE PAUSED',925,435,gold,1,385,4);
     type(time(s.time).slice(3)+'    /    '+time(s.duration).slice(3),925,470,paper,1,325,2);
     type('Resume, then press X or Space to skip.',925,500,paper,1)
   }else if(m.title){
     type(m.selected==='resume'?'P A U S E D':(m.selected==='settings'?'Sound, timing and display':'Keyboard controls'),928,494,gold,1,383,2)
   }else if(m.selected==='party')lineup(m);
   else field(m);
   fan(m);
   let x=hint(28,502,'W S','Select');x=hint(x,502,'E','Confirm');hint(x,502,'H','Resume');
 }
 function chapter(m){
   return 'CHAPTER '+numerals[m.chapter]+'   /   '+m.chapterTitle.toUpperCase()
 }
 function backdrop(m,title){
   c.drawImage(im.twilight,0,0,960,540);
   gradient(0,0,960,540,[[0,'#08071bfa'],[.47,'#0b0c20ed'],[.8,'#0c081e5c'],[1,'#0a091a11']],true);
   gradient(0,315,960,225,[[0,'#07051900'],[1,'#050417f2']]);
   type(m.film?'SCENE PAUSED':m.titleSettings?'STILLWORLD':m.title?'PAUSED':chapter(m),55,24,gold,0,720,3);
   sweep(1,-119,104,669,94,-.024);
   banner(title,52,113,56,paper,545);
   let x=hint(55,486,'X','Back');if(!m.titleSettings)hint(x,486,'H','Resume');
   if(!m.title&&!m.film)type(m.storeWorks?'Autosave':'Session save',906,489,mint,1)
 }
 function scoreCard(m){
   backdrop(m,'Music & sound');
   gradient(0,125,960,354,[[0,'#08061600'],[.15,'#080616dc'],[.92,'#080616e8'],[1,'#08061600']]);
   type('RPG Orchestral Essentials',55,152,gold,0,390,2);
   type('Composed by Jonathan Shaw   /   www.jshaw.co.uk',905,152,paper,1,509);
   const selected=GameScore.state().requested;
   Object.entries(ScoreFiles).forEach(([key,{title}],j)=>{
     const x=55+Math.floor(j/13)*448,y=185+j%13*19;
     type(title,x,y,selected===key?gold:paper,0,406)
   });
   type('Edited loops   /   CC BY 3.0',503,413,mint,0,400);
   type('Effects   /   Kenney and Peludo (RNAn)   /   CC0',54,448,mint,0,835)
 }
 function options(m){
   if(m.credits)return scoreCard(m);
   backdrop(m,m.titleSettings?'Options':'Settings');
   const values=[m.mute?'Off':'On',m.timing==='active'?'Active':'Wait',['Wide','Near','Close'][m.zoom],m.fullscreen?'On':'Off'];
   const help=['Music, voices and effects '+(m.mute?'are muted.':'are on.'),
     m.timing==='active'?'Gauges keep filling while you choose a command.':'Gauges stop when a hero is ready for a command.',
     'Set how close the camera follows you on foot.',
     'Switch between the full screen and a window.'];
   settings.forEach((s,i)=>{
     const y=172+i*55,hot=i===m.option;
     if(hot)sweep(0,-53,y+10,623,63,-.004);
     if(hot){
       F.draw(c,s,69,y,ink,2);F.draw(c,'<  '+values[i]+'  >',389-R(F.width('<  '+values[i]+'  >')/2),y,ink)
     }else{type(s,69,y,paper,0,248,2);type(values[i],389,y,paper,.5)}
     type(['M','T','- / +','F'][i],544,y,gold,.5)
   });
   type(help[m.option],57,404,paper,0,646);
   hint(hint(hint(55,449,'W S','Select'),449,'A D','Change'),449,'C','Music credits')
 }
 function notes(m){
   backdrop(m,'Journal');
   if(!m.notes.length)type('Your first note will appear as you travel.',57,197,paper);
   m.notes.forEach(([a,b],i)=>{
     const y=147+i*46;
     type(a,57,y,gold,0,516,2);type(b,57,y+20,paper,0,584)
   })
 }
 function controls(m){
   backdrop(m,'Controls');
   gradient(0,114,960,360,[[0,'#0c071c00'],[.17,'#0b061cdd'],[.91,'#06071cde'],[1,'#0c071c00']]);
   const fieldKeys=[['W A S D','Walk or select'],['Shift','Run'],['E','Talk, inspect or confirm'],['X','Back, undo or skip a film'],['J / Y','Journal / atlas'],['K','Training, gear and lineup'],['C / Q','Pets / Find lost mail'],['B','Bestiary'],['L','Personal quests from IX'],['H / Esc','Pause   /   R for title'],['Tab / G','World travel / small map'],['V / Z','Landship / cabin'],['B / I','Boat / airship']];
   const fights=[['1 / 2','Attack / skill'],['3 / 4','Guard / tonic'],['5 / 6','Team attack / Summon'],['Tab','Switch ready hero'],['A / D','Select a target'],['T','Wait or Active timing'],['M','Toggle sound'],['- / +','Walking view'],['F','Toggle full screen']];
   const start=[['E','Confirm'],['2 to 9','Chapter shortcuts'],['O','Opening film'],['C','Chapters'],['H / Esc','Pause or resume'],['F','Full screen'],['M','Toggle sound']];
   const movie=[['H / Esc','Pause or resume'],['X / Space','Skip while playing'],['F','Full screen'],['M','Toggle sound']];
   const groups=m.film?[['FILM',movie]]:m.title?[['TITLE',start],['ON FOOT',fieldKeys]]:[['ON FOOT',fieldKeys],['BATTLE & OPTIONS',fights]];
   groups.forEach(([head,rows],i)=>{
     const x=56+448*i;type(head,x,150,gold,0,386,3);
     const step=rows.length>10?22:31;
     rows.forEach(([k,v],j)=>{type(k,x,190+j*step,mint);type(v,x+107,190+j*step,paper,0,297)})
   })
 }
 function atlas(m){
   box(c,0,0,960,540,'#09071b');
   c.drawImage(m.broken?im.afterMap:im.map,80,0,800,500);
   if(m.chapter>8){
     const route=[['Redpost',365,285],['Larkwell',320,151],['Pilgrim Sound',487,168],
       ['Underbough',175,365],['Lantern Bay',249,434],['The Drowned Line',690,223],
       ['Orison',612,88],['The Archive',478,400],['The ferry stairs',372,314],['Larkwell',320,151]];
     const past=route.slice(0,m.chapter-6);
     c.save();c.lineJoin='round';c.beginPath();
     for(const [i,[,x,y]] of past.entries()){
       if(!i)c.moveTo(x,y);
       else {const [,a,b]=past[i-1];c.quadraticCurveTo((a+x)/2+24,(b+y)/2-22,x,y)}
     }
     c.lineWidth=5;c.strokeStyle='#0b071cb0';c.stroke();
     c.lineWidth=2;c.strokeStyle=gold;c.setLineDash([6,6]);c.stroke();c.restore();
     for(const [,x,y] of past)gem(c,x,y,gold);
     const [name,x,y]=past.at(-1);
     const w=Math.max(108,F.width(name,1)+42),left=Math.max(94,Math.min(867-w,x-w/2));
     TideUI.panel(c,left,y-52,w,32,false);
     type(name,left+w/2,y-45,paper,.5,w-16);gem(c,x,y,mint)
   }else if(m.broken){
     const post=[365,285],home=[320,151];
     c.save();c.strokeStyle=gold;c.lineWidth=2;c.setLineDash([4,6]);c.beginPath();
     c.moveTo(...post);c.lineTo(351,222);c.lineTo(...home);c.stroke();c.restore();
     for(const [name,x,y] of [['Larkwell',...home],['Redpost',...post]]){
       gem(c,x,y,name==='Larkwell'?gold:mint);TideUI.panel(c,x-124,y-15,105,28,false);
       type(name,x-71,y-8,paper,.5)
     }
   }
   sweep(1,-64,524,333,49,-.032);
   banner('Atlas',41,530,32,paper,138);
   type(m.chapter>8?'The way home    ·    '+m.chapterTitle:m.broken?'Postal route   ·   After the loss':'First survey   ·   Before the disappearance',182,511,gold,0,428);
   hint(hint(645,508,'X','Back'),508,'H','Resume');
   if(m.local)hint(822,508,'Tab','Local',mint)
 }
 function leave(m){
   backdrop(m,'Return to title?');
   type('Continue later from the last checkpoint.',56,199,paper);
   type(m.storeWorks?'Progress after that point will be lost.':'This session save will be lost when you close the game.',56,229,paper);
   hint(56,304,'E','Return to title',gold)
 }
 function draw(m){
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   ({home,notes,map:atlas,controls,settings:options,title:leave})[m.page](m);
   c.restore()
 }
 return {draw,tick,reset,label,setting:i=>settings[i]}
};

