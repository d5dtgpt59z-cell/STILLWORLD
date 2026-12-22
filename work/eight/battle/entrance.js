 // A calling circle opens between the teams. Sample both the companion
 // and the cast from the action clock so pausing preserves the exact cel.
 function visit(s,a,motion){
   const {pet}=a,{trick,evolved}=pet,atlas=im[pet.art];
   const hue={fetch:'#ffba47',rescue:'#7effbb',pounce:'#ffb8ff',haste:'#a9ff68',blaze:'#ff603b',ward:'#69cfff'}[trick];
   const t=motion?a.age:1.27,beat=t-a.impact;
   const pulse=hold(t,0,.24,1.56,2.08),burst=hold(beat,-.19,0,.14,.65);
   const spring=ramp(t,.19,.64),away=ramp(t,1.59,2.04);
   const dive=trick==='pounce'?hold(beat,-.29,0,.036,.48):0;
   const [,,tx,ty]=anchors[s.enemies[a.foe].id];
   const x=R(mix(484,tx+5,dive)+67*(1-spring)+134*away);
   const floor=347,y=R(mix(floor,ty+47,dive)-58*sin(PI*spring)-48*sin(PI*away)-39*sin(PI*dive));
   const k=(evolved?2.6:2.22)*(.52+.48*spring-.42*away-.26*dive);
   c.save();
   c.globalAlpha=pulse*.5;box(-10,-10,980,412,'#080620');
   c.globalAlpha=pulse;
   light(482,267,198,hue,.48*pulse);light(482,floor,110,hue,.6*pulse);
   c.save();c.translate(482,floor);c.scale(1,.21);
   compass(0,0,91+9*burst,t,true);c.restore();
   for(let j=0;j<(evolved?38:22);j++){
     const u=(j*.377+t*.82)%1,angle=j*2.39+t*1.5;
     const X=482+cos(angle)*(55+54*u),Y=floor-205*u+19*sin(angle);
     star(X,Y,R((j%3+2)*sin(PI*u)),j%3?hue:cream)
   }
   if(evolved){
     const ray=hold(t,.16,.49,1.15,1.59);
     c.save();c.globalAlpha*=.53*ray;
     for(let j=0;j<9;j++){
       const d=(j-4)*18;
       line(482+d,floor,482+d*1.24,115+36*cos(j*7+t*5),j%2?hue:cream,j%3+1)
     }
     c.restore()
   }
   const frame=t<.41?10:t<.64?11:t>1.68?11:t>1.56?10:
     trick==='pounce'&&dive>.05?11:trick==='fetch'?15:beat<-.22?6:beat<.29?7:4;
   c.save();c.translate(x,y);c.scale(t<1.55?-1:1,1);
   c.globalAlpha*=ramp(t,.15,.36);
   c.drawImage(atlas,(frame%4)*96,(frame>>2)*96,96,96,-R(48*k),-R(86*k),R(96*k),R(96*k));c.restore();
   if(trick==='blaze'){
     for(const e of s.enemies){
       if(!e.hp&&beat<0)continue;
       const [,,xx,yy]=anchors[e.id];
       for(let j=-1;j<=1;j++){
         const u=ramp(beat,-.48+j*.025,0),a=sin(u*PI);
         if(u<=0||u>=1)continue;
         const X=mix(x-36,xx,u),Y=mix(y-54,yy,u)-a*(53+j*56);
         light(X,Y,47,hue,.87);star(X,Y,14,amber);star(X,Y,8,cream)
       }
       light(xx,yy,129,hue,.81*burst);
       if(beat>=0)for(let j=0;j<16;j++){
         const v=step(beat,0,.51+j%3*.08);
         star(xx+sin(j*2.8)*87*v,yy-(54+j%5*19)*v+25*v*v,R(11*(1-v)),j%3?amber:cream)
       }
     }
   }else if(trick==='pounce'){
     light(tx,ty,94,hue,.57*burst);
     if(beat>=0)for(let j=-1;j<=1;j++){
       const u=ramp(beat,0,.38),w=58*(1-u);
       line(tx+j*18-w,ty+w,tx+j*18+w,ty-w,hue,6);line(tx+j*18-w,ty+w,tx+j*18+w,ty-w,cream,2)
     }
   }else if(burst>0){
     for(const p of s.team){
       if(!p.hp||trick==='fetch'&&p.i!==a.caller)continue;
       const [X,Y]=slots[p.i];
       light(X,Y-60,103,hue,.52*burst);
       if(trick==='fetch')BellIcon(c,'tonic',X-20,Y-125-R(23*burst),2);
       else if(trick==='ward'){
         oval(X,Y-70,64*burst,ice,3,1.16);oval(X,Y-70,58*burst,cream,1,1.16)
       }else{
         for(let j=0;j<11;j++){
           const u=(j*.37+beat*1.8+1)%1;
           const xx=X+47*sin(j*2+u*PI),yy=Y-134*u;
           if(trick==='haste')line(xx-10,yy+14,xx+5,yy-7,hue,2);
           star(xx,yy,R(7*burst*sin(u*PI)),j%2?cream:hue)
         }
       }
     }
   }
   c.restore()
 }
