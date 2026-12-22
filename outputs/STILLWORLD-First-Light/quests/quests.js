// A quest borrows the road party for one outing. The campaign room and
// story journal stay alive behind it, including a finished chapter card.
window.QuestLog=(()=>{
 'use strict';
 const G=TrailGrowth,stories=PersonalStories;
 const heroes=BellBattle.rules.party.map(a=>a[0]);
 const names=['IX','IX','IX','X','XI','XI','XII','XIII'];
 const stage=(p,i)=>p.quests?.[i]?.step??-1;
 function locked(p,i,b){
   if(!G.eligible(p,i)){
     if(p.recovered?.length<3&&i<3)return 'Reunite at Pilgrim Sound in Chapter IX.';
     return 'Reunite with this traveler in Chapter '+names[i]+'.'
   }
   if((i===4||i===5)&&p.voyage===11&&!b.cylinder&&!b.completed)
     return 'Hear the recording in the flooded station first.';
   return ''
 }
 function book(api){
   const {im,c}=api;
   const {type,wrap,sweep,headline,banner,gradient,keys,ink,gold,mint,paper}=MenuInk(c,im);
   const posters=heroes.map((name,j)=>im[([0,2].includes(j)?'pause':'poster')+name]);
   let i=0,p,b,elapsed=0,details=false;
   function describe(){
     const s=stories[i],step=stage(p,i),why=locked(p,i,b),sig=BellBattle.rules.signatures[i];
     return {hero:heroes[i],index:i,title:s.title,step,details,locked:why,place:s.place,
       status:why?'Locked':step===3?'Complete':step===2?'After battle':step===1?'Boss ready':step===0?'In progress':'Available',
       weapon:G.weapons[i].name,skill:sig.name,action:why?'':step===3?'Revisit':step<0?'Set out':'Continue'}
   }
   function announce(){
     const d=describe();
     api.live(d.hero+'. '+d.title+'. '+d.status+'. '+(d.locked||d.action+'. E to confirm.'))
   }
   function open(party,journal){
     if(party!==p){i=0;p=party}
     b=journal;elapsed=0;details=false;announce()
   }
   function key(k,close,start,replay){
     if(k==='KeyX'||k==='Escape'||k==='KeyL'){
       if(details&&k!=='KeyL'){details=false;announce();return}
       close();return
     }
     if(api.direction(k)||k==='Tab'){
       i=(i+(k==='Tab'?1:api.direction(k))+8)%8;
       details=false;elapsed=0;GameEffects.play('cursor');announce();return
     }
     if(!api.ok(k)&&k!=='KeyR')return;
     if(locked(p,i,b)){GameEffects.play('reject');announce();return}
     if(stage(p,i)===3){
       if(k==='KeyR'){replay(i);return}
       details=!details;GameEffects.play('accept');
       api.live(details?stories[i].keeps[p.quests[i].reply]:stories[i].hook);return
     }
     if(api.ok(k))start(i)
   }
   function draw(){
     const d=describe(),q=stories[i],r=p.quests?.[i],sig=BellBattle.rules.signatures[i];
     const victory=d.step===3;
     const count=stories.filter((s,n)=>stage(p,n)===3).length;
     const slide=api.reduced?0:Math.pow(1-Math.min(1,elapsed/.23),3);
     c.fillStyle=ink;c.fillRect(0,0,960,540);
     c.save();c.imageSmoothingEnabled=true;
     c.globalAlpha=.38;c.drawImage(im[q.art],0,0,960,540);c.globalAlpha=1;
     gradient(0,0,960,540,[[0,'#100a22ed'],[.47,'#10081ed8'],[1,'#16112644']],true);
     const pic=posters[i],w=Math.min(pic.width,pic.height);
     c.drawImage(pic,pic.width-w,0,w,w,474+slide*34,-18,489,489);
     gradient(363,0,300,540,[[0,'#10091f00'],[.35,'#10091fff'],[.5,'#10091fff'],[1,'#10091f00']],true);
     gradient(0,243,960,297,[[0,'#09061900'],[.42,'#090619ef'],[.67,'#090619fd'],[1,'#08061aff']]);
     c.restore();
     sweep(1,-76,54,399,79,-.045);
     headline('Quests',33,61,243,63,-.055);
     type(count+' / 8',369,33,gold,1,78,2);
     type('Complete',372,57,paper,1,95);
     for(let j=0;j<8;j++){
       const y=132+j*43,on=i===j,done=stage(p,j)===3,off=locked(p,j,b);
       if(on){sweep(0,-13,y,464,55,-.008);TideUI.cursor(c,16,y)}
       const face=im[heroes[j].toLowerCase()+'P'];
       c.save();c.imageSmoothingEnabled=true;c.globalAlpha=off?.55:1;
       c.drawImage(face,0,0,320,320,28,y-20,40,40);
       c.restore();
       banner(stories[j].place,80,y+7,23,on?ink:off?'#afa1bc':paper,204);
       const note=off?'Ch. '+names[j]:done?'Complete':stage(p,j)===2?'After battle':stage(p,j)===1?'Boss ready':stage(p,j)===0?'In progress':'Available';
       type(note,357,y-7,on?ink:done?mint:off?'#afa1bc':gold,1,138)
     }
     type('CHAPTER '+names[i],435,290,sig.tint,0,408,3);
     banner(q.title,433,345,38,paper,490);
     const line=details?q.keeps[r.reply]:d.locked||(d.step===1?'Defeat '+BellBattle.rules.quests[q.id].name+' to finish the quest.':q.hook);
     let rows=wrap(line,482);
     if(rows.length===2&&rows[1].length<14)rows=wrap(line,375);
     rows.forEach((s,n)=>type(s,436,360+n*21,d.locked?'#e1d7df':paper,0,488));
     if(!d.locked){
       type(d.weapon+'   /   '+d.skill,436,426,gold,0,497,2);
       type(sig.detail,436,453,victory?mint:paper,0,485)
     }
     gradient(0,473,960,67,[[0,'#0a081500'],[.54,'#050411ff'],[1,'#050411']]);
     keys([['W S','Traveler'],...(!d.locked?[['E',victory?(details?'Story':'Afterword'):d.action]]:[]),
       ...(victory?[['R',api.reduced?'Read ending':'Replay ending']]:[]),['X','Back']])
   }
   return {draw,key,open,tick(dt){elapsed+=dt},state:describe}
 }
 function outing(api,p,leave){
   const i=p.trip.i,r=p.quests[i],q=stories[i],id=q.id;
   const sig=BellBattle.rules.signatures[i];
   const {say,tip,checkpoint,flag,choose}=api;
   function done(){
     r.step=3;delete r.map;
     leave(true)
   }
   function answer(n){
     r.reply=n;checkpoint();
     const close=()=>say(id+'end',done);
     say(id+'response'+n,()=>{if(!api.playFilm(id,close))close()})
   }
   function resolve(){
     if(r.reply!==undefined){answer(r.reply);return}
     say(id+'won',()=>choose(q.question,q.answers,answer))
   }
   function solved(){
     if(r.step!==0)return;
     r.step=1;api.mark('saw_'+id);
     say(id+'solved',()=>tip('Defeat '+BellBattle.rules.quests[id].name+'.',2.4))
   }
   function fight(){
     if(r.step!==1)return;
     api.mark('saw_'+id);
     api.fight({kind:id,slot:id},won=>{
       if(won&&r.step===2)resolve();
       else tip('The way is still blocked. K   Gear     E   Try again')
     })
   }
   const place=QuestPlace(api,p,i,r,{solved,fight,exit:()=>leave(false)});
   function begin(){
     if(r.step===2){resolve();return}
     if(r.opened){tip(place.goal());return}
     say([...(q.before?[q.before(flag)]:[]),id+'start'],()=>{
       r.opened=true;checkpoint();tip(place.goal())
     })
   }
   return {...place,begin,place:()=>q.place,music:q.music,story:q,hero:i,
     notes:()=>[['Quest',q.title],[q.place,place.goal()],['Signature',sig.name+'   /   '+sig.detail],
       ['Weapon',G.weapons[i].name+'   /   '+G.weapons[i].info],['Leave','X on the road returns to the chapter. Progress is saved.']],
     study:()=>r.step===1?{id}:undefined,
     key:place.key}
 }
 function morning(p,key){
   return stories.flatMap((q,i)=>q.where===key&&stage(p,i)===3?[q.id+'echo'+p.quests[i].reply]:[])
 }
 return {book,outing,morning,locked}
})();
