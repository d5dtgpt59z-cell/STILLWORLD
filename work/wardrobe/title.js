function choices(o){
 const {paper,gold,mint,gradient,sweep,type,headline,banner,keys}=MenuInk(c,im);
 if(o.kind==='choice'){
   // A lower third keeps the speaker and the room visible above the decision.
   gradient(0,0,960,540,[[0,'#07051a32'],[.42,'#07051a4c'],[.63,'#09061af5'],[1,'#070417']]);
   sweep(1,128,363,706,64,-.024);
   banner(o.title,480,363,29,paper,560,.5);
   o.choices.forEach((s,i)=>{
     const x=265+430*i,on=o.sel===i;
     if(on)sweep(0,x-209,433,442,74,-.035);
     headline(s,x,425,328,on?40:34,-.032,on,.5)
   });
   keys([['A D','Choose'],['E','Confirm']]);
   return
 }
 const mail=o.kind==='sort',art=mail?im.road_survey:im.works;
 const pics=mail?[[.323,.64],[.613,.45],[.846,.75]]:[[.365,.22],[.715,.59],[.86,.53]];
 // The three locations remain the clues. Cut each view from its original painting.
 gradient(0,0,960,540,[[0,'#08061cc4'],[.5,'#130b22ef'],[1,'#060414']]);
 sweep(1,-74,78,685,99,-.059);
 headline(o.title,45,72,478,59,-.052);
 type(mail?'Trace the mailbag’s path, starting with the first pickup.':'Call the forge, then the cart, then the mill.',47,117,paper,0,861,2);
 const w=mail?277:338,h=mail?146:178;
 for(let i=0;i<3;i++){
   const on=i===o.sel,x=45+i*294,y=on?159:168;
   const [u,v]=pics[i];
   c.save();c.imageSmoothingEnabled=true;
   c.beginPath();c.moveTo(x+14,y);c.lineTo(x+281,y-6);c.lineTo(x+265,y+137);c.lineTo(x,y+143);c.closePath();c.clip();
   c.drawImage(art,art.width*u-w/2,art.height*v-h/2,w,h,x,y-6,282,149);
   if(!on)box(c,x,y-6,282,149,'#0b072c60');
   c.restore();
   if(on)sweep(0,x-30,321,343,65,-.032);
   headline(o.choices[i],x+139,317,226,on?36:31,-.032,on,.5)
 }
 type(mail?'ROUTE':'SIGNALS',54,374,mint,0,125,2);
 for(let i=0;i<3;i++){
   const filled=i<o.steps.length,x=289+i*245;
   type(filled?o.choices[o.steps[i]]:'—',x,374,filled?gold:'#a49ab6',.5,214,2);
   if(i)bead(c,x-123,381)
 }
 gradient(46,407,868,1,[[0,'#9b7a4933'],[.44,'#dbb99192'],[1,'#9b7a4933']],true);
 type(o.error||(mail?'From the blue door to the tower, then down to the river.':'Sable’s notes     Mill  1      Cart  2      Forge  3'),480,433,o.error?'#ff9586':gold,.5,850);
 keys([['A D','Select'],['E','Confirm'],['X','Undo']])
}
function titlePage(end=false){
 const {paper,gold,mint,gradient,sweep,type,headline,banner,key,keys}=MenuInk(c,im);
 const t=media.matches?0:stageTime;
 if(prelude&&!end){
   c.drawImage(im['plates/town.png'],532,0,448,252,0,0,960,540);
   gradient(0,0,960,540,[[0,'#07062620'],[.31,'#08051b0a'],[.57,'#06041d93'],[.88,'#07051af9'],[1,'#060517']]);
   headline('Magnusoft',480,307,543,82,-.027,false,.5);
   sweep(1,282,419,403,73,-.043);
   key('E',386,401);headline('Begin',499,409,162,43,-.043,false,.5);
   keys([['O','Opening film'],['X','Chapter menu'],['F','Full screen']]);
   return
 }
 road.draw({id:'ridge'},t,t,!media.matches,true);
 gradient(0,0,960,540,[[0,'#08051de0'],[.32,'#12072155'],[.51,'#09072406'],[.66,'#07061a35'],[.8,'#08061bea'],[1,'#080515fc']]);
 gradient(0,0,566,540,[[0,'#09061ac4'],[.49,'#0a07197d'],[1,'#07061900']],true);
 type('MAGNUSOFT',480,20,gold,.5,330,5);
 c.drawImage(im['plates/name.png'],215,43,530,95);
 banner(end?'The Seventh Minute':'The road from Larkwell',480,167,25,paper,558,.5);
 if(end){
   sweep(1,-107,260,629,91,-.063);
   headline('End of Chapter I',40,250,397,53,-.054);
   banner('The road from Larkwell',43,310,26,gold,397);
   const rows=[['Bell Bridge',flags.bridgeWon?'Victory':'Passed quietly'],
     ['Copper Lift',flags.mineWon?'Victory':'Passed quietly'],
     ['Road victories',String(flags.fights||0)],['Time',timeText(elapsed)]];
   rows.forEach(([name,result],i)=>{
     type(name,44,337+i*32,paper);
     type(result,425,337+i*32,i<2?mint:gold,1)
   });
   keys([['E','Chapter Two'],['X','Title']]);return
 }
 if(overlay)return;
 const options=memory?['Continue','New game']:['Begin'];
 options.forEach((s,i)=>{
   const on=i===titleCursor,y=memory?224+91*i:274;
   if(on){
     sweep(1,-118,y+17,589,79,-.053);
     sweep(0,-96,y+6,553,86,-.046)
   }
   headline(s,44,y,306,on?50:42,-.046,on);
   if(memory&&!i)type(memory.stage==='end'?'To Chapter Two':places[route.indexOf(memory.stage)],46,262,gold,0,390,2)
 });
 // Number keys open independent journeys. Their saved chapter may have advanced.
 const chapters=['','','The Lantern Grove','The Sounding Line','The Long Rest','Lost Property','The Night Clerk','One Good Evening'];
 sweep(1,-64,383,342,52,-.038);
 headline('Chapters',45,377,183,34,-.037);
 for(let n=2;n<=7;n++){
   const save=slots[n],col=(n-2)%3,x=48+col*303,y=n<5?407:444;
   const at=save?Object.values(launches).indexOf(save.stage)+2:n;
   key(String(n),x,y);type(save?'Resume Chapter '+at:chapters[n],x+34,y+3,save?gold:paper,0,254)
 }
 gradient(32,481,896,1,[[0,'#dbb99165'],[1,'#dbb99120']],true);
 const hints=[['E','Confirm'],['H','Pause']];
 if(memory)hints.unshift(['W S','Select']);
 if(!media.matches)hints.push(['O','Opening film']);
 hints.push(['F','Full screen']);keys(hints)
}
