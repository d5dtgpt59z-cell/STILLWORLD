// The field borrows the articulated battle drawings without advancing a
// battle clock. Keep one native-size cel per boss and hold its anticipation
// pose while the player is in range. No canvas is allocated for patrols.
window.FieldBoss=function(im,id){
 const key=Machines.key(id);
 if(im['iron_'+key])return (c,t,alert,width)=>Machines.paint(c,im,key,0,0,width,width*.81,t,alert?.72:0,1,0,true);
 const clamp=v=>Math.max(0,Math.min(1,v)),step=(t,a,b)=>clamp((t-a)/(b-a));
 const mix=(a,b,u)=>a+(b-a)*u,ramp=(t,a,b)=>{const u=step(t,a,b);return u*u*(3-2*u)};
 const hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
 const render=EnemyRig(im,id,{step,ramp,hold,clamp,mix});
 const keeper=id==='keeper',size=keeper?294:320;
 const stance=id==='stoker'?'shovel':BellBattle.rules.quests[id]?.pattern[0][0]||(keeper?'fist':id==='slag'||id==='breaker'?'coals':id==='ray'?'glare':id==='inspector'||id==='postmaster'?'stamp':'night');
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=416;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 let frame=-1,ready=false;
 return function(c,t,alert,width){
   const f=Math.floor(t*18);
   if(f!==frame||ready!==alert){
     g.clearRect(0,0,416,416);g.save();g.translate(48,48);
     render(g,{t:f/18,move:alert?stance:'',q:id==='inspector'?-.04:-.31,
       fall:-1,hurt:-1,stage:1,phase:-1,power:1});
     g.restore();frame=f;ready=alert
   }
   const h=keeper?294:305,scale=width/size;
   c.drawImage(canvas,-Math.round((48+size/2)*scale),-Math.round((48+h)*scale),
     Math.round(416*scale),Math.round(416*scale))
 }
};
window.FieldBoss.badge=function(c,x,y){
 const {diamond,box}=TideUI;
 diamond(c,x,y,16,'#0b0716');diamond(c,x,y,14,'#ffe895');
 diamond(c,x,y,12,'#c33726');diamond(c,x,y,10,'#902533');
 box(c,x-2,y-8,5,9,'#fff9dd');box(c,x-1,y+4,3,3,'#fff9dd')
};

// STILLWORLD · Bell Bridge and the Copper Lift, in 960 × 540 painting coordinates.
// The field owns movement and contact. The battle controller owns the handoff.
// A creature's position in the scene is also the center of its contact ellipse.
window.FieldScene=function(c,im,paint,id,cleared=false,zoom=1){
 const {box,grad,cut,words,rule,centered,rhomb,star,gold,cream,ink}=paint;
 const {min,max,round,abs,sin,cos,hypot,PI}=Math, clamp=v=>min(1,max(0,v));
 const bridge=id==='bridge';
 const spawn=cleared?(bridge?[475,240]:[612,303]):bridge?[475,461]:[480,461];
 const lamps=bridge?[[353,62,110],[607,62,110],[236,395,154],[724,395,154],[495,136,177,'#ffd17d']]:
    [[149,193,116],[48,372,114],[899,378,111],[279,58,125],[706,56,123],
     [446,68,110],[521,68,110],[457,338,144,'#ff8d29'],[436,214,99],[84,329,81],[879,57,100]];
 const hero={x:spawn[0],y:spawn[1],dir:'N',speed:0,run:false,distance:0,stride:0,idle:0,who:'venn',time:0,lamps};
 const monsters=cleared?[]:bridge?
   [{key:'keeper',name:'Bell Keeper',x:519,y:242,w:266,rx:77,ry:80,back:111,watch:106,reach:147}]:
   [{key:'slag',name:'Slagback',x:636,y:332,w:378,rx:51,ry:67,back:60,watch:95,reach:113},
    {key:'whistle',name:'Tinwhistle',x:700,y:239,w:77,rx:48,ry:67,back:61,watch:92,reach:111}];
 const boss=cleared?null:FieldBoss(im,monsters[0].key);
 const floor=bridge?
   [[402,62],[551,62],[562,329],[566,443],[626,472],[684,487],[712,495],[701,509],[276,509],[255,489],[335,465],[392,442],[395,329]]:
   [[184,157],[334,140],[429,148],[441,126],[525,126],[537,145],[720,144],[854,168],[899,216],
    [862,295],[874,362],[855,404],[827,434],[749,463],[601,467],[521,469],[513,507],[416,507],[410,462],
    [205,466],[106,421],[84,400],[124,370],[149,290],[199,277],[201,223],[165,210]];
 // The outcrop's upper face hides the boots as Venn rounds its northern edge.
 const rock=[[412,250],[461,209],[478,196],[494,207],[501,270],[520,320],[553,362],[477,399],[403,375],[377,332]];
 const occluder=new Path2D('M410 251L412 232L424 227L424 219L433 218L428 203L439 208L443 196L448 200L449 187L465 176L481 157L485 160L488 186L492 184L499 204L497 228L491 237L495 258L499 283L410 285Z');
 const river=new Path2D('M339 68L339 358L288 381L223 412L190 354L196 323L266 283L269 232L179 207L171 177L233 164L303 120L331 100Z M623 132L672 105L726 116L787 130L825 159L877 180L908 220L870 255L866 301L830 331L783 328L773 364L721 362L653 305L625 308Z');
 let age=0,patrol=0,warn=null,warnAge=0,outcome='',walkingTime=0,moving=false;
 // The viewport follows world coordinates. Contacts, footsteps, shadows,
 // occluders and patrols all stay on the same original 960 × 540 plane.
 const levels=[1,1.35,1.65],camera={x:0,y:0,z:1};
 let focusX=hero.x,focusY=hero.y,lens=levels[zoom]||levels[1],start=lens,end=lens,ease=1;
 const smooth=q=>q*q*(3-2*q);
 function track(dt,motion,level){
   const next=levels[level]||levels[1];
   if(end!==next){start=lens;end=next;ease=0}
   ease=motion?min(1,ease+dt/.38):1;
   lens=start+(end-start)*smooth(ease);
   const k=motion?1-Math.exp(-dt*9):1;
   focusX+=(hero.x-focusX)*k;focusY+=(hero.y-focusY)*k;
   // The giant fills the top of the painting. Leave room from the crown
   // down to the boots, then close in as the player walks north.
   const headroom=bridge?0:10;
   const z=camera.z=cleared?lens:min(lens,max(1,(level===2?494:472)/max(1,focusY-headroom)));
   const centerX=bridge?504+(focusX-475)*.38:focusX+(cleared?0:85*clamp((focusX-240)/210)*clamp((738-focusX)/212));
   const feet=cleared?359:bridge?368+122*clamp((focusY-220)/222):359+107*clamp((focusY-300)/153);
   // Snap only the final translation. Never sample outside the painting.
   camera.x=round(max(0,min(960*z-960,centerX*z-480)));
   camera.y=round(max(0,min(540*z-540,max(hero.y*z-496,min(focusY*z-feet,cleared?Infinity:headroom*z)))))
 }
 track(0,false,zoom);
 function inside(poly,x,y){
   let yes=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [a,b]=poly[i],[u,v]=poly[j];
     if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)yes=!yes;
   }
   return yes
 }
 const open=(x,y)=>inside(floor,x,y)&&(bridge||!inside(rock,x,y));
 const room=LocalSurvey.build({},id+'Field',{open,unit:2},960,540,id);
 function proximity(x,y,watch){
   let nearest=null,r=1;
   for(const p of monsters){
     const u=(x-p.x)/(watch?p.watch:p.rx), v=(y-p.y)/(watch?p.reach:y>=p.y?p.ry:p.back);
     if(u*u+v*v<r){nearest=p;r=u*u+v*v}
   }
   return nearest;
 }
 function watch(dt){
   const close=proximity(hero.x,hero.y,true);
   if(!close||!warn)warnAge=0;
   if(close)warnAge+=dt;
   warn=close;
 }
 function step(dx,dy){
   let x=hero.x+dx,y=hero.y+dy;
   if(!open(x,y)){
     if(dx&&open(x,hero.y))y=hero.y;
     else if(dy&&open(hero.x,y))x=hero.x;
     else return
   }
   // A sprint can reach a patrol faster than its warning pose can be read.
   // Keep the edge solid for this short tell. Releasing the key or backing
   // away is safe even while the enemy is holding its alert pose.
   const touch=proximity(x,y,false);
   if(touch){
     if(warnAge>=.54){outcome='battle';warn=touch}
     return
   }
   hero.x=x;hero.y=y;
   // The Keeper covers both rails. The bat watches the lift approach
   // behind the rock, even when neither creature is within contact range.
   if(!cleared){
     if(bridge?y<=242:y<=191)outcome='battle'
   }else if(bridge?y<=83:y<=133&&x>431&&x<538)outcome='exit';
 }
 function update(dt,keys,motion=true,level=zoom){
   if(outcome)return;
   const dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
   const dy=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
   const run=keys.has('ShiftLeft')||keys.has('ShiftRight'),len=hypot(dx,dy);
   const x=hero.x,y=hero.y;
   const n=max(1,Math.ceil(dt*180)),delta=dt/n;
   const pace=(run?188:106)*delta/(len||1);
   for(let i=0;i<n&&!outcome;i++){
     age+=delta;watch(delta);
     if(motion&&!warn&&!cleared){
       patrol+=delta;
       if(!bridge){
         monsters[1].x=700+sin(1.2*patrol)*31;
         monsters[1].y=239+sin(.91*patrol)*10;
       }
     }
     if(len)step(dx*pace,dy*pace);
   }
   const vx=hero.x-x,vy=hero.y-y,d=hypot(vx,vy);
   if(len){
     const hx=dx<0?'W':'E',hy=dy<0?'N':'S';
     if(!dy||abs(vx)>abs(vy)+.001)hero.dir=hx;
     else if(!dx||abs(vy)>abs(vx)+.001)hero.dir=hy;
     else if(hero.dir!==hy&&hero.dir!==hx)hero.dir=hy;
   }
   moving=d>.001;
   if(moving){hero.distance+=d;hero.stride+=d/TideActors.stepDistance(run);walkingTime+=dt}
   hero.speed=dt>0?d/dt:0;hero.run=moving&&run;hero.idle=moving?0:hero.idle+dt;hero.time=age;
   track(dt,motion,level);
   if(outcome)return outcome;
 }
 function state(){
   return {id,camera:{...camera},x:hero.x,y:hero.y,dir:hero.dir,speed:hero.speed,run:hero.run,stride:hero.stride,
     cleared,alert:warn?.key||null,alertAge:warnAge,encounter:monsters.map(e=>e.key),
     enemies:monsters.map(({key,name,x,y})=>({key,name,x,y})),outcome:outcome||null};
 }
 function glow(x,y,r,k,strength){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(strength);
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,k);g.addColorStop(.25,k+'91');g.addColorStop(1,k+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 }
 function riverLight(t){
   // Horizontal highlights are clipped to the river on either side of the span.
   c.save();c.clip(river);
   for(let i=0;i<103;i++){
     const y=round(83+(i*71.143)%285);
     const px=i%2?238:755;
     const x=round(px+sin(i*5.35)*33+sin(y*.13+t*1.5)*7+(y-220)*.16);
     const vx=round(2*sin(t*3+i*.37)),w=round(27+sin(i*1.9)*18);
     c.drawImage(room,x,y,w,2,x+vx,y,w,2);
     if((x-759)**2+(y-212)**2<1000)continue;
     c.globalAlpha=clamp(.3+.42*sin(i*1.36+t*2.8));
     box(x+vx,y,2+i%11,1,i%3?'#ffbf49':'#fff6ca');
     c.globalAlpha=1;
   }
   c.restore();
   glow(756,184,45,'#ff8a26',.13+.05*cos(t*2));
   for(const [x,y] of [[196,147],[144,276],[846,351],[691,88]]){
     c.save();
     for(let i=0;i<9;i++){
       const u=(i*.213+t*1.61)%1;
       c.globalAlpha=sin(u*PI)*.61;
       box(x+i*2-9+5*u,y-5*sin(u*PI),1+i%2,1,'#fae6fc')
     }
     c.restore();
   }
 }
 function mineLight(t){
   glow(482,121,97,'#ffa726',.24+.06*sin(t*1.69));
   const crystals=[[449,330],[432,215],[332,99],[647,89],[172,498],[942,73],[786,519],[39,63]];
   crystals.forEach(([x,y],i)=>{
     const lit=max(0,cos(i*2.7+t*1.58))**8;
     glow(x,y,37,'#ff8626',.2+lit*.46);
     if(lit>.25)star(x-1,y-3,round(1+lit*4),'#fff9ac');
   });
   for(let i=0;i<3;i++){
     let p=(t*.63+.322*i)%1;
     c.save();c.globalAlpha=.09*(1-p);
     let u=236+15*sin(p*3+i),v=87-p*75;
     glow(u,v,7+p*28,'#fee3a6',.82);c.restore();
   }
 }
 function backdrop(t){
   window.StillTiles?.reveal(room,camera.x,camera.y,camera.z);
   c.drawImage(room,0,0,960,540);
   if(bridge)riverLight(t);else mineLight(t);
   const count=bridge?4:lamps.length;
   for(let i=0;i<count;i++){
     const [x,y]=lamps[i],a=.87+.09*sin(t*11+i*2.1)+.04*cos(t*17-i);
     glow(x,y,39,'#ff8d18',a*.4);
     glow(x,y,10,'#ffbb48',a*.65);
   }
   for(let i=0;i<41;i++){
     c.save();const shift=(i*3.1+t*.13)%1;
     c.globalAlpha=sin(shift*PI)*(.32+.2*sin(i+t*1.3));
     box((i*119.63+sin(i+t*.95)*13+960)%960,((i*75.13)%438)+90-83*shift,i%4?1:2,1,'#ffe4a5');c.restore();
   }
 }
 function shadow(x,y,w,f){
   c.save();c.translate(x,y);c.scale(1,.235);
   const g=c.createRadialGradient(0,0,0,0,0,w);
   g.addColorStop(0,'#100718fe');g.addColorStop(.72,'#100718c1');g.addColorStop(1,'#13091700');
   c.globalAlpha=f;c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore();
 }
 function enemy(p,t){
   const bat=p.key==='whistle',k=p.key==='keeper',alarm=!!warn;
   const x=round(p.x)+(k?-21:bat?45:0),y=round(p.y)+(k?45:0),w=p.w;
   const alert=alarm&&(warn===p||!bridge);
   if(bat){
     const pose=alert?2:Math.floor(t*6)%2,py=y-172+round(4*sin(t*(alert?6:4)));
     c.drawImage(im.whistleField,128*pose,0,128,128,x-round(w/2),py,w,w);
     glow(x,py+37,25,'#ff9b24',.13+.1*sin(t*4));
     return
   }
   shadow(x,y-3,k?143:161,.94);
   c.save();c.translate(x,y);
   if(k)c.globalAlpha=.64+.36*clamp((hero.y-271)/45);
   else c.scale(-1,1);
   boss(c,t,alert,w);
   if(k){
     glow(33,-81,alert?53:33,'#ff9433',.29+.12*sin(t*4));
     glow(60,-176,21,'#00dafa',alert?.44:.23)
   }else glow(25,-133,45,'#ff8b23',.2+.16*cos(t*(alert?7:2)));
   c.restore();
 }
 function notices(motion,t){
   if(!warn)return;
   // Keep the warning crisp and visible even as the camera changes scale.
   const {z,x:left,y:top}=camera;
   const bat=warn.key==='whistle';
   const x=round((warn.x+(bridge?-120:bat?0:-73))*z-left);
   const y=max(24,round((bridge?75:bat?120:122)*z-top-25
       -(motion?max(0,9-50*warnAge)+sin(5*t)*2:0)));
   FieldBoss.badge(c,x,y);
   if(motion&&warnAge<.5)glow(x,y,30,'#ff8122',.44*(1-warnAge*2))
 }
 function caption(motion){
   c.save();
   const veil=c.createLinearGradient(0,0,292,0);
   veil.addColorStop(0,'#080618ef');veil.addColorStop(.57,'#14091dbd');veil.addColorStop(1,'#11071a00');
   box(0,17,292,76,veil);
   words(bridge?'LARKWELL':'CINDERWICK',26,31,gold,3);
   box(26,53,167,1,'#db9e59');star(193,53,4,gold);
   words(bridge?'Bell Bridge':'The Copper Lift',26,63,cream,2);
   const tip=cleared?(bridge?'Bridge clear':'Lift clear'):bridge?'Bell Keeper':'Slagback  ·  Tinwhistle';
   const w=RidgeType.width(tip,1);
   const shade=c.createLinearGradient(960,0,960-w-104,0);
   shade.addColorStop(0,'#080618ee');shade.addColorStop(.67,'#14091dcb');shade.addColorStop(1,'#08061800');
   box(960-w-104,17,w+104,50,shade);
   const col=cleared?'#9df2cf':warn?'#ff9d74':gold;
   rhomb(915-w,41,6,ink);rhomb(915-w,41,5,col);rhomb(915-w,41,3,warn?'#bd291c':'#61402e');
   words(tip,932,34,cleared?col:cream,1,'right');
   const a=motion?max(.83,1-walkingTime*.23):1;
   box(0,462,960,78,grad(462,78,['#06051400','#090619a5','#050413eb']));
   c.globalAlpha=a;
   // Keep the middle open so a hero approaching from the south is visible.
   words('WASD',26,504,gold);words('Move',87,504,cream);
   words('Shift',169,504,gold);words('Run',222,504,cream);
   words('B',290,504,gold);words('Study',311,504,cream);
   words('H',828,504,gold);words('Pause',855,504,cream);
   const tip2=cleared?(bridge?'Cross the bridge':'Board the lift'):bridge?'E   Fight the Keeper':'E   Fight for the lift';
   words(tip2,789,504,warn?'#ffe1a5':cream,1,'right');
   c.restore();
 }
 function draw(clock,motion=true){
   c.save();c.imageSmoothingEnabled=false;
   const t=motion?clock:0;
   c.save();c.translate(-camera.x,-camera.y);c.scale(camera.z,camera.z);
   backdrop(t);
   // Draw the traveler in front of the guards on either approach.
   for(const m of monsters)enemy(m,t);
   TideActors.draw(c,im,{...hero,reduced:!motion});
   if(!bridge&&hero.y<264&&hero.x<540){
     // Redraw the original ridge silhouette over boots on the far path.
     c.save();c.clip(occluder);c.drawImage(room,0,0,960,540);c.restore();
   }
   c.restore();
   BrokenBell.focus(c,hero.x*camera.z-camera.x,hero.y*camera.z-camera.y);
   notices(motion,t);
   caption(motion);c.restore();
 }
 return {state,update,draw};
};
