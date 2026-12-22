 const trials={starIron:['coffin','The Brass Sexton'],ring_veil:['parasol','Veil'],ring_pall:['coffin','Pall'],ring_glass:['ray','Glass'],crownDeep:['coffin','Foundry crown'],tidePet:['ray','Salt Cathedral'],emberPet:['parasol','Hollow Mile'],watchLight:['ray','Last Watch']};
 for(const [key,[id,title]] of Object.entries(trials)) add(14,'Trials',title,()=>capture(()=>{
   const team=[0,1,2].map(hero=>({hero}));team.chapter=14;team.roam={kind:id,roam:true,level:28,target:28,watch:key==='watchLight',trial:key==='watchLight'?null:key};
   const game=BellBattle('wait',()=>{},id,team);
   BellScene(c,im,BellPaint(c),id,null,14,3).scene({s:game.s,time:0,motion:false,foe:null,selected:0,mode:'wait',id,commands:game.list()})
 }))
