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
   const enter=rise(.63,.28),come=rise(.67,.26);
   const shift=Math.round((1-enter)*-68);
   sweep(1,-107+shift,85,647,108,-.047);
   headline('Victory',38+shift,67,393,90,-.055);
   type(practice?'PRACTICE    /    '+place:place,46,119,paper,0,425,practice?1:2);
   const xp=r?.xp??0,coins=r?.coins??0;
   const amount=(x,label,n,color)=>{
     type(label,x,168,quiet,0,85,2);
     banner('+'+n,x+192,187,42,color,108,1)
   };
   amount(46,'XP',xp,mint);amount(260,'Coins',coins,gold);
   rule(205);
   const G=window.TrailGrowth;
   function award(label,value,art,y){
     if(art)icon(art,45,y+5,2);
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
     const from=up?0:clamp((r.old-base)/(next-base));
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
       award('Item received',r.name||item[0],item?.[2],371);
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
   const quote=lines[p.hero]||(p.hero===7?'Hush brushes off a sleeve.':p.hero===6?'I found a button. Is it yours?':'We’ll leave it in peace.');
   const dx=Math.round((1-come)*66);
   sweep(0,467+dx,404,596,83,-.047);
   headline(p.name,531+dx,388,375,59,-.05);
   wrap(quote,378).forEach((line,j)=>type(line,534,436+23*j,paper,0,382));
   if(motion&&t<.89)box(0,0,960,540,'rgba(6,4,19,'+(.72*(1-enter))+')');
   if(t>=1.08)hint(46,492,'E','Continue',gold)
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
   words(s.quest||s.team.length<3?'Try again':'Sable’s notes',158,405,gold,2);
   const retry=s.mode==='active'?'Press T for Wait. Take your time choosing\na move. B lets you study each attack.':
     bridge&&s.relays?'Guard when the bell swings. A tonic can\nbring a fallen companion back.':
     bridge?'Try Counter, Survey, then Redirect.\nGuard when the Keeper prepares Last Toll.':
     road?road.loss:'Target Tinwhistle first. Try Attack, Survey,\nthen Attack before it calls.';
   rows(retry,158,442,cream);
   box(650,406,1,99,'#bc915284');
   words('E   Retry',680,408,gold);
   words('Q   '+(f.practice?'Next battle':road?'Leave the fight':'Return to field'),680,443,cream);
   words('T   Switch to '+(s.mode==='wait'?'Active':'Wait'),680,478,muted);
 }
