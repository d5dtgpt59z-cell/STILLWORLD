// A visit borrows the party, movement and camera from the campaign. Everything
// the player changes here stays with this visit, including a half-finished trial.
window.QuestPlace = function(api,p,i,record,callbacks) {
 'use strict';
 const {c,im}=api,{sin,cos,PI,hypot,min,max,round}=Math;
 const id='vow'+i, bossName=BellBattle.rules.quests[id].name;
 // Coordinates are the original paintings' native pixels. Each point has a
 // pair for the actor's feet and a second pair for the highlight on the art.
 const plans=[
   {
     name:'West Mill',art:'works',scale:1.17,spawn:[830,762],
     bounds:[[714,935],[708,816],[564,778],[346,762],[274,684],[362,636],[520,612],[566,536],[532,480],[654,472],[686,536],[744,543],[838,486],[924,495],[1044,550],[1192,570],[1323,617],[1287,709],[1128,773],[951,811],[958,935]],
     trail:[612,503,605,354,'Read the bench marks','Dad marked the middle of the grip at five inches.'],
     tool:[1162,592,1284,442,'Take the brass rule','The two grip stops were four inches apart.'],
     trial:[459,643,405,574,'Fit the short handle'],
     boss:[845,609,448],exit:[831,893],tint:'#38113c3d',glow:'#ffb459'
   },{
     name:'Chalk Head',...terrain(Crossings[9].rooms.pilgrim),scale:1.16,spawn:[835,774],
     trail:[1360,430,1429,164,'Read the pilot’s bell','The first bearing is north, then east along the ledge.'],
     tool:[338,448,315,281,'Borrow a pencil','Three chalk marks survive. Cross each one on the way to the landing.'],
     trial:[851,458,852,320,'Trace the lost path'],
     boss:[1026,675,496],exit:[836,904],tint:'#10335d38',glow:'#baf9ff'
   },{
     name:'Parcel Loft',...terrain(GrovePlaces.office),scale:1.52,spawn:[832,700],
     trail:[1300,542,1499,438,'Check the pigeonholes','Pip’s first card cost twelve pence. One penny is still due.'],
     tool:[330,518,159,374,'Collect the loose stamps','The corner has room for exactly three stamps.'],
     trial:[831,496,825,302,'Stamp the card'],
     boss:[837,681,446],exit:[830,850],tint:'#3e1b1240',glow:'#ffbd65'
   },{
     name:'Wick Orchard',...terrain(GrovePlaces.grove),scale:1.16,spawn:[839,735],
     trail:[1358,418,1441,268,'Open the paint box','Among the five lamps, only the middle one has no name.'],
     tool:[828,250,736,113,'Take a wick from the arch','Touching a wick also changes the two beside it. The ends meet.'],
     trial:[616,520,471,468,'Light the blank lamp'],
     boss:[973,536,466],exit:[836,886],tint:'#08164740',glow:'#ffad53'
   },{
     name:'Old Pump House',...terrain(SoundRooms.works3),spawn:[837,720],
     trail:[350,530,222,432,'Inspect the west drive','The left wrench turns the outside wheel two teeth at a time.'],
     tool:[1344,508,1490,431,'Find the spare wrench','The right wrench turns one tooth. It drives the middle wheel backward.'],
     trial:[838,430,840,203,'Stop the pump'],
     boss:[833,620,483],exit:[836,891],tint:'#051d3535',glow:'#62f8dd'
   },{
     name:'West Choir',...terrain(AbbeyRooms.choir),spawn:[834,740],
     trail:[1370,523,1544,344,'Read the penciled score','Two notes rise from low to high. Two fall from middle to low.'],
     tool:[301,522,193,401,'Ease the bellows','Beat three is a rest. Let the last note fade.'],
     trial:[835,463,834,314,'Play the lost measure'],
     boss:[852,659,468],exit:[835,888],tint:'#29105138',glow:'#e2b6ff'
   },{
     name:'Tide Store',...terrain(CrossingRooms[5].dock),spawn:[832,722],
     trail:[458,709,307,724,'Read the dock marks','The coat lies under two crates. The cargo goes on the right.'],
     tool:[1234,423,1264,227,'Unhook the sling','The sling takes one crate at a time. Keep the heavy one underneath.'],
     trial:[422,413,385,241,'Work the cargo winch'],
     boss:[849,584,433],exit:[831,874],tint:'#31235649',glow:'#ffe380'
   },{
     name:'Carbon Room',...terrain(CrossingRooms[6].hall),spawn:[840,750],
     trail:[320,546,169,203,'Inspect the carbon copy','The clerk’s mark rises twice, then loops to the right twice.'],
     tool:[1400,544,1472,219,'Take the black glove','The pen can rise, dip and loop. Four strokes make a signature.'],
     trial:[1120,522,1166,344,'Sign the clean sheet'],
     boss:[806,652,472],exit:[832,886],tint:'#0b162c4d',glow:'#9ff0fe'
   }
 ];
 function terrain(room) {
   const {art,bounds,holes,spawn,scale}=room;
   return {art,bounds,holes,spawn,scale};
 }
 const plan=plans[i], rooms={[id]:plan};
 plan.stops=[];
 plan.zoom=[.69,.95,1.15];
 // The boss point is the mark where the hero challenges it. Paint its
 // feet upstage and to the open side, clear of the approach from the tool.
 const [bx,by,width]=plan.boss,side=i===7?-1:1;
 const heelX=bx+side*width*.53,heelY=[552,580,582,497,533,561,511,555][i];
 const m=record.map??={};
 m.trail=m.trail===true;
 m.tool=m.tool===true;
 const field={room:id};
 const {hero,reset,move,party,rest}=TrailWalk({...api,checkpoint:save},p,()=>plan,()=>plan.scale);
 reset(Number.isFinite(m.x)?m.x:undefined,Number.isFinite(m.y)?m.y:undefined,
       ['N','E','S','W'].includes(m.dir)?m.dir:'N');
 let t=0,age=0,spawnAge=record.step===1?1:0;
 const {hint,sweep,ink}=MenuInk(c,im);
 const trial=QuestTrial(api,i,m,plan,save,()=>{
   rest();
   callbacks.solved();
 });
 const {drawPet}=ReturnView(api,p,field,0,rooms);
 const scene=GroveScene(api,p,field,{
   rooms,drawPet,light,camera,people,overlay(){},intro:()=>false,
   controls:()=> 'WASD   Move     E   Use     X   Return'
 });
 function remember(){Object.assign(m,{x:hero.x,y:hero.y,dir:hero.dir})}
 function save(){
   remember();
   api.checkpoint()
 }
 function objective(){
   if(record.step===1)return id;
   if(record.step>1)return 'exit';
   return !m.trail?'trail':!m.tool?'tool':'trial'
 }
 function goal(){
   if(trial.active())return trial.hint();
   const next=objective();
   if(next===id)return 'Defeat '+bossName+' at '+plan.name+'.';
   if(next==='exit')return 'Return to the party.';
   return plan[next][4]+'.'
 }
 function targets(){
   const [x,y]=plan.exit;
   const points=[{id:'exit',x,y,ax:x,ay:y+10,range:70,label:'Return to the party',low:true}];
   if(!record.step){
     for(const key of ['trail','tool','trial']){
       const [x,y,ax,ay,label]=plan[key];
       points.push({id:key,x,y,ax,ay,label,used:!!m[key],range:98})
     }
   }else if(record.step===1){
     const [x,y]=plan.boss;
     points.push({id,slot:id,x,y,ax:x,ay:y-14,range:140,label:bossName,
       alert:bossName+'     ·     B   Study     E   Fight'})
   }
   return points
 }
 function near(){
   if(trial.active())return null;
   let best=null,d=1;
   for(const q of targets()){
     const point=hypot(q.x-hero.x,q.y-hero.y);
     const r=(q.slot?min(point,hypot(heelX-hero.x,heelY-hero.y)):point)/q.range;
     if(r<=d){best=q;d=r}
   }
   return best
 }
 function key(k){
   if(trial.active())return trial.key(k);
   if(!api.ok(k)&&k!=='KeyX')return;
   const q=near();
   rest();save();
   if(k==='KeyX'||q?.id==='exit')return callbacks.exit();
   if(!q)return api.tip(goal());
   if(q.slot)return callbacks.fight();
   if(q.id==='trial'){
     if(!m.trail||!m.tool)return api.tip(goal());
     return trial.open()
   }
   if(!m[q.id]){m[q.id]=true;api.fx('pickup');save()}
   api.tip(plan[q.id][5],5.6)
 }
 function ambient(dt){t+=dt;if(record.step===1)spawnAge+=dt}
 function tick(dt){
   ambient(dt);age+=dt;
   if(trial.active())trial.tick(dt);else{move(dt);remember()}
 }
 function draw(hidden){
   if(trial.active()){trial.draw();return}
   scene.render({room:id,hero,party:party(),near:near(),targets:targets(),monsters:[],
     objective:objective(),time:t,hidden,age});
   if(!hidden&&(age>=3.9||near()?.slot)){sweep(2,777,509,223,67,-.02);hint(830,493,'X','Return',ink)}
 }
 function state(){
   const points=targets();
   return {state:trial.active()?'lock':'walk',room:id,x:hero.x,y:hero.y,dir:hero.dir,step:record.step,
     near:near()?.id||null,goal:objective(),targets:points.map(q=>[q.id,q.x,q.y]),
     monsters:points.filter(q=>q.slot),trail:m.trail,tool:m.tool,...trial.state()}
 }
 // Hold the guardian and the last member of the marching party in one shot.
 function camera(){
   if(record.step!==1)return;
   const pic=im[plan.art],weight=approach(755,470);
   const base=plan.zoom[api.zoom],bottom=max(by,hero.y)+64;
   const fit=max(961/pic.width,541/pic.height,min(base,417/(bottom-heelY+width*.92),800/(Math.abs(heelX-hero.x)+width*.5+160)));
   const z=base+(fit-base)*weight;
   const pan=(hero.x+(heelX-hero.x)*weight*.43)*z-480;
   const tilt=hero.y*z-306+weight*(-194+(bottom-hero.y)*z);
   return {z,x:round(min(pic.width*z-960,max(0,pan))),y:round(min(pic.height*z-540,max(0,tilt)))}
 }
 function approach(start,end){
   const d=hypot(hero.x-bx,hero.y-by);
   const f=max(0,min(1,(start-d)/(start-end)));
   return f*f*(3-2*f)
 }
 function people(room,cast){
   if(record.step!==1)return;
   const stance=approach(338,140);
   if(stance>0)cast.forEach((actor,n)=>{
     const x=hero.x+[0,-93,-153,-24][n]*side,y=hero.y+[0,29,-16,64][n];
     actor.x+=(x-actor.x)*stance;actor.y+=(y-actor.y)*stance;
     if(stance>.85&&!actor.walking)actor.dir=side>0?'E':'W'
   });
   cast.push({kind:id,slot:id,x:heelX,y:heelY,giant:{width}})
 }
 function light(room,time,shine,lamp){
   const {art,tint,glow}=plan,{width:w,height}=im[art];
   c.save();c.fillStyle=tint;c.fillRect(0,0,w,height);
   const pulse=sin(time*2.7);
   if(i===1)for(let j=0;j<6;j++){
     const x=(j*293+time*69)%(w+370)-185;
     shine(x,235+46*sin(.7*time+j),227,'#c7f7f7')
   }
   if(i===3)for(let j=0;j<5;j++){
     if(m.work[j]||!m.tool){
       const a=j*PI*.4+.3*time;
       lamp(412+75*cos(a),437+98*sin(a),time+j,1.05);
     }
   }
   if(i===4)for(const x of [548,1136]){
     shine(x,349,63+6*pulse,'#b9fff3');
     for(let j=0;j<18;j++){
       const d=(time*1.06+j*.29)%1;
       TideUI.box(c,x+18*cos(j*7),239+103*d,2,12,'#a4dcff8d');
     }
   }
   if(i===5)for(let j=-3;j<=3;j++){
     shine(835+j*66,214-22*cos(j),65+20*sin(time*2+j),glow);
   }
   if(i===6)shine(837,199,126+12*pulse,'#56ebff');
   for(const k of ['trail','tool','trial']){
     const [,,x,y]=plan[k];
     if(m[k]||k==='trial'&&record.step)shine(x,y,86+8*pulse,glow)
   }
   for(let j=0;j<58;j++){
     const a=(time*(.012+j%5*.005)+j*.618)%1;
     const x=(j*321+w+42*sin(j+time)+(i===1?a*388:0))%w;
     const y=height*(1-a);
     if(sin(j+time)>.05)TideUI.box(c,x,y,i===7?6:3,i===7?2:3,glow+'ac');
   }
   if(record.step===1){
     shine(heelX,heelY-width*.38,width*(.65+max(0,.5-spawnAge)),glow);
   }
   c.restore()
 }
 return {chart:()=>({plan,hero,points:targets(),focus:objective()}),draw,tick,ambient,key,goal,state,busy:()=>trial.active()||!!near()?.slot,pause(){rest();remember()},
   study:()=>({id:near()?.slot})}
};
