// The still hour. A separate presentation clock runs while the world is frozen.
// Page navigation, journal data, preferences and combat remain with the chapter.
window.PauseScreen=function(c,im){
 'use strict';
 const {round:R,min,max,sin,PI}=Math;
 const {words,box,gem}=TideUI,F=RidgeType;
 const paper='#fff6df',gold='#ffda83',mint='#94f1e3',ink='#0a0919';
 const commands={
   resume:['Resume','H'],party:['Party','K'],notes:['Journal','J'],map:['Atlas','Y'],
   guide:['Bestiary','B'],settings:['Settings'],controls:['Controls'],title:['Title','R']
 };
 const settings=['Sound','Battle timing','Walking view','Full screen'];
 const numerals=['','I','II','III','IV','V','VI','VII'];
 const label=id=>commands[id]?.[0]||'Pause';
 const clamp=n=>max(0,min(n,1)),ease=n=>1-(1-clamp(n))**3;
 const time=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
 function gradient(x,y,w,h,stops,across=false){
   const g=c.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h));
   for(const [p,col] of stops)g.addColorStop(p,col);
   box(c,x,y,w,h,g)
 }
 function type(s,x,y,color=paper,align=0,width=920,spacing=1){
   const len=F.width(s,spacing);
   c.save();c.translate(R(x),R(y));c.scale(min(1,width/max(1,len)),1);
   words(c,0,0,s,color,spacing,align);c.restore()
 }
 function wrap(s,width){
   const lines=[''];
   for(const word of s.trim().split(/\s+/)){
     const next=(lines.at(-1)+' '+word).trim();
     if(lines.at(-1)&&F.width(next)>width)lines.push(word);
     else lines[lines.length-1]=next
   }
   return lines
 }
 const strokes=[[12,68,1512,272],[12,390,1512,272],[12,704,1512,272]];
 function sweep(i,x,y,w,h,angle=0){
   c.save();c.translate(x,y);c.rotate(angle);
   c.drawImage(im.pauseInk,...strokes[i],0,-h/2,w,h);c.restore()
 }
 function key(k,x,y){
   const w=max(22,F.width(k)+13);
   c.save();c.translate(x,y);c.transform(1,0,-.12,1,0,0);
   box(c,0,0,w,21,paper);c.restore();F.draw(c,k,R(x+(w-F.width(k))/2)-1,y+3,ink);return w
 }
 function hint(x,y,k,action,color=paper){
   const w=key(k,x,y);
   type(action,x+w+7,y+3,color);return x+w+7+F.width(action)+24
 }
 function banner(text,x,y,size,color=paper,width=850,align=0){
   c.save();c.font=size+'px SWBodoni,Georgia,serif';c.textBaseline='alphabetic';
   const w=c.measureText(text).width;c.translate(x,y);c.scale(min(1,width/w),1);
   c.fillStyle=ink;c.fillText(text,-w*align+2,3);
   c.fillStyle=color;c.fillText(text,-w*align,0);c.restore()
 }
 // Cut each command on its own taper. Large initials anchor the outer
 // edge of the fan. Only the active word takes the black printing plate.
 const letters=new Map();
 function handset(s){
   if(letters.has(s))return letters.get(s);
   const sheet=document.createElement('canvas');sheet.width=1550;sheet.height=212;
   const b=sheet.getContext('2d');b.font='180px SWBodoni,Georgia,serif';
   const chars=Array.from(s),cap=b.measureText('H').actualBoundingBoxAscent;
   let width=7;
   const cuts=chars.map((ch,i)=>{
     const ratio=i?1-.16*(i-1)/(chars.length-1):1.29;
     const x=width; width+=(b.measureText(ch).width-4)*ratio;
     return {ch,ratio,x}
   });
   width+=10;
   const h=R(cap*1.29)+12;
   for(const {ch,ratio,x} of cuts){
     b.save();b.translate(x,h*.5+cap*ratio*.5);b.scale(ratio,ratio);
     b.fillStyle=b.strokeStyle=paper;b.lineWidth=4.5;b.lineJoin='round';
     b.strokeText(ch,0,0);b.fillText(ch,0,0);b.restore()
   }
   const cut=document.createElement('canvas');cut.width=Math.ceil(width);cut.height=h;
   const g=cut.getContext('2d');g.drawImage(sheet,0,0);
   const dark=document.createElement('canvas');dark.width=cut.width;dark.height=cut.height;
   const k=dark.getContext('2d');k.drawImage(cut,0,0);k.globalCompositeOperation='source-in';
   k.fillStyle=ink;k.fillRect(0,0,width,h);
   const pair={light:cut,dark};letters.set(s,pair);return pair
 }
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
     const {pair,x,h,w,a,id}=q,on=a>=.54;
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
   for(const [x,y,phase] of [[789,179,0],[531,110,3],[866,66,1.7],[710,65,4.4],[484,90,5.8]]){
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
 function field(m){
   // One continuous strip of ink under the type, never a portrait frame.
   pool(315,600,.94);
   const where=m.battle?'In battle':('Chapter '+numerals[m.chapter]);
   type('PAUSED   /   '+where.toUpperCase(),930,367,gold,1,430,2);
   banner(m.location,930,419,36,paper,430,1);
   const lines=wrap(m.objective,442);
   lines.forEach((s,i)=>type(s,930,431+i*20,paper,1,447));
   const bottom=495,info=m.battle?m.tonics+' tonics':m.coins+' coins';
   const entries=['Lv. '+m.level,info,time(m.elapsed)];
   sweep(2,569,509,480,44,-.012);
   let end=929;
   for(const [i,s] of entries.reverse().entries()){
     end-=F.width(s,2);F.draw(c,s,end,bottom+3,ink,2);end-=28;
     if(i<2){F.draw(c,'·',end+11,bottom+3,'#a4361a');}
   }
 }
 function lineup(m){
   // In a battle show actual, frozen HP including fallen travelers. On
   // the road, show the equipped maximum and current formation order.
   const start=935-m.party.length*138;
   pool(300,560,1);
   m.party.forEach(({name,hp,maxHP},i)=>{
     const x=start+138*i+66;
     c.save();c.globalAlpha=hp?1:.54;
     c.drawImage(im[name.toLowerCase()+'P'],0,0,320,320,x-69,333,138,138);c.restore()
   });
   gradient(0,418,960,122,[[0,'#09051800'],[.36,'#09061efa'],[1,'#08071aff']]);
   m.party.forEach(({name,hp,maxHP},i)=>{
     const x=start+138*i+66;
     type(name,x,453,gold,.5,135,2);type('HP  '+hp+(m.battle?' / '+maxHP:''),x,478,paper,.5,130);
     box(c,x-50,505,100,4,'#5b3540');box(c,x-50,505,R(100*hp/maxHP),4,hp<maxHP/4?'#f56250':mint)
   })
 }
 function home(m){
   painting(m);
   if(m.film){
     const s=m.film;
     type('SCENE PAUSED',925,435,gold,1,385,4);
     type(time(s.time).slice(3)+'    /    '+time(s.duration).slice(3),925,470,paper,1,325,2);
     type('Resume, then press X to skip.',925,500,paper,1)
   }else if(m.title){
     type('P A U S E D',928,494,gold,1,300,3)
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
   type(m.film?'SCENE PAUSED':m.title?'PAUSED':chapter(m),55,24,gold,0,720,3);
   sweep(1,-119,104,669,94,-.024);
   banner(title,52,113,56,paper,545);
   let x=hint(55,486,'X','Back');hint(x,486,'H','Resume');
   if(!m.title&&!m.film)type(m.storeWorks?'Autosave':'Session save',906,489,mint,1)
 }
 function options(m){
   backdrop(m,'Settings');
   const values=[m.mute?'Off':'On',m.timing==='active'?'Active':'Wait',['Wide','Near','Close'][m.zoom],m.fullscreen?'On':'Off'];
   const help=['Music, voices and effects '+(m.mute?'are muted.':'are on.'),
     m.timing==='active'?'Gauges keep filling while you choose a command.':'Gauges stop when a hero is ready for a command.',
     'Set how close the camera follows you on foot.',
     'Switch between the full screen and a window.'];
   settings.forEach((s,i)=>{
     const y=172+i*55,hot=i===m.option;
     if(hot)sweep(0,-76,y+9,623,63,-.008);
     if(hot){
       F.draw(c,s,69,y,ink,2);F.draw(c,'<  '+values[i]+'  >',415-R(F.width('<  '+values[i]+'  >')/2),y,ink)
     }else{type(s,69,y,paper,0,248,2);type(values[i],415,y,paper,.5)}
     type(['M','T','- / +','F'][i],544,y,gold,.5)
   });
   type(help[m.option],57,404,paper,0,646);
   hint(hint(55,449,'W S','Select'),449,'A D','Change')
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
   const fieldKeys=[['W A S D','Walk or select'],['Shift','Run'],['E','Talk, inspect or confirm'],['X','Back, undo or skip a film'],['J / Y','Journal / atlas'],['K','Training, gear and lineup'],['B','Bestiary'],['H / Esc','Pause or resume'],['R','Title from pause']];
   const fights=[['1 / 2','Attack / skill'],['3 / 4','Guard / tonic'],['5','Learned team attack'],['Tab','Switch ready hero'],['A / D','Select a target'],['T','Wait or Active timing'],['M','Toggle sound'],['- / +','Walking view'],['F','Toggle full screen']];
   const start=[['E','Begin or continue'],['2 to 7','Chapter shortcuts'],['O','Opening film'],['X','Chapter menu'],['H / Esc','Pause or resume'],['F','Full screen'],['M','Toggle sound']];
   const movie=[['H / Esc','Pause or resume'],['X','Skip while playing'],['F','Full screen'],['M','Toggle sound']];
   const groups=m.film?[['FILM',movie]]:m.title?[['TITLE',start],['ON FOOT',fieldKeys]]:[['ON FOOT',fieldKeys],['BATTLE & OPTIONS',fights]];
   groups.forEach(([head,rows],i)=>{
     const x=56+448*i;type(head,x,150,gold,0,386,3);
     rows.forEach(([k,v],j)=>{type(k,x,190+j*31,mint);type(v,x+107,190+j*31,paper,0,297)})
   })
 }
 function atlas(m){
   box(c,0,0,960,540,'#09071b');
   c.drawImage(m.broken?im.afterMap:im.map,80,0,800,500);
   if(m.broken){
     const post=[365,285],home=[320,151];
     c.save();c.strokeStyle=gold;c.lineWidth=2;c.setLineDash([4,6]);c.beginPath();
     c.moveTo(...post);c.lineTo(351,222);c.lineTo(...home);c.stroke();c.restore();
     for(const [name,x,y] of [['Larkwell',...home],['Redpost',...post]]){
       gem(c,x,y,name==='Larkwell'?gold:mint);TideUI.panel(c,x-124,y-15,105,28,false);
       type(name,x-71,y-8,paper,.5)
     }
   }
   type(m.broken?'Pip’s route   ·   After the loss':'Sable’s first survey   ·   Before the disappearance',81,511,gold);
   hint(hint(645,508,'X','Back'),508,'H','Resume')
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

