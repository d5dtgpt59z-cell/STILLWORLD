// Replay actual commands, then cut on the action boundaries. Never change
// hit points, team membership, clock rates or turn order to make a shot.
async function highlights(opt){
 const c=document.querySelector('canvas').getContext('2d',{alpha:false,willReadFrequently:true});
 c.imageSmoothingEnabled=false;
 const im={};
 await Promise.all(Object.entries(ArtFiles).map(async([k,src])=>{
   if(/^(road_|room|district|works|bay|map|sea|.*Field)/.test(k))return;
   const b=new Image();b.src=src;await b.decode();im[k]=b
 }));
 const P=BellPaint(c),hud=BellHUD(c,im,P),fps=60,dt=1/fps,rows=[],sounds=[],buffers=[];
 let count=0,id,s,stage,game,t=0,live=false,motion=true;
 async function flush(){
    if(!buffers.length)return;
    const reply=await fetch(opt.endpoint,{method:'POST',body:new Blob(buffers)});
    if(!reply.ok)throw Error('Frame transfer failed');buffers.length=0
 }
 function reset(place){
   id=place;stage=BellScene(c,im,P);t=0;
   game=BellBattle('wait',(e,a,state)=>{
     stage.emit(e,a,state);
     if(live)sounds.push([count/fps,e,structuredClone(a),id])
   },id);
   s=game.s
 }
 function tick(){
    if(s.freeze<=0)stage.update(dt);
    game.tick(dt);t+=dt
 }
 function decide(policy){
   const e=s.enemies.find(b=>b.hp),j=e.i,actor=s.actor,can=k=>!game.list()[k].disabled;
   if(policy==='relay'){
      if(s.threat?.area&&actor!==0&&can(2))return [2];
      if(can(1))return [1,j]
   }
   if(policy==='guard'&&actor===0&&can(2))return [2];
   if(policy==='mail'&&actor===2&&can(1))return [1];
   return [0,j]
 }
 function seek(test,policy='hit'){
   for(let i=0;i<12000;i++){
     if(test())return;
     if(s.result)break;
     if(game.canAct()&&!game.choose(...decide(policy)))throw Error('Command rejected');
     tick()
   }
   throw Error('Missing '+id+' '+test)
 }
 function draw(choice=0){
   const f={s,time:t,motion,mode:'wait',paused:false,selected:choice,target:null,foe:null,commands:game.list(),note:'',mute:false};
   c.save();stage.scene(f);hud.draw(f);c.restore()
 }
 // Place, cue, pre-roll commands, command (or null for a monster), frame count.
 const shots=[
   ['bridge','Counter','relay',[1],66],
   ['bridge','Survey','relay',[1,0],84],
   ['bridge','Redirect','relay',[1],74],
   ['bridge','fist','relay',null,132],
   ['mine','Rush','hit',[0,1],77],
   ['mine','North Star','hit',[0,0],72],
   ['mine','Express','hit',[0,1],76],
   ['mine','shift','hit',null,82],
   ['mine','coals','hit',null,90],
   ['coffin','march','guard',null,90],
   ['parasol','curtain','mail',null,124],
   ['ray','refract','hit',null,90],
   ['ray','Tonic','hit',[3,1],80],
   ['bridge','crush','hit',null,87],
   ['bridge','toll','hit',null,91],
   ['bridge','phase','relay',null,103],
   ['bridge','Finish','relay',null,154]
 ];
 for(const [index,[name,title,policy,cmd,duration]] of shots.entries()){
   if(opt.which&&!opt.which.includes(index))continue;
   live=false;reset(name);
   const who={Counter:0,Survey:1,Redirect:2,Rush:0,'North Star':1,Express:2};
   if(cmd)seek(()=>game.canAct()&&(title==='Tonic'?s.team[1].hp<175:s.actor===who[title]),policy);
   else if(title==='Finish')seek(()=>s.boss.hp===139&&s.action?.key==='crush',policy);
   else seek(()=>s.action?.key===title,policy);
   const prev=count;
   if(!index||rows.at(-1)?.[0]!==name)sounds.push([count/fps,'reset',{},name]);
   live=true;
   if(!cmd&&s.action)sounds.push([count/fps,title==='phase'?'phase':'begin',structuredClone(s.action),name]);
   const cue=cmd;
   for(let frame=0;frame<duration;frame++){
     if(cue&&frame===10&&!game.choose(...cue))throw Error(title+' failed '+s.actor);
     tick();
     if(!opt.preview||opt.preview.includes(frame)){
       draw(cue?.[0]??0);
       buffers.push(c.getImageData(0,0,960,540).data);
       if(buffers.length===6)await flush()
     }
     count++
   }
   rows.push([name,title,prev,count,s.boss.hp]);
 }
 await flush();return {count,rows,sounds}
}
