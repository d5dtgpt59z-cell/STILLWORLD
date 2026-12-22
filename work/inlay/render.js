()=>{
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
 const c=canvas.getContext('2d'),im=review;
 const pages=[],miss=[],{rooms,patrols,guardians,quests}=BellBattle.rules;
 const early={bridge:1,mine:1,stoker:1,grove:2,warden:2,latch:3,tidebell:3,echo:4,chorus:4,trawl:5,winch:5,watch:6,clerk:6,escort:7,governor:7,postmaster:8,leviathan:9,briar:10,diver:11,conductor:12,bailiff:13,sentinel:14,archive:15};
 const api={c,im,keys:new Set(),flag:k=>k==='broken'&&chapter>=8,crew:()=>[0,1,2,3,4,5,6,7],zoom:0,reduced:true,age:0};
 let chapter=1;
 const native=id=>StillTiles.frame(im,id)??im[id];
 function add(n,group,title,fn){
   pages.push({n,group,title,fn})
 }
 for(const b of [false,true])add(b?8:1,'World',b?'After the break':'Before the break',()=>TideWorld.make({},b).pic)
 for(const [num,map] of Object.entries(FieldAtlas)){
   const n=+num,id='path'+num;
   add(n,'Routes',map.name,()=>{const {width,height}=native(id);return LocalSurvey.build(api,id,{field:map,name:map.name,unit:2},width,height)})
 }
 for(let n=2;n<=16;n++){
   const places=n===2?GrovePlaces:(n===3?SoundingLine:n===4?LongRest:Crossings[n]).rooms;
   for(const [id,plan] of Object.entries(places)){
     if(!plan.mobs?.length&&!plan.boss&&!(n===2&&['grove','hall','vault'].includes(id)))continue;
     add(n,'Locations',plan.name||id,()=>{const {width,height}=native(plan.art);return LocalSurvey.build(api,id,plan,width,height)})
   }
 }
 const capture=fn=>{
   const build=LocalSurvey.build;let pic;
   LocalSurvey.build=(...args)=>pic=build(...args);
   try{fn()}catch(e){if(!pic)throw e}finally{LocalSurvey.build=build}
   return pic
 };
 add(1,'Routes','The post and mill roads',()=>capture(()=>Journey(api,'east')))
 for(const id of ['bridge','mine'])add(1,'Locations',id==='mine'?'The mine':'Bell Bridge',()=>capture(()=>FieldScene(c,im,BellPaint(c),id,true)))
 for(const id of ['vault','pit','well','nest','loft','relay']){
   const instance=PostalDepths(api,{chapter:14,who:'venn'},()=>{},{id});
   add(14,'Depths',instance.place(),()=>{instance.draw(true);return canvas})
 }
 for(const id of Object.keys(rooms)){
   const boss=guardians[id]||quests[id],n=early[id]||patrols[id]?.chapter||boss?.chapter||1;
   add(n,'Battles',boss?.name||FieldAtlas[patrols[id]?.chapter]?.name||id,()=>capture(()=>{
     const scene=BellScene(c,im,BellPaint(c),id,null,n,3),team=[0,1,2].map(hero=>({hero}));team.chapter=n;
     const game=BellBattle('wait',()=>{},id,team);
     scene.scene({s:game.s,time:0,motion:false,foe:null,selected:0,mode:'wait',id,commands:game.list(),copper:id==='stoker',grove:id==='warden'})
   }))
 }
 const trials={starIron:['coffin','The Brass Sexton'],ring_veil:['parasol','Veil'],ring_pall:['coffin','Pall'],ring_glass:['ray','Glass'],crownDeep:['coffin','Foundry crown'],tidePet:['ray','Salt Cathedral'],emberPet:['parasol','Hollow Mile'],watchLight:['ray','Last Watch']};
 for(const [key,[id,title]] of Object.entries(trials)) add(14,'Trials',title,()=>capture(()=>{
   const team=[0,1,2].map(hero=>({hero}));team.chapter=14;team.roam={kind:id,roam:true,level:28,target:28,watch:key==='watchLight',trial:key==='watchLight'?null:key};
   const game=BellBattle('wait',()=>{},id,team);
   BellScene(c,im,BellPaint(c),id,null,14,3).scene({s:game.s,time:0,motion:false,foe:null,selected:0,mode:'wait',id,commands:game.list()})
 }))
 window.getArt=i=>{let page=pages[i];chapter=page.n;const el=page.fn();return [el.width,el.height,el.toDataURL('image/png').split(',')[1]]}
 return pages.map(({n,group,title})=>({n,group,title}))
}
