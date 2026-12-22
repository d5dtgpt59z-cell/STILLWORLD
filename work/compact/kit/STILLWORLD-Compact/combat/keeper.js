// Bell Bridge • key drawings for the Keeper. All joints are in bell0's
// native pixel space. The scene owns the timeline and the stage transform.
window.KeeperPoses=function(rig){
 'use strict';
 const {frames,part,put,step,ramp,hold}=rig;
 const {sin,cos,round:R,min,max,PI,floor}=Math,rad=PI/180;
 const ink='#100d22',stone='#34314a',gold='#ffc96b',ice='#62ffec';
 const skull=[182,53,192,24,237,29,241,66,230,91,225,114,216,118,205,115,193,107,191,96];
 const sleeve=[42,192,56,169,78,160,98,155,113,158,126,169,132,187,136,202,143,217,141,242,153,257,154,298,69,298,72,248,61,232];
 const fist=[217,208,224,193,242,177,269,167,278,179,278,190,285,205,283,240,307,250,306,300,212,300,213,247,218,240];
 const pennant=[-1,135,46,103,78,83,69,119,54,163,41,212,48,229,24,261,-1,271];
 const hood=part(0,skull);
 const gaze=part(3,[134,24,187,15,191,62,184,72,159,75,151,61,137,58]);
 const legs=part(3,[53,286,79,205,112,166,179,162,230,200,269,279,265,286]);
 const upper=part(0,[52,121,69,99,107,97,106,149,93,155,64,170,52,177]);
 const upperR=part(1,[195,114,220,82,237,76,263,88,262,122,215,145,199,139]);
 const jointStone=part(0,[65,135,91,121,110,132,105,155,76,163,57,176]);
 const elbowStone=part(0,[220,133,249,135,262,145,271,165,252,174,232,183,217,174]);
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
 const chain=part(0,[135,119,149,118,147,141,146,158,130,161,129,150]);
 const freeHand=part(1,[183,-1,303,-1,303,92,292,98,278,98,267,84,245,80,224,58,191,65]);
 const openLeft=part(3,[7,134,63,116,88,121,91,138,109,143,105,167,109,202,85,221,27,223,9,184]);
 const openRight=part(3,[207,158,230,129,268,117,306,108,311,178,307,211,243,208,222,197]);
 const axle=part(0,[129,64,133,24,124,16,137,0,152,13,143,23,140,25,135,63]);
 // Reconstruct the hidden half from the upper spokes. Rotate the two
 // gears in opposition, in short, weighted ratchet steps.
 function gear(x,y,r){
   const wheel=document.createElement('canvas');wheel.width=wheel.height=2*r;
   const g=wheel.getContext('2d');g.imageSmoothingEnabled=false;
   g.translate(r,r);
   for(let i=0;i<6;i++){
     g.save();g.beginPath();g.moveTo(0,0);g.arc(0,0,r,PI*4/3-.012,PI*5/3+.012);g.closePath();g.clip();
     g.drawImage(frames[0],-x,-y);g.restore();g.rotate(PI/3)
   }
   return wheel
 }
 const wheel=gear(132,73,74),cog=gear(57,90,29);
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
   stroke(ink,width+3,x,y,u,v);stroke('#251f34',width-3,x,y,u,v);
   const a=Math.atan2(v-y,u-x)/rad;
   put(c,upperR,231,109,(x+u)/2,(y+v)/2,a+26);
   put(c,elbowStone,244,155,u,v,a-73);
   c.restore()
 }
 function socket(x,y,r){
   disk(x,y,r+2,r+2,ink);
   put(c,jointStone,83,144,x,y,15);
 }
 function glowSeam(k,w,points){
   stroke('#075967',w+3,...points);stroke(k,w,...points)
 }
 // A single suspended pivot. The striker lags the shell, especially on
 // the reversal after Last Toll. The mark is attached to the bell lip.
 function chime(a,swing,charge,broken){
   c.save();c.translate(193,133);c.rotate(a*rad);c.translate(-193,-133);
   stroke(ink,6,192,132,185,160);stroke(gold,2,192,132,185,160);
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
 function farArm(lift,open,impact,heat,spread,thrust){
   if(open>.03){
     const x=252+R(9*spread),y=231-R(78*open);
     joint(227,130,x-5,y,37);put(c,pauldron,229,138,228,136,4-26*open);
     put(c,openRight,255,163,x,y,42-48*open);
     return [x+21,y-6]
   }
   // Stone Fist closes the elbow under the shoulder before punching
   // across the bridge. Hammerfall carries the same mass overhead.
   
   const a=rad*(76-(thrust?-28:103)*lift-43*thrust*impact);
   const ex=218+60*cos(a)+13*thrust*impact,ey=134+65*sin(a);
   const b=rad*(75-(thrust?105:191)*lift-57*thrust*impact);
   const x=ex+(72+5*lift+8*thrust*impact)*cos(b),y=ey+72*sin(b);

   joint(217,133,ex,ey,37);
   put(c,pauldron,230,124,227,126,thrust?10*lift-38*impact:-66*lift);
   socket(ex,ey,23);
   joint(ex,ey,x,y,36);
   put(c,upperR,230,109,ex+R(11*cos(b)),ey+R(11*sin(b)),b/rad+22);
   put(c,elbowStone,242,153,ex,ey,a/rad-80);
   if(!thrust&&lift>.42){
     put(c,freeHand,240,40,x,y,b/rad+116);
   }else{
     put(c,offArm,255,262,x,y,b/rad-75);
   }
   if(heat>.04&&(lift>.1||thrust&&impact>.09)){
     c.save();c.globalAlpha*=heat;
     const seam=[];
     for(const [amount,w] of [[.08,0],[.3,5],[.4,0],[.53,2],[.79,-3],[.91,1]]){
       seam.push(ex+(x-ex)*amount-w*sin(b),ey+(y-ey)*amount+w*cos(b))
     }
     glowSeam(heat>.89?gold:ice,1.4,seam);
     c.restore()
   }
   return [x,y]
 }
 function nearArm(dx,dy,open,spread,heat){
   if(open>.03){
     const x=100-38*open-7*spread,y=241-75*open;
     joint(89,117,x-13,y-12,39);
     put(c,upper,84,115,87+dx,108+dy,16*open);
     put(c,openLeft,62,170,x,y,-54+59*open);
     return
   }
   // Keep the granite knuckles planted while the shoulder loads up.
   put(c,upper,84,118,85+dx,117+dy,R(dx*.8));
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
   const {move,q,fall,hurt,stage,phase,power}=state;
   const t=state.t-max(0,fall-.30);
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
     const prepare=crush?hold(q,-.52,-.26,-.152,-.006):hold(q,-.53,-.29,-.17,-.004);
     lift=prepare;
     contact=crush?hold(q,-.105,-.004,.066,.38):hold(q,-.161,-.008,.085,.415);
     dx+=(crush?-8:-13)*prepare+(crush?9:16)*contact;dy+=7*gather-(crush?12:-4)*prepare+(crush?14:-4)*contact;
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
   put(c,legs,155,284,114,290);
   put(c,coat,72,99,72+dx,99+dy,swing);
   const fistPos=farArm(lift,open,contact,heat,spread,move==='fist'?1:0);
   c.save();c.translate(dx,dy);
   const gearTurn=tick(t*(broken?4.5:1.4))*(broken?13:6)+turn-45*damage;
   put(c,wheel,74,74,132,72,gearTurn);
   put(c,cog,29,29,55,94,-gearTurn*2.54);
   put(c,axle,132,72,132,72,turn*.36+sin(t*.95)*6);
   disk(148,161,58,54,ink);
   disk(175,163,44,55,'#171833');
   put(c,chest,100,150);
   c.save();c.beginPath();c.moveTo(149,193);c.lineTo(158,153);c.quadraticCurveTo(172,119,206,130);
   c.lineTo(222,151);c.lineTo(212,202);c.lineTo(206,210);c.lineTo(146,207);c.closePath();
   c.fillStyle='#090d21';c.fill();c.clip();
   for(let j=0;j<5;j++)stroke('#123147',3,160+13*j,135,160+12*j,207);
   glowSeam(ice,1.25,[152,190,159,182,160,167,165,163,164,146]);
   glowSeam(ice,1.25,[212,155,209,163,213,168,212,181,207,188]);
   c.restore();
   put(c,arch,196,138);
   if(open>.48)put(c,gaze,162,61,204,103,nod+11);
   else put(c,hood,209,108,209,108+R(contact*4),nod);
   put(c,shoulder,109,117);
   put(c,chain,144,127,144,127,swing*1.4);
   const detach=die?ramp(fall,.08,.46):0;
   c.translate(-8*detach,59*detach);
   const lip=chime(R(bellAngle+detach*70),pendulum,charge,broken);
   c.restore();
   nearArm(dx,dy,open,spread,heat);
   if(broken){
     // A second, warm light leaks through the armour as the mechanism
     // winds out of time. Leave the cold pulse inside the bell.
     c.save();c.translate(dx,dy);c.globalAlpha*=.55+.4*stress;
     for(let j=0;j<8;j++){
       const a=gearTurn*rad+j*PI/4;
       if(sin(a)>.05)continue;
       const x=132+59*cos(a),y=72+59*sin(a);
       disk(x,y,3,3,'#913521');disk(x,y,2,2,gold)
     }
     c.restore()
   }
   if(heat>.03){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=heat;
     stroke('#ff842a',2,78+dx,158+dy,82+dx,145+dy,90+dx,140+dy,92+dx,131+dy);
     stroke('#ffb043',2,176,250,183,243,179,235,188,228);
     for(let j=0;j<11;j++){
       const u=(t*(.52+.03*(j%4))+j*.61803)%1,xx=94+sin(j*43+t)*78,yy=224-145*u;
       c.fillStyle=j%3?'#ff9418':'#ffeb91';c.fillRect(R(xx),R(yy),2,R(2+sin(u*PI)*4))
     }
     c.restore()
   }
   const raised=open>.48,a=(nod+(raised?11:0))*rad,u=raised?9:2;
   const eye=[dx+(raised?204:209)+u*cos(a)+8*sin(a),dy+(raised?103:108+R(contact*4))+u*sin(a)-8*cos(a)];
   return {eye,fist:fistPos,
     bell:[dx+lip[0]-8*detach,dy+lip[1]+59*detach],charge,heat,contact,open}
 }
};
