// Travelers keep their party slots. One companion can walk beside them.
Object.assign(ChapterLines,{
pet_dew:`P0 Did you swim all the way from the harbor, Dew?
P0 You’ve got a whole garden of little stones on your back.
P1 All right. Up you come. Dry off before you sit on the mail.`,
pet_sprig:`P0 One of these flowers is chewing.
P0 Sprig! Where’s the rest of the school garden?
P1 Oh. I think I know.`,
pet_cinder:`V0 That’s why the fire’s still going.
P0 Your dad keeps a dragon?
V0 Every winter. Come on, Cinder. You can keep my hands warm.`,
pet_nib:`P0 Easy, little fellow. You’ve got a loop of parcel string round your foot.
P0 There. May I have my bag back?
P1 That’s a very convincing impression of a postman.
P0 Nib. It says Nib on your collar. How do you feel about a permanent position?`,
pet_purl:`P0 Mrs. Fenn’s kitten! What are you doing out here, Purl?
P0 You used to sleep on the warm lids after she took the pies out.
P1 I suppose my head does get quite warm.`,
pet_loft:`V0 There’s an owl inside my hood.
P0 Loft! You’re supposed to be looking after the parcels.
V0 Is he asleep?
P0 Try saying “mouse”.
V3 Ow. Yes, that did it.`,
find_red:`P0 A receipt for seven sheets of forwarding paper. Signed with a little H.
P0 So this is where Hush came first.`,
find_cutting:`P0 A letter to the signalman. “The tunnel’s full of cows again.”
P1 I knew there used to be a dairy.`,
find_lane:`P0 “Dear Mrs. Fenn. I’m afraid the dish is lost. Please accept this dish in its place.”
P1 There’s a pie in it.`,
find_home:`V0 A drawing of the two of us. Look at the size of his boots.
P0 You were very small when you drew this.
V1 I was twenty. He’s got enormous feet.`,
find_platform:`P0 An envelope full of unpunched tickets. The children of Larkwell used to collect these.
V0 There’s a stop here that isn’t on the board.
P0 Keep that one for Sable.`,
pet_all:`P1 That’s every piece of loose post between Redpost and the station.
P0 I’d like to recommend my assistant for a raise.
P1 Payment in biscuits is acceptable.`
});
window.PostPets=(()=>{
 const ids=['nib','purl','loft','sprig','cinder','dew'];
 const name=id=>id[0].toUpperCase()+id.slice(1);
 const hides={
   red:[1173,535,'Search the spilled letters by the post box.','A folded receipt'],
   cutting:[264,526,'Search beside the flowers below the cabin.','Under the flowers'],
   lane:[471,606,'Look by the fallen leaves on the left.','A pie dish'],
   home:[277,684,'Look under the bench on the lower left.','A childhood drawing'],
   platform:[555,713,'Check the paving southwest of the Postmaster.','A bundle of tickets']
 };
 const count=p=>Object.keys(hides).filter(room=>p.grants['find_'+room]).length;
 const cast={
   nib:['Postal fox','Fetch','Free the fox by the mail cart at the cutting.','Nib springs into your arms. Mind the satchel!'],
   purl:['Bakery cat','Rescue','Look for Mrs. Fenn’s kitten at the pie stall.','Purl purrs so loudly the spoons rattle.'],
   sprig:['Garden hare','Haste','Look for long ears in the flowers on the left of Mill Lane.','Sprig tucks a flower behind your ear.'],
   cinder:['Hearth dragon','Blaze','Look in the firelight at number eight.','Cinder sneezes. There goes another sleeve.'],
   dew:['Harbor turtle','Ward','Check the mail sacks at the east end of Redpost.','Dew peeks out from under your hand.'],
   loft:['Station owl','Pounce','Wake the little owl by the station bench.','Loft closes one eye, then the other.']
 };
 const forms={nib:'Sky courier',purl:'Hearth guardian',loft:'Moon owl',sprig:'Bloom hare',cinder:'Sunfire drake',dew:'Crystal tortoise'};
 function benefit(id,rank,evolved=false){
   return BellBattle.companion({id,rank,evolved}).effect
 }
 function search({b,p,api,save,goal}){
   const pet=p.companion;
   if(!pet)return api.tip('C   Pets     Choose a companion to search with you.');
   if(p.grants['find_'+b.room])return api.tip('All mail collected here.     '+count(p)+' of 5 found.');
   if(b.scent===b.room){delete b.scent;save(null,goal());return}
   b.scent=b.room;api.fx('pickup');save(null,name(pet)+'   ·   '+hides[b.room][2]+'    Q   Cancel')
 }
 function visit(id,{b,p,api,save,grant}){
   if(id==='find'){
     if(!p.companion)return api.tip('C   Pets     Choose a companion.');
     const k='find_'+b.room,who=p.companion;
     return api.say(count(p)===4?[k,'pet_all']:k,()=>{
       delete b.scent;p.pets[who].found=true;grant(k);
       api.tip(name(who)+'   ·   Bond '+TrailGrowth.petBonus(p,who).rank+'    +'+p.grants[k]+' coins    Lost mail   '+count(p)+' / 5')
     })
   }
   api.say('pet_'+id,()=>{
     p.pets[id]={games:0,found:false,evolved:false};p.companion=id;
     api.fx('pickup');save(null,name(id)+' joined!    C   Pets     Q   Search     6   Summon in battle')
   })
 }
 function sprite(c,im,id,frame,x,y,scale=1,left=false){
   const pic=im[id];
   c.save();c.translate(Math.round(x),Math.round(y));c.scale(left?-scale:scale,scale);
   c.imageSmoothingEnabled=false;
   c.drawImage(pic,frame%4*96,Math.floor(frame/4)*96,96,96,-48,-86,96,96);c.restore()
 }
 const idle=t=>[4,4,4,4,5,4,4,6,6,6,4,4,4,4,4,7][Math.floor(t*4)%16];
 function menu(api){
   const {c,im,ok,checkpoint,live}=api;
   const {paper,gold,ink,mint,gradient,type,wrap,sweep,banner,headline,keys}=MenuInk(c,im);
   const pulse=s=>PauseChimes.play(s,api.mute);
   let p,index,mode,age,msg,pattern,cursor,move,petting,serial=0;
   const who=()=>ids[index];
   const state=()=>({id:who(),mode,cursor,pattern,notice:msg});
   const invitation=id=>p.voyage>=9?'A cart from Redpost arrives each morning. Play a game to invite '+name(id)+' along.':cast[id][2];
   const help=()=>name(who())+'. '+(p.pets[who()]?benefit(who(),TrailGrowth.petBonus(p,who()).rank,p.pets[who()].evolved):invitation(who()));
   function browse(){age=0;cursor=0;mode='browse';move='';petting=0;msg='';pattern='';live(help())}
   function open(growth){p=growth;index=Math.max(0,ids.indexOf(p.companion));browse()}
   function tick(dt){age+=dt;petting=Math.max(0,petting-dt)}
   // Each round is a sequence of four poses. Show one cue at a time, then
   // give the player as long as they want to repeat them. E repeats the cue.
   const poses={W:['Leap',10],A:['Left',8],S:['Sit',4],D:['Right',8]};
   const preview=()=>Math.floor(age/.72);
   function watch(){
     mode=api.reduced?'copy':'watch';age=0;cursor=0;msg='';move='';
     live('Copy these moves. '+pattern.split('').join(', ')+'.')
   }
   function show(s){msg=s;live(s);return true}
   function play(){
     const rounds=['WASD','DSAW','AWDS','DWSA','SAWD','ASDW'];
     const rank=TrailGrowth.petBonus(p,who())?.rank||1;
     pattern=rounds[(serial++ + index*2+(p.pets[who()]?.games||0))%rounds.length].slice(0,rank===1?3:4);
     if(rank===3)pattern+=pattern[1];
     watch();pulse('enter')
   }
   function key(k){
     const back=k==='KeyX'||k==='Escape';
     if(k==='KeyC')return false;
     const id=who(),pet=p.pets[id];
     if(mode==='evolve'||mode==='reveal'){
       if(mode==='reveal'){
         if(ok(k)||back)browse();
       }else if(back){browse();pulse('back')}
       else if(ok(k)&&TrailGrowth.evolve(p,id)){
         checkpoint();mode='reveal';age=0;api.fx('turn');show(name(id)+' evolved into a '+forms[id]+'!')
       }
       return true
     }
     if(mode!=='browse'){
       if(back){browse();pulse('back');return true}
       if(ok(k)){watch();return true}
       if(mode==='watch'||!/^Key[WASD]$/.test(k))return true;
       const button=k.slice(3);
       if(pattern[cursor]!==button){
         pulse('back');show('Try '+poses[pattern[cursor]][0]+'   ·   '+pattern[cursor]);return true
       }
       move=button;msg='';petting=.55;pulse('step');
       if(++cursor===pattern.length){
         if(!pet){
           p.pets[id]={games:0,found:false,evolved:false};p.companion=id;
           checkpoint();browse();api.fx('pickup');show(name(id)+' will travel with you!');return true
         }
         pet.games=Math.min(99,pet.games+1);checkpoint();browse();petting=1.5;
         api.fx('pickup');show('Perfect!   '+name(id)+'   ·   Bond '+TrailGrowth.petBonus(p,id).rank+' / 3')
       }
       return true
     }
     if(back)return false;
     if(k==='KeyA'||k==='KeyD'){index=(index+(k==='KeyD'?1:ids.length-1))%ids.length;browse();pulse('step');return true}
     if(!pet){if(p.voyage>=9&&(ok(k)||k==='KeyW'))play();else if(ok(k)||k==='KeyW'||k==='KeyS')show(invitation(id));return true}
     if(k==='KeyR'){
       if(pet.evolved)return show('Already evolved into a '+forms[id]+'.');
       if(TrailGrowth.petBonus(p,id).rank!==3)return show('Reach Bond 3 to evolve.');
       mode='evolve';age=0;pulse('enter');live('Evolve '+name(id)+' into a '+forms[id]+'? E to confirm. X to go back.');return true
     }
     if(ok(k)){
       p.companion=id;checkpoint();pulse('enter');petting=1;show(name(id)+' will travel with you.')
     }else if(k==='KeyW')play();
     else if(k==='KeyS'){petting=1.5;api.fx('pickup');show(cast[id][3])}
     return true
   }
   function portrait(art,x,y,w,h){
     const pic=im[art+'Face'],scale=Math.min(w/pic.width,h/pic.height);
     c.drawImage(pic,x-scale*pic.width/2,y-scale*pic.height,pic.width*scale,pic.height*scale)
   }
   function evolution(id,t){
     const reveal=mode==='reveal',opening=reveal&&!api.reduced;
     const a=opening?Math.min(1,t/.9):1,flash=opening?Math.sin(Math.PI*a):0;
     gradient(0,0,960,540,[[0,'#080621bf'],[.44,'#22143595'],[1,'#080617fc']]);
     if(!reveal){
       type('BOND   III',480,30,gold,.5,260,4);
       banner('Evolve '+name(id)+'?',480,106,60,paper,742,.5);
       portrait(id,261,369,318,249);
       portrait(id+'Evo',696,369,368,265);
       banner(cast[id][0],261,408,30,gold,334,.5);
       banner(forms[id],696,408,32,mint,371,.5);
       c.save();c.globalCompositeOperation='screen';c.drawImage(im['plates/flash.png'],395,231,170,68);c.restore();
       type(benefit(id,3,true),480,442,paper,.5,876);
       keys([['E','Evolve'],['X','Keep current form']],493)
     }else{
       c.save();c.globalCompositeOperation='screen';
       c.globalAlpha=.58+.28*flash;c.drawImage(im['plates/sun.png'],125,-52,716,590);
       c.restore();
       portrait(a<.48?id:id+'Evo',480,395,500,324);
       c.save();c.globalCompositeOperation='screen';
       if(opening)for(let j=0;j<12;j++){
         const f=j*Math.PI/6,r=51+268*a;
         c.globalAlpha=flash*.81;c.drawImage(im['plates/flash.png'],437+r*Math.cos(f),225+r*.64*Math.sin(f),90,29)
       }
       c.globalAlpha=flash; c.drawImage(im['plates/sun.png'],-130,-212,1220,950);c.restore();
       type('EVOLUTION',480,32,gold,.5,520,6);
       if(a>.5){
         banner(name(id)+'   ·   '+forms[id],480,446,46,paper,834,.5);
         keys([['E','Return to Pets']],492)
       }
     }
   }
   function draw(){
     const id=who(),[species,trick,where]=cast[id],pet=p.pets[id],bonus=TrailGrowth.petBonus(p,id),rank=bonus?.rank||1;
     const t=api.reduced?0:age,art=bonus?.art||id;
     c.save();c.imageSmoothingEnabled=true;
     c.drawImage(im[['cutting','laneAfter','platform','laneAfter','homeAfter','redAfter'][index]],0,0,960,540);
     gradient(0,0,960,540,[[0,'#0909208c'],[.42,'#100b24ce'],[.58,'#080719f9'],[1,'#080719fa']],true);
     gradient(0,0,960,540,[[0,'#070719bb'],[.26,'#11092008'],[.74,'#06051922'],[1,'#08081aff']]);
     if(['evolve','reveal'].includes(mode)){
       evolution(id,t);c.restore();return
     }
     const pop=api.reduced?0:Math.max(0,1-t*5);
     portrait(art,220-pop*40,383,421,313);
     sweep(1,-126,61,488,79,-.036);headline('Pets',34,55,172,60,-.049);
     type(Object.keys(p.pets).length+' / '+ids.length,228,24,gold,0,135,2);
     banner(name(id),441,94,72,paper,278);
     type((bonus?.evolved?forms[id]:species).toUpperCase(),444,112,gold,0,401,3);
     if(p.companion===id){sweep(2,719,58,341,45,-.022);type('Traveling',766,45,ink,0,170,2)}
     const prose=(s,y,color=paper,width=479)=>wrap(s,width).forEach((l,i)=>type(l,445,y+i*22,color,0,width));
     if(mode==='browse'){
       banner(trick,443,188,37,mint,212);
       type(pet?(bonus.evolved?'Evolved':'Bond   '+rank+' / 3'):'Still in the wild',918,169,gold,1,221,2);
       prose(benefit(id,rank,bonus?.evolved),207);
       gradient(445,264,473,1,[[0,'#e7bf8f99'],[1,'#dbaa7711']],true);
       if(pet){
         type('6   Summon once per battle',446,282,gold,0,470,2);
         type(p.voyage>=9?'Q   '+(p.grants['post'+p.voyage]?'Mail found on this route':'Search at the start of this route'):'Q   Search for lost mail     '+count(p)+' / 5',446,312,mint,0,472);
         prose(rank===3?(bonus.evolved?'Fully evolved. Try a five-move game.':'R   Preview evolution into a '+forms[id]+'.'):'Play together or find lost mail to reach Bond 3 and evolve.',354);
       }else if(p.voyage>=9){prose(invitation(id),297,gold);prose('E   Invite '+name(id),365)}else{prose(where,297,gold);prose('Approach and press E to make friends.',365)}
       if(msg)prose(msg,421,mint);
       const opts=[['A D','Choose']];
       if(!pet&&p.voyage>=9)opts.push(['E','Invite']);
       if(pet){
         opts.push(['E','Travel'],['W','Play'],['S','Pet']);
         if(!bonus.evolved&&rank===3)opts.push(['R','Evolve'])
       }
       opts.push(['X','Back']);keys(opts,496)
     }else{
       const i=preview(),watching=mode==='watch';
       banner(watching?'Watch closely':'Your turn',442,184,37,mint,375);
       type('W   Leap     A   Left     S   Sit     D   Right',446,206,paper,0,473);
       const pose=watching?pattern[i]:move;
       for(let j=0;j<pattern.length;j++){
         const x=478+87*j,y=379,active=j===(watching?i:cursor);
         if(active)sweep(0,x-46,y+3,92,48,-.05);
         const reveal=api.reduced||j<cursor||watching&&i===j;
         banner(reveal?pattern[j]:'?',x,y+13,34,reveal?mint:gold,74,.5)
       }
       if(pose&&(watching||petting>0)){
         const jump=pose==='W'?(api.reduced?15:Math.sin(Math.min(1,(watching?age%.72:.55-petting)/.55)*Math.PI)*32):0;
         sprite(c,im,art,poses[pose][1],629,348-jump,1.28,pose==='A');
         banner(poses[pose][0],718,307,32,paper,186)
       }else sprite(c,im,art,4,681,348,1.28);
       prose(msg||(watching?'Remember the order.':'Repeat the moves with W A S D.'),431,mint);
       keys([['E','Watch again'],['X','Back']],496)
     }
     if(mode==='browse')ids.forEach((other,j)=>{
       const x=52+j*64;
       if(j===index)sweep(0,x-32,454,73,26,-.05);
       c.save();if(!p.pets[other]&&index!==j)c.globalAlpha=.56;
       sprite(c,im,TrailGrowth.petBonus(p,other)?.art||other,index===j&&petting?7:idle(t+j*.4),x,443,j===index?1:.82);
       type(name(other),x,448,other===p.companion?mint:paper,.5,62);c.restore()
     });
     c.restore()
   }
   return {open,key,state,draw,tick(dt){tick(dt);if(mode==='watch'&&preview()>=pattern.length){mode='copy';age=0;live('Your turn. E to watch again.')}}}
 }
 return {ids,name,hides,visit,search,menu,sprite,idle}
})();
