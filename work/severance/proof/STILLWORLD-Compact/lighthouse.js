// STILLWORLD • Lantern Bay
// Input and simulation are in field coordinates. One camera transform is
// shared by the field, painted layers and screen-space prompts.
window.SliceTide=function(api,save){
 'use strict';
 save=save||{};
 const {c:ctx,keys,im:images}=api,S=TideScene,A=TideAudio;
 const lamps=[[104,288,240,'#ff9d28'],[1032,354,260,'#59fafe'],[633,242,155,'#ffd779']];
 const live=str=>api.live?.(str);
 const {hypot,abs,round,min,max,exp,floor}=Math;
 const clamp=(v,lo,hi)=>max(lo,min(hi,v)), held=(...list)=>list.some(v=>keys.has(v));
 const directions=['KeyA','KeyD','KeyW','KeyS'];
 const confirm=['KeyE','Space','Enter','NumpadEnter','KeyZ'];
 let near=null;
 const g={
   lamps,attempts:0,wrong:false,solved:!!(save.solved||save.heard),
   x:551,y:477,who:'venn',dir:'N',stride:0,distance:0,speed:0,idle:0,run:false,
   time:0,action:0,target:'',actStart:-10,mode:'explore',touched:false,firstMove:0,
   on:!!save.heard,read:!!(save.read||save.solved||save.heard),heard:!!save.heard,strokes:save.heard?6:0,keyflash:0,ticks:save.solved||save.heard?7:0,flash:0,ripple:100,sinceBell:100,
   page:0,pages:[],pageTime:0,reveal:0,reset:0,noteEnd:0,muted:api.mute,reduced:api.reduced,
   cam:{z:.87,x:21,y:12,px:0,py:0,rise:0}
 };
 const checkpoint=()=>api.save({read:g.read,solved:g.solved,heard:g.heard});
 const project=(x,y)=>[round(x*g.cam.z)-g.cam.x,round(y*g.cam.z)-g.cam.y];
 // Prompts remain at native resolution. The stair cue floats clear of Venn's
 // head when the player stands directly on the landing at the closest scale.
 function cuePoint(x,y){
   const [u,v]=project(x,y);
   if(near?.id==='stairs'&&y===near.at[1]){
     return [u,min(v,project(g.x,g.y-87)[1]+90)]
   }
   return [clamp(u,24,936),clamp(v,49,520)]
 }
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const feet=()=>[g.x,g.y];
 function walkable(x,y){
   if(((x-S.sable[0])/38)**2+((y-S.sable[1])/43)**2<1)return false;
   let inside=false;
   for(let i=0,j=S.floor.length-1;i<S.floor.length;j=i++){
     const [a,b]=S.floor[i],[d,e]=S.floor[j];
     if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)inside=!inside
   }
   return inside
 }
 function nearest(){
   let best=null,score=1.00001;
   for(const p of S.points){
     const v=p.id==='bell'?max(abs(g.x-832)/27,abs(g.y-344)/22):
             dist(feet(),p.id==='sable'?S.sable:p.stop)/p.reach;
     if(v<score){score=v;best=p}
   }
   return best
 }
 function direction(dx,dy){return abs(dx)>abs(dy)?(dx<0?'W':'E'):(dy<0?'N':'S')}
 function touch(){
   if(!g.touched){g.firstMove=g.time;g.touched=true}
 }
 function showPage(){
   const q=g.pages[g.page];
   g.stageDelay=(!g.reduced && g.page===0 && ['stairs','fire','well'].includes(g.target)) ? .48 : 0;
   g.pageTime=g.time+g.stageDelay;g.reveal=0;
   live(q.speaker+' — '+q.line)
 }
 function talk(id){
   g.mode='dialogue';g.target=id;g.pages=S.story(id,g);g.page=0;
   g.speed=0;g.run=false;showPage()
 }
 function advance(){
   if(g.mode!=='dialogue')return;
   const len=g.pages[g.page].line.length;
   if(g.reveal<len){g.pageTime=min(g.pageTime,g.time);g.reveal=len;return}
   if(g.page+1<g.pages.length){g.page++;A.cue('page');showPage();return}
   g.mode='explore';g.idle=0;live('');g.pages=[];
   if(g.target==='book'&&!g.solved){
     g.read=true;checkpoint();openDial();return
   }
   if(g.target==='reply'){
     g.heard=true;checkpoint();note('Take the stairs down to Lantern Bay.')
   }
   A.cue('close');
   if(g.target==='stairs'&&g.heard)api.done()
 }
 function note(str){g.note=str;g.noteEnd=g.time+3.6;live(str)}
 function timeStr(){
   const minute=360-g.ticks;
   return floor(minute/60)+':'+String(minute%60).padStart(2,'0')
 }
 function openDial(){
   g.mode='dial';g.wrong=false;g.noteEnd=0;A.cue('brass');
   live('Lantern Bay time. '+timeStr()+'. A earlier, D later. E to set the dial. X to step away.')
 }
 function dialKey(k){
   if(k==='KeyX'){
     g.mode='explore';g.idle=0;g.wrong=false;A.cue('close');live('');return
   }
   if(k==='KeyA'||k==='KeyD'){
     const next=clamp(g.ticks+(k==='KeyA'?1:-1),-15,15);
     if(next===g.ticks){A.cue('close');return}
     g.ticks=next;g.keyflash=.67;g.wrong=false;g.actStart=g.time;
     live(timeStr());A.cue('detent');return
   }
   if(!confirm.includes(k))return;
   if(g.ticks!==7){
     if(!g.wrong)g.attempts++;
     g.wrong=true;A.cue('empty');live(hint());return
   }
   g.solved=true;g.mode='wind';g.start=g.time;g.actStart=g.time;g.keyflash=1;
   A.cue('turn');checkpoint();live('Five fifty-three. Pull the red rope beside the window.')
 }
 function hint(){
   if(g.attempts>=2)return 'Sable    “Try five fifty-three.”';
   if(g.wrong)return g.ticks>7?'Sable    “A little later. Closer to six.”':'Sable    “Earlier. Your clock was fast.”';
   return 'Larkwell struck six. Its clock ran seven minutes fast.'
 }
 function use(p){
   g.dir=p.id==='sable'?direction(S.sable[0]-g.x,S.sable[1]-g.y):p.face;g.target=p.id;g.speed=0;g.run=false;g.idle=0;
   g.noteEnd=0;
   if(p.id==='book'||p.id==='bell'&&g.solved)g.actStart=g.time;
   if(p.id==='book'&&g.read&&!g.solved){openDial();return}
   if(p.id==='bell'&&g.solved){
     if(!g.heard&&api.playFilm?.('tide',skipped=>{
       g.on=true;g.strokes=6;g.dir='W';g.actStart=-10;g.sinceBell=14;
       talk('reply');if(!skipped){g.page=2;showPage()}
       camera(0,true)
     }))return;
     g.mode='ignite';g.start=g.time;g.beat=0;g.strokes=0;A.cue('turn');return
   }
   if(p.id==='well')g.ripple=0;
   A.cue(({book:'paper',fire:'fire',well:'water',chart:'brass'})[p.id]||'open');
   talk(p.id)
 }
 function move(dt){
   let dx=+held('KeyD')-held('KeyA');
   let dy=+held('KeyS')-held('KeyW');
   const len=hypot(dx,dy),run=held('ShiftLeft','ShiftRight');
   const speed=run?188:106,amount=dt*speed;
   let ox=g.x,oy=g.y;
   if(len&&amount){
     const count=Math.ceil(amount/1.35),u=dx*amount/len/count,v=dy*amount/len/count;
     for(let j=0;j<count;j++){
       if(walkable(g.x+u,g.y+v)){g.x+=u;g.y+=v}
       else if(u&&walkable(g.x+u,g.y))g.x+=u;
       else if(v&&walkable(g.x,g.y+v))g.y+=v;
       else break
     }
   }
   let traveled=hypot(g.x-ox,g.y-oy);
   if(traveled>.001){
     g.idle=0;g.distance+=traveled;
     // On a diagonal, preserve the current facing where possible. Tiny
     // floating-point differences between axes must not flip the pose.
     const vx=g.x-ox,vy=g.y-oy;
     if(abs(abs(vx)-abs(vy))<.001){
       if(g.dir!==(vx<0?'W':'E')&&g.dir!==(vy<0?'N':'S'))g.dir=vy<0?'N':'S'
     }else g.dir=direction(vx,vy);
     const step=floor(g.stride+.04);
     g.stride+=traveled/TideActors.stepDistance(run);
     if(floor(g.stride+.04)>step){
       const rug=((g.x-568)/179)**2+((g.y-408)/80)**2<1 || (g.x<208&&g.y<381);
       A.step(run,rug?'rug':g.x>919||g.y>562&&g.x>450&&g.x<702?'stone':'wood')
     }
   }else{
     g.idle+=dt;
     if(len)g.dir=direction(dx,dy)
   }
   g.speed=dt?traveled/dt:0;g.run=!!(run&&g.speed);
 }
 function clockwork(){
   const elapsed=g.time-g.start;
   if(g.mode==='wind'){
     if(elapsed>1.1){
       g.mode='explore';g.idle=0;g.keyflash=.75;A.cue('ignite');
       note('5:53    ·    Pull the red rope beside the window.')
     }
   }else if(g.mode==='ignite'){
     if(!g.beat&&elapsed>=.264){
       g.beat=1;g.sinceBell=0;g.flash=.75;g.on=true;A.cue('chime')
     }
     // Six separate attacks in the recording. The seventh sound is
     // the lighter, higher metal tap. A glint keeps count without audio.
     if(g.beat===1&&g.strokes<6&&elapsed>=1.70+.88*g.strokes){
       A.cue('answer');g.strokes++;live('Bell stroke '+g.strokes);g.keyflash=.83;g.ripple=0;
       if(g.strokes===1)g.flash=.18;
       if(g.strokes===6)g.beat=2
     }
     if(g.beat===2&&elapsed>=7.20){
       g.beat=3;g.keyflash=.64;A.cue('ring');live('A faint metallic tap.')
     }
     if(elapsed>=8.38){
       if(g.heard){g.mode='explore';g.idle=0}
       else {g.dir='W';talk('reply')}
     }
   }
 }
 function camera(dt,initial=false){
   const c=g.cam,ring=g.mode==='ignite',speech=g.mode==='dialogue',wind=g.mode==='wind'||g.mode==='dial';
   const side=speech&&(g.target==='well'||g.target==='fire');
   const bottom=speech&&g.target==='stairs';
   // Free movement uses one fixed lens, even when the player stops or runs.
   // Authored shots reveal both speakers, the recording well and the hands.
   const walk=g.mode==='explore', close=walk&&(api.zoom??1)>0;
   const z=close?(api.zoom===2?1.56:1.34):g.reduced?.858:ring?1.07:wind?.958:
     side?1.015:bottom?.965:speech?.99:g.touched?.904:.87;
   const focus=ring?744:wind?576:speech?g.x*.72+676*.28:g.x;
   const w=1152*z-960,h=648*z-540;
   const b=g.reduced?0:clamp((focus-576)/380,-1,1);
   const d=g.reduced?0:wind||ring?-1:side?1:speech?clamp((g.y-360)/65,-.76,1):clamp((g.y-437)/142,-1,1);
   let left=w*(.5+b*.5),top=h*(.5+d*.5);
   if(close){
     // Follow the floor rather than the moving silhouette or the dialogue UI.
     // Keep enough headroom for the upper level of the room and the rope.
     left=clamp((576+(g.x-576)*.94)*z-480,0,w);
     top=clamp(g.y*z-393-(g.y-430)*.18,0,min(h,269*z))
   }else if(side||bottom){
     top=max(top,g.y*z-(bottom?332:245))
   }
   // Ramp the plate offset and magnification together. Interpolating unrounded
   // coordinates keeps the room stable when zoom changes near a painted edge.
   const snap=initial||g.reduced;
   const a=snap?1:1-exp(-dt*(walk?5.1:ring?3.35:4.6));
   const follow=(v,to,epsilon=.02)=>abs(to-v)<epsilon?to:v+(to-v)*a;
   c.z=follow(c.z,z,.00002);
   c.left=follow(c.left??c.x,left); c.top=follow(c.top??c.y,top);
   c.x=round(c.left);c.y=round(c.top);
   c.rise=max(0,c.y-(648*c.z-540));
   c.px=g.reduced?0:clamp(1-2*c.left/max(1,1152*c.z-960),-1,1);
   c.py=g.reduced?0:clamp(1-2*c.top/max(1,648*c.z-540),-1,1)
 }
 function simulate(dt){
   g.reduced=api.reduced;g.muted=api.mute;
   g.time+=dt;g.ripple+=dt;g.sinceBell+=dt;g.keyflash*=exp(-5.6*dt);g.flash*=exp(-3.1*dt);
   if(g.mode==='explore')move(dt);
   else{
     g.speed=0;g.idle+=dt;
     if(g.mode==='dialogue'){
       const q=g.pages[g.page];
       g.reveal=min(q.line.length,max(g.reveal,floor((g.time-g.pageTime)*46)+1))
     }else clockwork()
   }
   g.action=(g.time-g.actStart)/.515;
   if(g.action>=1||g.action<0||g.speed>0)g.action=0;
   near=nearest();
   if(near?.id==='stairs'||near?.id==='bell'&&!g.heard)g.noteEnd=0;
   camera(dt);A.update(g.time,dt,{x:g.x,y:g.y,talk:g.mode==='dialogue',on:g.on})
 }
 function plate(){
   const c=g.cam;
   ctx.setTransform(c.z*1152/1672,0,0,c.z*648/941,-c.x,-c.y);
   ctx.imageSmoothingEnabled=true
 }
 function draw(){
   ctx.save();
   const c=g.cam;
   if(c.rise>.01){ctx.fillStyle='#080815';ctx.fillRect(0,0,960,540)}
   plate();
   ctx.imageSmoothingEnabled=false;ctx.drawImage(LocalSurvey.build(api,'lighthouse',{bounds:S.floor,unit:2,stops:[['spire',655,373,50,655,186],['lamp',106,370,40,106,251],['gear',1020,405,57,1020,311]]},1152,648,'interior'),0,0);
   TideLight.vista(ctx,images,g);TideLight.metal(ctx,images,g);
   TideFx.draw(ctx,images,g);
   ctx.setTransform(c.z,0,0,c.z,-c.x,-c.y);
   let speaker=g.mode==='dialogue'?g.pages[g.page]?.speaker:'';
   const hero={...g,talking:speaker==='Venn'};
   const other={lamps,who:'sable',x:S.sable[0],y:S.sable[1],dir:g.mode==='ignite'?'E':g.target==='sable'&&speaker?direction(g.x-S.sable[0],g.y-S.sable[1]):g.x>716?'E':g.x<632?'W':'S',time:g.time,reduced:g.reduced,talking:speaker==='Sable'};
   for(const actor of g.y<other.y?[hero,other]:[other,hero])TideActors.draw(ctx,images,actor);
   plate();TideLight.front(ctx,g);ctx.resetTransform();
   TideLight.finish(ctx,g);
   const edge=648*c.z-c.y;
   if(edge<540){
     const fade=ctx.createLinearGradient(0,edge-95,0,edge-1);
     fade.addColorStop(0,'#08081500');fade.addColorStop(.56,'#08081579');fade.addColorStop(1,'#080815');
     ctx.fillStyle=fade;ctx.fillRect(0,edge-95,960,640-edge)
   }
   // Hide the rope cue while the time hasn't been set yet.
   const desk=g.read&&!g.solved;
   TideUI.draw(ctx,images,desk?{...g,read:false}:g,
     desk&&near?.id==='book'?{...near,label:'Set the dial'}:near,cuePoint);
   if(g.mode==='dial'||g.mode==='wind')dialPanel();
   // The ring is an important story clue even with the speakers off.
   if(g.mode==='ignite'&&g.beat&&(g.muted||g.reduced)){
     const msg=g.beat===3?'A faint metallic tap.':g.strokes?'Bell stroke  '+g.strokes:'The lighthouse bell rings.';
     const w=RidgeType.width(msg)+48;
     TideUI.panel(ctx,round(480-w/2),472,w,40,false);
     TideUI.words(ctx,480,484,msg,'#fff1d1',1,.5)
   }
   if(g.mode==='explore'&&g.heard&&near?.id!=='stairs'&&g.noteEnd<=g.time){
     const [x,y]=cuePoint(572,553);
     TideUI.gem(ctx,x,min(499,y-25),'#91e4dc')
   }
   ctx.restore()
 }
 function dialPanel(){
   const {panel,words,gem}=TideUI,blue='#91e4dc',gold='#f8c675',cream='#fff1d1';
   const done=g.solved;
   ctx.save();ctx.imageSmoothingEnabled=false;
   panel(ctx,129,352,702,164);
   ctx.fillStyle='#805f40';ctx.fillRect(162,462,636,1);ctx.fillRect(334,374,1,72);
   words(ctx,240,374,'LANTERN BAY',gold,2,.5);
   ctx.save();ctx.translate(240,404);ctx.scale(2,2);
   words(ctx,0,0,timeStr(),done?blue:cream,1,.5);ctx.restore();
   words(ctx,574,374,done?'The dial clicks into place.':hint(),g.wrong?'#ffbb93':cream,1,.5);
   // The scale and minute hand share a single value. Each long mark spans five minutes.
   for(let i=-15;i<=15;i++){
     const x=574+i*14,major=i%5===0;
     ctx.fillStyle=major?'#d7ab6a':'#7e6148';ctx.fillRect(x,408,major?2:1,major?13:6);
     if(major){
       const t=i===0?'6:00':String((60+i)%60).padStart(2,'0');
       words(ctx,x,429,t,i===0?gold:'#cbbfa8',1,.5)
     }
   }
   gem(ctx,574-14*g.ticks,407,blue);
   words(ctx,480,479,done?'Pull the red rope beside the window.':'A    Earlier       D    Later       E    Set the dial       X    Step away',blue,1,.5);
   ctx.restore()
 }
 function key(k){
   if(g.mode==='dial'){dialKey(k);return}
   if(confirm.includes(k)){
     if(g.mode==='dialogue')advance();
     else if(g.mode==='explore'){
       touch();
       if(near)use(near);
       else g.idle=5
     }
   }else if(directions.includes(k)&&g.mode==='explore')touch()
 }
 function goal(){
   if(g.heard)return 'Take the stairs down to Lantern Bay.';
   if(g.mode==='ignite'||g.target==='reply')return 'Listen to the recording.';
   if(g.solved)return 'Pull the red rope to the right of the clock.';
   if(g.mode==='dial')return 'Set the dial to Lantern Bay time.';
   return g.read?'Set the dial at the desk.':'Read the tide book under the clock.'
 }
 function state(){
   const [u,v]=project(g.x,g.y),z=g.cam.z,q=g.mode==='dialogue'?g.pages[g.page]:null;
   return {x:g.x,y:g.y,dir:g.dir,speed:g.speed,mode:g.mode,near:near?.id||null,
     on:g.on,read:g.read,solved:g.solved,attempts:g.attempts,heard:g.heard,ticks:g.ticks,strokes:g.strokes,minute:(360-g.ticks)%60,hour:g.ticks>0?5:6,line:q?.line||'',speaker:q?.speaker||'',
     page:g.page,reveal:g.reveal,time:g.time,keys:[...keys],muted:g.muted,walking:g.speed>0,
     actorRect:[u-27*z,v-83*z,54*z,86*z],cam:{...g.cam},reduced:g.reduced}
 };
 near=nearest();camera(0,true);
 function chart(){
   return {plan:{art:'room',name:'The Tide Room'},hero:g,focus:g.heard?'stairs':g.solved?'bell':'book',
     points:S.points.map(p=>({id:p.id,x:p.stop[0],y:p.stop[1],label:S.label(p,g)}))}
 }
 return {tick:simulate,draw,key,state,goal,chart}
};
