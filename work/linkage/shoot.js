([id,team])=>{
 const extra={starIron:'coffin',ring_veil:'parasol',ring_pall:'coffin',ring_glass:'ray',crownDeep:'coffin',tidePet:'ray',emberPet:'parasol',watchLight:'ray'};
 const k=extra[id]||id,im=review;
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const bonuses=team.map(hero=>({hero,hp:200,power:id==='archive'?58:8}));
 bonuses.chapter=({bridge:1,stoker:1,mine:1,warden:2,tidebell:3,chorus:4,winch:5,clerk:6,governor:7,postmaster:8,leviathan:9,briar:10,diver:11,conductor:12,bailiff:13,sentinel:14,archive:15})[id]||12;
 if(extra[id])bonuses.roam={kind:k,roam:true,level:28,target:28,watch:id==='watchLight',trial:id==='watchLight'?null:id};
 const scene=BellScene(c,im,BellPaint(c),k,null,bonuses.chapter,3);
 const game=BellBattle('active',(e,d,s)=>scene.emit(e,d,s),k,bonuses),s=game.s;
 let now=0,actions=0;
 function draw(motion=true){
   scene.scene({s,time:now,motion,foe:null,selected:0,mode:'active',id:k,commands:game.list(),copper:k==='stoker',grove:k==='warden'});
   return canvas.toDataURL('image/jpeg',.985).split(',')[1]
 }
 window.nextAction=()=>{
   let pics=[],key,actor,phase,impact;
   for(let j=0;j<2200;j++){
     if(game.canAct()){
       let i=actions++%3===1?1:0;
       if(game.list()[i].disabled)i=0;
       if(!game.choose(i,game.available(i)[0]))game.choose(0,0)
     }
     if(s.freeze<=0)scene.update(1/24);
     game.tick(1/24);now+=1/24;
     const a=s.action;
     if(!a||s.result){if(pics.length||s.result)break;continue}
     if(a.actor===-1&&a.foe!==0)continue;
     if(!pics.length){actor=a.actor;phase=s.boss.phase;key=a.key}
     if(actor!==a.actor||a.key!==key)break;
     if(a.age>=a.impact&&impact==null)impact=pics.length;
     pics.push(draw());
   }
   return {pics,key,actor,phase,impact}
 };
 draw(false);return draw()
}
