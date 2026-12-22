// Sight lines here follow Pip. The projection of the distant clock
// stays still even when a light moves behind the glass.
window.ReturnView=function(api,p,b,n,rooms){
 const {c,im}=api;
 const {paper,gold,mint,gradient,headline,type,banner,keys,sweep}=MenuInk(c,im);
 const {sin,cos,round,abs}=Math;
 const petStop=()=>rooms[b.room].stops.filter(([id])=>PostPets.ids.includes(id)&&!p.pets[id]);
 let faceLeft=false;
 function people(room,cast,t,near){
   if(room==='home'&&['rInside','rName','rTogether'].includes(api.lineKey)){
     // Pip meets Venn on the threshold. Leave space for the chosen pet.
     Object.assign(cast[0],JourneyCast.actor(2,755,641,'E',t));
     Object.assign(cast[1],JourneyCast.actor(0,908,636,'W',t));
     const pet=cast.find(p=>p.animal);
     if(pet)Object.assign(pet,{x:648,y:673,dir:'E'})
   }
   for(const pt of petStop()){
     const [animal,x,y]=pt;
     cast.push({animal,x:x+28,y:y-31,wild:true,hot:near?.id===animal,dir:'S'})
   }

 }
 function drawPet(actor,t){
   const {animal:id,walking,dir,wild,hot}=actor;
   if(!wild&&(dir==='W'||dir==='E'))faceLeft=dir==='W';
   const sniff=!wild&&b.scent===b.room;
   const f=wild?(hot?7:PostPets.idle(t)):walking?(sniff?13:Math.floor(actor.stride*2)%4):
     sniff?[9,9,12,12,14,15][Math.floor(t*3)%6]:PostPets.idle(t+.25);
   const pet=TrailGrowth.petBonus(p,id);
   PostPets.sprite(c,im,pet?.art||id,f,0,walking&&id==='loft'?-10-6*abs(sin(t*9)):0,
     pet?.evolved?1.08:id==='loft'?.8:.86,!wild&&faceLeft&&(walking||f===9||f===12))
 }
 function light(room,t,shine,lamp){
   const glow=sin(t*2.9);
   if(room==='red')shine(973,357,126,'#ffaa47');
   if(room==='cutting'){
     shine(1536,200,81+glow*11,b.safe?'#ff5b35':'#b7ff6f');
     shine(310,226,128,'#ff9642');
     for(const x of [676,1013])shine(x,613,96,'#ffc771')
   }
   if(room==='lane'){
     shine(898,184,88+glow*9,'#ff9a33');
     shine(1181,459,75,'#ff963e')
   }
   if(room==='home'){
     shine(334,330,142+sin(t*4.25)*16,'#ff9040');
     shine(916,163,212,'#747cfa')
   }
   if(room==='platform'){
     for(const x of [84,1588])shine(x,227,138+glow*11,'#ffc467');
     shine(390,335,106,'#ff9542');
     // The locomotive starts to breathe once the seal breaks.
     if(p.clears.postmaster||b.completed)for(let j=0;j<4;j++){
       const u=((t+j*1.2)%4.8)/4.8;
       c.save();c.globalCompositeOperation='screen';c.globalAlpha=.43*sin(Math.PI*u);
       c.drawImage(im['plates/smoke.png'],700+u*90,98-u*190,141+u*110,126+u*85);c.restore()
     }
   }
   const [x,y]=PostPets.hides[room];
   if(b.scent===room){
     c.save();c.globalCompositeOperation='screen';c.globalAlpha=.76;
     c.drawImage(im['plates/flash.png'],x-62,y-20,124,43);c.restore()
   }
 }
 function slate(t,done){
   c.save();c.imageSmoothingEnabled=true;
   const delta=api.reduced?0:sin(.32*t)*12;
   c.drawImage(done?im.platform:im.redAfter,-157+delta,done?-85:-132,1290,726);
   gradient(0,0,960,540,[[0,'#06041ade'],[.44,'#0d09133b'],[.72,'#080823c9'],[1,'#07051afc']]);
   type(done?'END OF CHAPTER VIII':'CHAPTER EIGHT',47,39,gold,0,648,4);
   banner(StillCampaign.chapters[7].title,44,131,73,paper,878);
   if(done){
     type(TrailGrowth.summary(p),51,326,gold,0,812);
     type('Six letters remain.',51,368,mint,0,690,3);
     banner('Next stop, Pilgrim Sound',50,439,44,paper,824);
     keys([['E','Chapter IX'],['R','Revisit'],['X','Title']],490)
   }
   c.restore()
 }
 return {rooms,people,drawPet,light,
   camera(room){
     if(room==='home'&&['rInside','rName','rTogether'].includes(api.lineKey))return JourneyCast.frame(831,607,.9)
   },
   controls:()=>p.companion?'C   Pets     Q   Search     H   Pause':'C   Pets     K   Party     H   Pause',
   intro(t){if(api.lineKey!=='rStart')return false;slate(t,false);return true},
   overlay(){},finish(t){slate(t,true)}}
};
