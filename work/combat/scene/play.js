const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'),paint=BellPaint(c);
c.imageSmoothingEnabled=false;
let world,hud,view,battle,record,clock;
function boot(id){
 clock=0;
 world=BellScene(c,im,paint);hud=BellHUD(c,im,paint);
 record=[];battle=BellBattle('wait',(e,d,s)=>{world.emit(e,d,s);record.push([e,d])},id);
 view={s:battle.s,time:0,motion:true,selected:0,target:null,foe:null,commands:battle.list(),id}
}
function frame(n,cmd){
 const s=battle.s;
 if(n===0){view.foe=cmd;view.commands=battle.list(s.actor,cmd);world.scene(view);hud.draw(view);return}
 view.foe=null;record=[];
 if(cmd&&battle.canAct()){
  const x=battle.choose(...cmd);if(!x)throw new Error(JSON.stringify([s,cmd]));
 }
 for(let i=0; i<n; i++){
  const dt=s.freeze>0?0:1/60;
  world.update(dt);battle.tick(1/60);clock+=dt;view.time=clock;
 }
 view.commands=battle.list();
 world.scene(view);hud.draw(view);
 return {state:s,events:record};
}
