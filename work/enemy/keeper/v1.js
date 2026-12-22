// Bell Bridge • key drawings for the Keeper. All joints are in bell0's
// native pixel space. The scene owns the timeline and the stage transform.
window.KeeperPoses=function(rig){
 'use strict';
 const {frames,part,put,step,ramp,hold,mix}=rig;
 const {sin,cos,round:R,min,max,PI,exp,floor}=Math,rad=PI/180;
 const ink='#100d22',stone='#34314a',gold='#ffc96b',ice='#62ffec';
 const skull=[182,53,192,24,237,29,241,66,230,91,225,114,216,118,205,115,193,107,191,96];
 const sleeve=[42,192,56,169,78,160,98,155,113,158,126,169,132,187,136,202,143,217,141,242,153,257,154,298,69,298,72,248,61,232];
 const fist=[217,208,224,193,242,177,269,167,278,179,278,190,285,205,283,240,307,250,306,300,212,300,213,247,218,240];
 const pennant=[-1,135,46,103,78,83,69,119,54,163,41,212,48,229,24,261,-1,271];
 const hood=part(0,skull);
 const gaze=part(3,[134,24,187,15,191,62,184,72,159,75,151,61,137,58]);
 const legs=part(0,[23,299,34,251,70,216,123,210,172,193,203,218,208,244,217,255,217,300],[sleeve]);
 const coat=part(0,pennant);
 const arm=part(0,sleeve);
 const offArm=part(0,fist);
 const pauldron=part(0,[208,102,238,101,273,111,282,167,262,194,239,196,219,162]);
 const hanging=[153,199,158,183,162,155,166,137,189,127,213,138,216,172,222,216,173,217];
 const chest=part(0,[53,134,64,96,87,80,99,71,117,69,144,79,162,71,183,74,203,89,223,98,241,139,228,166,209,216,190,232,126,244,65,218,44,181],[skull,hanging,sleeve]);
 const shoulder=part(0,[54,132,64,101,86,77,119,71,144,85,151,159,136,172,124,180,98,156,60,168,52,156]);
 // The brass moulding and carved skirt move independently of the clapper.
 const bell=part(0,[188,131,195,135,193,149,201,155,208,161,212,169,212,185,217,199,215,204,205,205,191,204,172,203,153,200,152,195,157,187,163,163,171,155,178,152,185,148]);
 const clapper=part(0,[182,200,190,200,193,204,191,209,186,212,180,208,180,204]);
 const arch=part(0,[139,182,146,136,164,111,203,112,223,137,224,182,217,206,214,184,216,151,208,137,195,133,177,136,165,146,157,173,150,192,147,193]);
 const inside=part(3,[135,118,145,95,172,83,199,89,212,119,209,151,195,174,160,176,137,151]);
 const chain=part(0,[135,119,149,118,147,141,146,158,130,161,129,150]);
 const freeHand=part(1,[179,20,225,-5,301,-2,303,76,292,95,277,86,275,93,246,82,223,58,183,53]);
 const openLeft=part(3,[7,134,63,116,88,121,91,138,109,143,105,167,109,202,85,221,27,223,9,184]);
 const openRight=part(3,[207,158,230,129,268,117,306,108,311,178,307,211,243,208,222,197]);
 const axle=part(0,[118,63,124,6,139,0,153,13,148,34,140,35,137,64]);
 // Reconstruct the hidden half from the upper spokes. Rotate the two
 // gears in opposition, in short, weighted ratchet steps.
 function gear(x,y,r){
   const wheel=document.createElement('canvas');wheel.width=wheel.height=2*r;
   const g=wheel.getContext('2d');g.imageSmoothingEnabled=false;
   g.translate(r,r);
   for(let i=0;i<2;i++){
     g.save();g.beginPath();g.arc(0,0,r,PI,PI*2);g.closePath();g.clip();
     g.drawImage(frames[0],-x,-y);g.restore();g.rotate(PI)
   }
   return wheel
 }
 const wheel=gear(132,72,72),cog=gear(57,90,29);
 let c;
 function stroke(k,w,...pts){
   c.strokeStyle=k;c.lineWidth=w;c.lineJoin='round';c.beginPath();
   c.moveTo(R(pts[0]),R(pts[1]));
   for(let j=2;j<pts.length;j+=2)c.lineTo(R(pts[j]),R(pts[j+1]));c.stroke()
 }
 function disk(x,y,w,h,k){
   c.beginPath();c.ellipse(R(x),R(y),w,h,0,0,2*PI);c.fillStyle=k;c.fill()
 }
 function joint(x,y,u,v,width){
    c.save();c.lineCap='round';
    stroke(ink,width+6,x,y,u,v);stroke('#232038',width,x,y,u,v);
    stroke(stone,width*.67,x+4,y,u+4,v);
    stroke('#52485b',width*.28,x+10,y,u+9,v);
    stroke('#16162f',3,x,y,u-3,v);
    c.restore()
 }
 function socket(x,y,r){
   disk(x,y,r+2,r+2,ink);disk(x,y,r,r,'#44384c');
   disk(x+2,y,r-4,r-3,'#1c1a30');disk(x+5,y-3,r-8,r-8,stone)
 }
 function glowSeam(k,w,points){
   stroke('#075967',w+3,...points);stroke(k,w,...points)
 }
 // A single suspended pivot. The striker lags the shell, especially on
 // the reversal after Last Toll. The mark is attached to the bell lip.
 function chime(a,swing,charge,broken){
   c.save();c.translate(193,133);c.rotate(a*rad);c.translate(-193,-133);
   disk(184,201,32,6,ink);
   disk(184,201,29,5,broken?'#4d1c34':'#044352');
   disk(184,201,22,3,broken?'#e96628':'#10b9ab');
   const x=185+R(15*sin(swing*rad)),y=206-R(5*(1-cos(swing*rad)));
   stroke(ink,6,185,186,x,y);stroke('#ab6230',2,185,186,x,y);
   put(c,clapper,186,206,x,y);
   disk(x+1,y-1,3,2,gold);
   put(c,bell,192,134);
   if(charge>.01){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=charge*.72;
     stroke(broken?'#ffa244':ice,2,154,197,171,195,186,196,202,198,215,202);
     stroke(gold,1,164,171,178,168,198,170,208,173);
     c.restore()
   }
   c.restore();
   return [193-9*cos(a*rad)-67*sin(a*rad),133-9*sin(a*rad)+67*cos(a*rad)]
 }
 function farArm(lift,open,impact,heat,spread){
   if(open>.03){
     const x=252+R(9*spread),y=231-R(78*open);
     joint(227,130,x-5,y,43);put(c,pauldron,229,138,228,136,4-26*open);
     put(c,openRight,255,163,x,y,42-48*open);
     return [x+21,y-6]
   }
   const a=rad*(76-103*lift),ex=219+65*cos(a),ey=136+65*sin(a);
   const b=rad*(75-191*lift),x=ex+(72+5*lift)*cos(b),y=ey+72*sin(b);
   joint(217,133,ex,ey,43);
   put(c,pauldron,230,124,227,126,-66*lift);
   socket(ex,ey,23);
   joint(ex,ey,x,y,39);
   if(lift>.42){
     put(c,freeHand,240,40,x,y,b/rad+116);
   }else{
     put(c,offArm,255,262,x,y,b/rad-75);
   }
   if(heat>.04){
     c.save();c.globalAlpha*=heat;
     glowSeam(heat>.89?gold:ice,1.6,[ex,ey,.53*ex+.47*x-4,.53*ey+.47*y+4,x-3,y+17,x+3,y+4]);
     c.restore()
   }
   return [x,y]
 }
 function nearArm(dx,dy,open,spread,impact,heat){
   if(open>.03){
     const x=100-38*open-7*spread,y=241-75*open;
     joint(89,117,x-13,y-12,49);
     put(c,openLeft,62,170,x,y,-54+59*open);
     return
   }
   // Keep the granite knuckles planted while the shoulder loads up.
   joint(86+dx,132+dy,87,180,47);
   put(c,arm,106,290,106,290,R((dx*.53-dy*.1)*.85));
   if(heat>.01){
     c.save();c.globalAlpha*=heat;
     glowSeam(gold,1.5,[107,211,109,221,114,226,116,238,108,245]);
     c.restore()
   }
 }
 function tick(t){
   const f=floor(t),p=t-f;
   return f+ramp(p,0,.3)+.07*sin(PI*step(p,.3,.62))
 }
 return function draw(context,state){
   c=context;
   const {t,move,q,fall,hurt,stage,phase,power}=state;
   const broken=stage===2,die=fall>=0,hit=hurt>=0;
   const toll=move==='toll',crush=move==='crush',smash=move==='fist'||crush;
   const breathing=sin(t*(broken?3.05:1.84));
   const shake=broken?sin(t*23.7)+.65*sin(t*46):0;
   const stress=broken?.7+.26*sin(7*t)+.04*shake:0;
   let dx=0,dy=R(3.1*breathing),nod=3*breathing,spread=0;
   let lift=0,open=0,contact=0,charge=0,turn=0;
   let bellAngle=sin(t*2.96)*7+3,pendulum=sin(t*2.96-1.2)*25;
   if(broken){
     bellAngle+=6*sin(t*5.9);pendulum+=19*sin(t*4.8-.4);
     dx+=2*shake;dy+=shake;nod+=3*shake;
   }
   if(phase>=0){
     const v=hold(phase,.07,.38,1.1,1.51);
     open=v;spread=.6+sin(phase*9)*.47;turn=phase*155;
     dy+=9*hold(phase,0,.12,.16,.32)-17*v;
     nod-=v*18;bellAngle+=v*(21*sin(phase*13));pendulum+=v*58*sin(phase*13-2);
     charge=v
   }else if(smash&&!hit&&!die){
     const gather=hold(q,-.60,-.47,-.44,-.26);
     const prepare=crush?hold(q,-.5,-.20,-.156,-.006):hold(q,-.53,-.265,-.205,-.016);
     lift=prepare*(crush?1:.77);
     contact=hold(q,-.105,-.004,.066,.38);
     dx+=-8*prepare+12*contact;dy+=7*gather-(crush?12:6)*prepare+12*contact;
     nod+=-10*prepare+15*contact;
     bellAngle+=-7*prepare+contact*21-9*hold(q,.16,.3,.35,.55);
     pendulum+=32*sin(16*q)*hold(q,-.25,-.02,.18,.52);
     charge=hold(q,-.42,-.17,-.04,.23)
   }else if(toll&&!hit&&!die){
     open=hold(q,-.51,-.16,.17,.52);spread=sin((q+.45)*4);
     const gather=hold(q,-.6,-.5,-.47,-.28);
     dy+=8*gather-14*open;nod-=17*open;
     bellAngle+=open*28*sin(q*10+.7);pendulum+=open*68*sin(q*10-.8);
     charge=hold(q,-.43,-.02,.035,.4);turn=43*open
   }
   if(hit||die){
     const r=die?fall:hurt,u=die?ramp(r,0,.28):0;
     const jolt=hold(r,-.055,.053,.086,.39)*(power>1?1.18:.89);
     dx-=14*jolt;dy+=-8*jolt+u*24;
     nod+=-17*jolt+22*u;bellAngle+=17*sin(r*16)*jolt+u*21;
     pendulum+=54*sin(r*18-.8)*jolt;
     turn-=jolt*14;charge=max(charge,jolt*.47);
     if(die){open=0;lift=0}
   }
   dx=R(dx);dy=R(dy);nod=R(nod);
   const damage=die?ramp(fall,0,.31):0;
   const heat=min(1,stress+charge+damage);
   const swing=4*sin(t*3.8)+(broken?2*shake:0)-lift*13+contact*14-open*8;
   put(c,legs,106,289);
   put(c,coat,72,99,72+dx,99+dy,swing);
   const fistPos=farArm(lift,open,contact,heat,spread);
   c.save();c.translate(dx,dy);
   const gearTurn=tick(t*(broken?4.5:1.4))*(broken?13:6)+turn;
   put(c,wheel,72,72,132,72,gearTurn);
   put(c,cog,29,29,55,94,-gearTurn*2.54);
   put(c,axle,132,72,132,72,turn*.36+sin(t*.95)*6);
   disk(155,151,69,72,ink);
   disk(175,163,44,55,'#171833');
   put(c,chest,100,150);
   put(c,inside,177,119,187,166);
   put(c,arch,196,138);
   if(open>.48)put(c,gaze,162,61,204,103,nod+11);
   else put(c,hood,209,108,209,108+R(contact*4),nod);
   put(c,shoulder,109,117);
   put(c,chain,144,127,144,127,swing*1.4);
   const lip=chime(R(bellAngle),pendulum,charge,broken);
   c.restore();
   nearArm(dx,dy,open,spread,contact,heat);
   if(heat>.03){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=heat;
     stroke('#ff842a',2,78+dx,158+dy,82+dx,145+dy,90+dx,140+dy,92+dx,131+dy);
     stroke('#ffb043',2,177,246,181,234,190,225);
     for(let j=0;j<11;j++){
       const u=(t*(.52+.03*(j%4))+j*.61803)%1,xx=94+sin(j*43+t)*78,yy=224-145*u;
       c.fillStyle=j%3?'#ff9418':'#ffeb91';c.fillRect(R(xx),R(yy),2,R(2+sin(u*PI)*4))
     }
     c.restore()
   }
   return {eye:[dx+211,dy+(open>.48?56:100)+R(contact*4)],fist:fistPos,
     bell:[dx+lip[0],dy+lip[1]],charge,heat,contact,open}
 }
};
