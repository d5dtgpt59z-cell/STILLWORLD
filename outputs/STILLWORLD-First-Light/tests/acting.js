// Native-speed hero close-ups. Scenes are sampled without the command HUD.
// Every state is reached by issuing regular battle commands. Only waits
// between actions are shortened by the edit, never the characters' clocks.
async function acting({endpoint,w,h,batch}){
  const stage=document.createElement('canvas');
  stage.width=960;stage.height=540;
  const c=stage.getContext('2d',{alpha:false,willReadFrequently:true});
  c.imageSmoothingEnabled=false;
  const im={};
  await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
    if(/^(road_|room|district|works|bay|map|sea|.*Field)/.test(key))return;
    const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
  }));
  const fps=60,dt=1/fps,rows=[],sounds=[],buffers=[],paint=BellPaint(c);
  let count=0,id,scene,game,s,t=0,live=false;
  async function flush(){
    if(!buffers.length)return;
    const res=await fetch(endpoint,{method:'POST',body:new Blob(buffers)});
    if(!res.ok)throw Error('Frame transfer failed');buffers.length=0
  }
  function reset(place){
    live=false;id=place;t=0;
    scene=BellScene(c,im,paint);
    game=BellBattle('wait',(kind,data,state)=>{
      scene.emit(kind,data,state);
      if(live)sounds.push([count/fps,kind,structuredClone(data),id])
    },id);
    s=game.s;sounds.push([count/fps,'reset',{},id])
  }
  function tick(){
    if(s.freeze<=0)scene.update(dt);
    game.tick(dt);t+=dt
  }
  function choose(index,target){
    if(!game.choose(index,target))throw Error('Command rejected in '+id+' on frame '+count)
  }
  function seek(test,relay=false){
    live=false;
    for(let n=0;n<10000;n++){
      if(test())return;
      if(s.result)break;
      if(game.canAct()){
        const sel=game.list();
        if(relay&&s.threat?.area&&s.actor!==0&&!sel[2].disabled)choose(2);
        else if(relay&&!sel[1].disabled)choose(1,0);
        else choose(0,0)
      }
      tick()
    }
    throw Error('Missed cut in '+id+': '+test)
  }
  // Use the same camera curve for both productions. A lead on the windup
  // keeps Venn's hand visible when he flies at the airborne Tinwhistle.
  function sample(){
    const f={s,time:t,motion:true,mode:'wait',paused:false,selected:0,
      target:null,foe:null,commands:game.list(),note:'',mute:false};
    c.save();scene.scene(f);c.restore();
    const a=s.action;
    let x=960-w,y=384-h;
    if((a?.actor===0&&a.key==='attack')||a?.returnType==='relay'){
      const air=id==='mine'&&a.foe===1;
      const q=a.age-a.impact-(a.returnType==='relay'?.51:0);
      const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
      const u=ease((q+.42)/.403)-ease((q-.056)/.395);
      x=Math.round(x+((air?6:158)-x)*u);
      if(air)y=Math.round(y-49*u)
    }
    buffers.push(c.getImageData(x,y,w,h).data);
  }
  async function film(title,length,perform){
    const from=count;live=true;
    if(s.action?.actor===-1&&s.action.age<dt)sounds.push([count/fps,'begin',structuredClone(s.action),id]);
    for(let frame=0;frame<length;frame++){
      if(perform)perform(frame);
      tick();sample();count++;
      if(buffers.length===batch)await flush()
    }
    rows.push([id,title,from,count,s.team.map(p=>p.hp),s.boss.hp])
  }
  reset('mine');
  await film('Ready',132);
  await film('Rush',115,i=>{if(!i)choose(0,1)});
  seek(()=>game.canAct()&&s.actor===1);
  await film('North Star',99,i=>{if(i===9)choose(0,0)});
  seek(()=>game.canAct()&&s.actor===2);
  await film('Express',90,i=>{if(i===9)choose(0,1)});

  reset('ray');
  await film('Guard',100,i=>{if(i===15)choose(2)});
  seek(()=>s.action?.key==='refract');
  await film('Refraction',117);

  reset('bridge');
  seek(()=>s.action?.key==='toll'&&s.team[0].hp===36);
  await film('Last Toll',121);
  if(s.team[0].hp!==0||s.actor!==1)throw Error('Expected Sable to be ready');
  await film('Revival',112,i=>{if(i===6)choose(3,0)});
  if(!s.team[0].hp)throw Error('Venn did not revive');

  reset('bridge');
  await film('Counter',92,i=>{if(i===12)choose(1)});
  seek(()=>game.canAct()&&s.actor===1,true);
  await film('Survey',113,i=>{if(i===10)choose(1,0)});
  seek(()=>game.canAct()&&s.actor===2,true);
  await film('Redirect',116,i=>{if(i===9)choose(1)});
  if(s.action?.key!=='fist')seek(()=>s.action?.key==='fist',true);
  await film('Relay',143);
  if(s.best!==243||s.relays!==1)throw Error('Relay missed');
  seek(()=>s.action?.key==='crush'&&s.boss.hp===139,true);
  await film('Victory',290);
  if(s.result!=='win'||s.ending<2.4)throw Error('No victory pose');
  await flush();return {count,rows,sounds}
}
