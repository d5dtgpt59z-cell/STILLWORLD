const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'),paint=BellPaint(c);
c.imageSmoothingEnabled=false;
let world, f;
function render(id,verb){
  const s={team:['venn','sable','pip'].map((id,i)=>({id,i,hp:99})),result:null,actor:0,id,ending:0};
  const mine=id==='mine';
  s.enemies=(mine?['slag','whistle']:['keeper']).map((id,i)=>({id,i,hp:100,max:100,turn:0,phase:1,time:.23,mark:0,intent:{key:mine?(i===0?'coals':'shift'):'fist',target:0}}));
  s.boss=s.enemies[0];
  s.intent=s.boss.intent;
  f={s,foe:null,target:null,time:1,motion:true};
  world=BellScene(c,im,paint);
  function attack(key,actor,foe,age,target=0,imp=actor<0?.6:.48){
    s.actor=-1;
    const a=s.action={key,actor,foe,target,age,duration:actor<0?1.28:1.03,impact:imp,hit:age>=imp,intent:{key,target}};
    if(a.hit){
      world.emit('impact',a,s);
      if(key==='attack'||key==='map'){
        world.emit('damage',{foe,target:-1,damage:134,marked:key==='map'},s);
        if(key==='map'){s.enemies[foe].mark=3;world.emit('status',{foe,target:-1,label:'Exposed ×3'},s);}
      }
    }
    return a;
  }
  switch(verb){
   case 'ready':break;
   case 'charge':attack(mine?'coals':'crush',-1,0,.53);break;
   case 'survey':attack('map',1,mine?1:0,.39);break;
   case 'prep':attack('map',1,mine?1:0,.54);world.update(.06);break;
   case 'aim': f.foe=0;s.enemies[0].mark=3;break;
   case 'seek': f.foe=mine?1:0;s.enemies[f.foe].mark=2;break;
   case 'fist':attack(mine?'coals':'fist',-1,0,.61);world.emit('damage',{target:0,damage:75},s);world.update(.04);break;
   case 'strike':attack(mine?'shriek':'crush',-1,mine?1:0,.54,1);break;
   case 'leap':attack('attack',0,mine?1:0,.35);break;
   case 'land':attack('attack',0,mine?1:0,.535);world.update(.055);break;
   case 'guard':attack('guard',1,0,.39,1,.36);s.team[1].guard=true;world.emit('status',{label:'Guard',target:1},s);break;
   case 'tonic':attack('tonic',2,0,.555,0);world.emit('heal',{target:0,amount:105},s);world.update(.075);break;
   case 'toll':attack(mine?'shift':'toll',-1,mine?1:0,.49,-1);break;
   case 'return':attack(mine?'coals':'fist',-1,0,.86,0).returnType='relay';world.emit('block',{target:0},s);world.update(.26);break;
   case 'relay':{
     const a=attack(mine?'coals':'crush',-1,0,1.14);
     a.returnType='relay';a.returned=true;world.emit('response',a,s);world.emit('damage',{target:-1,foe:0,damage:243,marked:true},s);world.update(.03);
     break
   }
   case 'mail':attack('attack',2,0,.34);break;
   case 'redirect':attack('redirect',2,0,.28,2);break;
   case 'dead':attack('attack',0,0,.82);s.enemies[0].hp=0;world.emit('damage',{down:true,damage:32,foe:0,target:-1},s);world.update(.34);break;
   case 'warned':s.boss.time=.85;s.boss.intent.warned=true;break;
   case 'phase':s.boss.phase=2;attack('phase',-2,0,.32,-1);world.emit('phase',{},s);world.update(.32);break;
   case 'reduced':f.motion=false;attack('map',1,mine?1:0,.54);break;
  }
  run(1);
}
function run(i){f.time=1+i/60;world.scene(f);if(false){c.fillStyle='#0e1329';c.fillRect(0,0,350,104);c.fillRect(640,0,320,104);c.fillRect(0,384,960,156)}}
