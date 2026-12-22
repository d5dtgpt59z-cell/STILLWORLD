// STILLWORLD • Lantern Bay
// Input and simulation are in field coordinates. One camera transform is
// shared by the field, painted layers and screen-space prompts.
(()=>{
 'use strict';
 const canvas=document.getElementById('view'),ctx=canvas.getContext('2d',{alpha:false});
 const live=document.getElementById('live'), loading=document.getElementById('loading');
 const keys=new Set(),images={},S=TideScene,A=TideAudio;
 const {hypot,abs,round,min,max,exp,floor}=Math;
 const clamp=(v,lo,hi)=>max(lo,min(hi,v)), held=(...list)=>list.some(v=>keys.has(v));
 const directions=['KeyA','KeyD','KeyW','KeyS'];
 const confirm=['KeyE','Space','Enter','NumpadEnter','KeyZ'];
 const controls=new Set([...directions,...confirm,'KeyH','Escape','KeyM','KeyR','KeyF','ShiftLeft','ShiftRight']);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let g,last=null,ready=false,near=null;
 const fresh=(muted=false)=>({
   x:551,y:477,who:'venn',dir:'N',stride:0,distance:0,speed:0,idle:0,run:false,
   time:0,action:0,target:'',actStart:-10,mode:'explore',touched:false,firstMove:0,
   on:false,read:false,heard:false,strokes:0,keyflash:0,ticks:0,flash:0,ripple:100,sinceBell:100,
   page:0,pages:[],pageTime:0,reveal:0,reset:0,noteEnd:0,muted,reduced:media.matches,
   cam:{z:.87,x:21,y:12,px:0,py:0,rise:0}
 });
 const project=(x,y)=>[round(x*g.cam.z)-g.cam.x,round(y*g.cam.z)-g.cam.y];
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
 function reset(){
   keys.clear();near=null;g=fresh(g?.muted);last=null;
   live.textContent='Lantern Bay. The Tide Room.';A.pause(document.hidden);
 }
 function showPage(){
   const q=g.pages[g.page];
   g.stageDelay=(!g.reduced && g.page===0 && ['stairs','fire','well'].includes(g.target)) ? .48 : 0;
   g.pageTime=g.time+g.stageDelay;g.reveal=0;
   live.textContent=q.speaker+' — '+q.line
 }
 function talk(id){
   g.mode='dialogue';g.target=id;g.pages=S.story(id,g);g.page=0;
   g.speed=0;showPage()
 }
 function advance(){
   if(g.mode!=='dialogue')return;
   const len=g.pages[g.page].line.length;
   if(g.reveal<len){g.pageTime=min(g.pageTime,g.time);g.reveal=len;return}
   if(g.page+1<g.pages.length){g.page++;A.cue('page');showPage();return}
   g.mode='explore';g.idle=0;live.textContent='';g.pages=[];
   if(g.target==='book'&&!g.read){
     g.read=true;g.mode='wind';g.start=g.time;g.actStart=g.time;g.ticks=0;
     A.cue('brass')
   }else A.cue('close')
 }
 function use(p){
   g.dir=p.id==='sable'?direction(S.sable[0]-g.x,S.sable[1]-g.y):p.face;g.target=p.id;g.speed=0;g.run=false;g.idle=0;
   if(p.id==='book'||p.id==='bell'&&g.read)g.actStart=g.time;
   if(p.id==='bell'&&g.read){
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
     const ticks=clamp(floor((elapsed-.12)/.16)+1,0,7);
     if(ticks>g.ticks){g.ticks=ticks;g.keyflash=.74;A.cue('turn')}
     if(elapsed>1.51){g.mode='explore';g.idle=3.2;g.keyflash=1;A.cue('ignite')}
   }else if(g.mode==='ignite'){
     if(!g.beat&&elapsed>=.264){
       g.beat=1;g.sinceBell=0;g.flash=.75;g.on=true;A.cue('chime')
     }
     // Six separate attacks in the recording. The seventh sound is
     // the lighter, higher metal tap. A glint keeps count without audio.
     if(g.beat===1&&g.strokes<6&&elapsed>=1.70+.88*g.strokes){
       A.cue('answer');g.strokes++;g.keyflash=.83;g.ripple=0;
       if(g.strokes===1)g.flash=.18;
       if(g.strokes===6)g.beat=2
     }
     if(g.beat===2&&elapsed>=7.20){
       g.beat=3;g.keyflash=.64;A.cue('ring')
     }
     if(elapsed>=8.38){
       if(g.heard){g.mode='explore';g.idle=0}
       else {g.heard=true;g.dir='W';talk('reply')}
     }
   }
 }
 function camera(dt){
   const c=g.cam,ring=g.mode==='ignite',speech=g.mode==='dialogue',wind=g.mode==='wind';
   const side=speech&&(g.target==='well'||g.target==='fire');
   const bottom=speech&&g.target==='stairs';
   const z=g.reduced?.858:ring?1.07:wind?.958:side?1.015:bottom?.965:speech?.99:g.touched?.904:.87;
   const focus=ring?744:wind?576:speech?g.x*.72+676*.28:g.x;
   const a=g.reduced?1:1-exp(-dt*(ring?2.1:3.6));
   c.z+=(z-c.z)*a;
   if(abs(z-c.z)<.0001)c.z=z;
   const w=1152*c.z-960,h=648*c.z-540;
   const b=g.reduced?0:clamp((focus-576)/380,-1,1);
   const d=g.reduced?0:wind||ring?-1:side?1:speech?clamp((g.y-360)/65,-.76,1):clamp((g.y-437)/142,-1,1);
   c.px+=(-b-c.px)*a;c.py+=(-d-c.py)*a;
   c.x=round(clamp(w*(.5-c.px*.5),0,w));
   // Compose the fireside and tidal well above the portrait silhouettes.
   // At the stairs the dark lower edge of the room dissolves into the panel.
   const base=clamp(h*(.5-c.py*.5),0,h);
   const lift=(side||bottom)?max(0,g.y*z-(bottom?332:245)-(g.reduced?h/2:h)):0;
   c.rise+=(lift-c.rise)*a;
   c.y=round(base+c.rise)
 }
 function simulate(dt){
   if(keys.has('KeyR')){
     g.reset+=dt/1.1;
     if(g.reset>=1){reset();return}
   }else g.reset=0;
   if(g.mode==='help'||document.hidden)return;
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
   camera(dt);A.update(g.time,dt,{x:g.x,y:g.y,talk:g.mode==='dialogue',on:g.on})
 }
 function plate(){
   const c=g.cam;
   ctx.setTransform(c.z*1152/1672,0,0,c.z*648/941,-c.x,-c.y);
   ctx.imageSmoothingEnabled=true
 }
 function draw(){
   const c=g.cam;
   if(c.rise>.01){ctx.fillStyle='#080815';ctx.fillRect(0,0,960,540)}
   plate();
   ctx.drawImage(images.room,0,0);
   TideLight.vista(ctx,images,g);TideLight.metal(ctx,images,g);
   TideFx.draw(ctx,images,g);
   ctx.setTransform(c.z,0,0,c.z,-c.x,-c.y);
   let speaker=g.mode==='dialogue'?g.pages[g.page]?.speaker:'';
   g.talking=speaker==='Venn';
   const other={who:'sable',x:S.sable[0],y:S.sable[1],dir:g.mode==='ignite'?'E':g.target==='sable'&&speaker?direction(g.x-S.sable[0],g.y-S.sable[1]):g.x>716?'E':g.x<632?'W':'S',time:g.time,reduced:g.reduced,talking:speaker==='Sable'};
   for(const actor of g.y<other.y?[g,other]:[other,g])TideActors.draw(ctx,images,actor);
   plate();TideLight.front(ctx,g);ctx.resetTransform();
   TideLight.finish(ctx,g);
   const edge=648*c.z-c.y;
   if(edge<540){
     const fade=ctx.createLinearGradient(0,edge-95,0,edge-1);
     fade.addColorStop(0,'#08081500');fade.addColorStop(.56,'#08081579');fade.addColorStop(1,'#080815');
     ctx.fillStyle=fade;ctx.fillRect(0,edge-95,960,640-edge)
   }
   TideUI.draw(ctx,images,g,near,project)
 }
 function frame(now){
   const dt=last===null?0:clamp((now-last)/1000,0,.05);last=now;
   simulate(dt);draw();requestAnimationFrame(frame)
 }
 function help(){
   keys.clear();
   if(g.mode==='help')g.mode=g.previous;
   else {g.previous=g.mode;g.mode='help'}
   A.pause(g.mode==='help'||document.hidden);last=null
 }
 function note(str){g.note=str;g.noteEnd=g.time+1.25;live.textContent=str}
 function fullscreen(){
   const el=canvas.parentNode;
   try{
     const toggle=document.fullscreenElement||document.webkitFullscreenElement?
       (document.exitFullscreen||document.webkitExitFullscreen).call(document):
       (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
     toggle?.catch(()=>note('Fullscreen unavailable'))
   }catch{note('Fullscreen unavailable')}
 }
 window.addEventListener('keydown',e=>{
   let k=e.code;
   if(!ready||!controls.has(k)||e.metaKey||e.ctrlKey||e.altKey)return;
   e.preventDefault();if(e.repeat)return;
   A.start();keys.add(k);
   if(k==='KeyH'||k==='Escape')help();
   else if(k==='KeyM'){g.muted=!g.muted;A.mute(g.muted);note(g.muted?'Sound off':'Sound on')}
   else if(k==='KeyF')fullscreen();
   else if(g.mode==='help'){if(confirm.includes(k))help()}
   else if(confirm.includes(k)){
     if(g.mode==='dialogue')advance();
     else if(g.mode==='explore'){
       touch();
       if(near)use(near);
       else g.idle=5
     }
   }else if(directions.includes(k)&&g.mode==='explore'){touch()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 function release(){keys.clear();last=null}
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{release();A.pause(document.hidden||g?.mode==='help')});
 media.addEventListener?.('change',()=>{if(g)g.reduced=media.matches});
 window.tideState=()=>{
   const [u,v]=project(g.x,g.y),z=g.cam.z,q=g.mode==='dialogue'?g.pages[g.page]:null;
   return {x:g.x,y:g.y,dir:g.dir,speed:g.speed,mode:g.mode,near:near?.id||null,
     on:g.on,read:g.read,heard:g.heard,ticks:g.ticks,strokes:g.strokes,minute:(360-g.ticks)%60,hour:g.ticks>0?5:6,line:q?.line||'',speaker:q?.speaker||'',
     page:g.page,reveal:g.reveal,time:g.time,keys:[...keys],muted:g.muted,walking:g.speed>0,
     actorRect:[u-27*z,v-83*z,54*z,86*z],cam:{...g.cam},reduced:g.reduced}
 };
 const assets={...TideActors.assets,room:'assets/room.png',sea:'assets/sea.png',
    vennP:'assets/venn-portrait.webp',sableP:'assets/sable-portrait.webp'};
 Promise.all(Object.entries(assets).map(([key,path])=>new Promise((resolve,reject)=>{
    const img=images[key]=new Image();
    img.onload=resolve;img.onerror=()=>reject(new Error(path));
    img.src=window.TidePacked?.[path]??path
 }))).then(()=>{
   reset();simulate(0);draw();loading.hidden=true;ready=true;window.tideReady=true;
   requestAnimationFrame(frame)
 }).catch(error=>{loading.textContent='Unable to open the Tide Room — '+error.message;console.error(error)})
})();
