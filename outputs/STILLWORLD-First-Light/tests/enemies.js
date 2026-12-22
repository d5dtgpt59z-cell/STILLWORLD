// 60 fps, command-driven battle footage. Trim pauses between shots, then
// capture every consecutive frame of the actual enemy movement and freeze.
async function enemies({endpoint,w,h,batch}){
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
    if(!res.ok)throw Error('Frame transfer failed');
    buffers.length=0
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
        const sel=game.list(),foe=s.enemies.findIndex(e=>e.hp);
        // Guard on the approach to area and support moves so no damage
        // number from a cut-away attack is hanging in the opening frame.
        if(!relay&&s.actor===2&&!sel[2].disabled&&(s.intent.area||s.intent.key==='shift'))choose(2);
        else if(relay&&s.threat?.area&&s.actor!==0&&!sel[2].disabled)choose(2);
        else if(relay&&!sel[1].disabled)choose(1,foe);
        else choose(0,foe)
      }
      tick()
    }
    throw Error('Missed cut in '+id+': '+test)
  }
  function sample(){
    const f={s,time:t,motion:true,mode:'wait',paused:false,selected:0,
      target:null,foe:null,commands:game.list(),note:'',mute:false};
    c.save();scene.scene(f);c.restore();
    // Lead the big charges a few frames each way, keeping both cuts on
    // the same curve even if the new animation changes its root motion.
    const a=s.action;
    let left=0;
    if(a?.actor===-1&&(a.key==='coals'||a.key==='march')){
      const q=a.age-a.impact;
      const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
      const u=ease((q+.358)/.376)-ease((q-.045)/.421);
      const target=[574,708,857][a.intent.target];
      left=Math.round((target-392)*u)
    }
    buffers.push(c.getImageData(left,0,w,h).data);
  }
  async function film(title,length,perform){
    const from=count;live=true;
    // On an edit into a windup, re-queue the first sound in this shot.
    if(s.action?.actor===-1&&s.action.age<dt)sounds.push([count/fps,'begin',structuredClone(s.action),id]);
    if(s.action?.actor===-2&&s.action.age<dt)sounds.push([count/fps,'phase',{},id]);
    for(let frame=0;frame<length;frame++){
      if(perform)perform(frame);
      tick();sample();count++;
      if(buffers.length===batch)await flush()
    }
    rows.push([id,title,from,count,s.team.map(p=>p.hp),s.enemies.map(e=>e.hp),s.boss.phase])
  }
  reset('bridge');
  await film('Keeper at rest',126);
  await film('Recoil',85,i=>{if(!i)choose(0,0)});
  seek(()=>s.action?.key==='fist');
  await film('Stone Fist',106);
  seek(()=>s.action?.key==='crush');
  await film('Hammerfall',103);
  seek(()=>s.action?.key==='toll');
  await film('Last Toll',108);

  reset('mine');
  await film('Tinwhistle and Slagback',75);
  seek(()=>s.action?.key==='shift');
  await film('Shift Change and Hot Coals',184);
  seek(()=>s.action?.key==='shriek');
  await film('Shriek',94);

  reset('parasol');
  await film('Veilcap',58);
  seek(()=>s.action?.key==='curtain');
  await film('Curtain Call',99);

  reset('coffin');
  await film('Pallbear',57);
  seek(()=>s.action?.key==='march');
  await film('Procession',111);

  reset('ray');
  await film('Glass Ray',62);
  seek(()=>s.action?.key==='refract');
  await film('Refraction',102);
  seek(()=>s.action?.key==='glare'&&s.boss.turn===2);
  await film('Red Glare',98);

  reset('bridge');
  seek(()=>s.action?.key==='toll'&&s.boss.hp===766,true);
  await film('Last Toll and counter',116);
  seek(()=>s.action?.key==='phase',true);
  await film('The bell quickens',188);
  if(s.boss.phase!==2)throw Error('Phase transition missed');
  seek(()=>s.action?.key==='fist'&&s.boss.phase===2,true);
  await film('Stone Fist in phase two',126);
  seek(()=>s.action?.key==='crush'&&s.boss.hp===139,true);
  await film('Keeper falls',151);
  if(s.result!=='win')throw Error('Keeper still standing');
  await flush();
  for(const key of ['fist','crush','toll','shift','coals','shriek','curtain','march','refract','glare']){
    if(!sounds.some(([,kind,d])=>kind==='impact'&&d.key===key))throw Error('Missed '+key)
  }
  return {count,rows,sounds}
}
