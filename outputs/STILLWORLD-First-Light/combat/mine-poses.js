// Copper Lift · Tinwhistle and Slagback
// The 320px drawings are registered in their original atlas coordinates.
// Each hinge carries its own rounded pin. All masks are made at init.
window.MinePoses=function(api){
  'use strict';
  const {id,part,put,step,ramp,hold}=api;
  const {PI,sin,cos,round:R}=Math,rad=PI/180,tau=2*PI;
  const wave=(t,cycle=1)=>sin(t*tau/cycle);
  function hinge(c,px,py,x,y,angle){
    c.translate(R(x),R(y));c.rotate(angle*rad);c.translate(-px,-py);
    const u=cos(angle*rad),v=sin(angle*rad);
    return (a,b)=>[R(x+(a-px)*u-(b-py)*v),R(y+(a-px)*v+(b-py)*u)]
  }
  function fill(c,col,p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fillStyle=col;c.fill()
  }
  function box(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(R(x),R(y),w,h)}
  function brass(c,x,y){
    for(const [d,k] of [[7,'#380c1f'],[5,'#b4551c'],[3,'#ffdd67'],[2,'#592431']]){
      box(c,k,x-d,y-d+2,2*d+1,2*d-3);
      if(d>2)box(c,k,x-d+2,y-d,2*d-3,2*d+1)
    }
  }
  // Tinwhistle's hinge rotates the wing membrane, then the claws catch up
  // with that movement a beat later. Its pressure cylinder telescopes.
  function whistle(){
    const near=[0,50,109,50,115,120,116,140,132,155,137,162,135,176,129,181,120,182,119,190,113,194,108,221,0,221];
    const far=[219,157,226,143,234,118,236,77,317,65,318,228,224,222,220,213,219,194,220,187,222,183,227,183,243,184,244,157,223,157];
    const footA=[103,242,130,232,151,237,154,282,101,285];
    const footB=[167,239,201,235,211,285,157,286];
    const stack=[141,22,216,22,198,105,194,111,162,110,151,86];
    const torsoPoly=[108,20,230,20,229,98,224,122,218,138,219,155,248,155,246,187,220,185,220,220,195,235,169,239,144,239,126,232,110,232,107,204,106,141,100,119];
    const body=part(0,torsoPoly,[near,stack,footA,footB]),L=part(0,near),F=part(0,far);
    const legA=part(0,footA),legB=part(0,footB),pipe=part(0,stack);
    const leftWind=[32,134,111,127,123,135,120,165,139,218,153,240,151,251,144,255,136,278,28,277];
    const rightWind=[212,144,276,113,307,284,182,279,182,256,182,242,193,225,199,211,208,194,217,182,231,181,237,171,235,156,216,157];
    const windBody=part(1,[39,19,273,19,274,280,44,282],[leftWind,rightWind]);
    const tuckedL=part(1,leftWind),tuckedR=part(1,rightWind);
    const sweep=[11,87,63,87,132,102,169,159,189,169,184,189,174,197,145,197,114,205,100,215,34,213,10,180];
    const talons=[76,190,107,197,125,199,141,218,156,235,159,251,142,278,79,268];
    const bell=[239,181,258,161,319,153,318,237,247,221,241,206];
    const shout=part(2,[75,40,319,46,319,274,117,280,113,201,103,179],[sweep,talons,bell]);
    const rushL=part(2,sweep),rushFeet=part(2,talons,[sweep]),trumpet=part(2,bell);
    const low=[31,165,107,165,127,182,121,208,121,250,112,290,34,289];
    const high=[177,138,177,104,176,41,285,23,301,177,217,188,208,181,207,164,215,158,210,134,191,129];
    const jolt=part(3,[40,15,287,16,285,291,51,288],[low,high]);
    const droop=part(3,low),flail=part(3,high);
    function hover(c,t,beat,tilt,clench=0,jet=0){
      const f=sin(beat-.22),a=cos(beat),lag=sin(beat-.86);
      const x=168+jet*8,y=165+3*lag+clench*6;
      const point=hinge(c,168,165,x,y,tilt+1.7*lag);
      put(c,F,218,166,218,166,14+23*f+clench*21);
      put(c,legB,184,240,184,239,17*lag+jet*22);
      put(c,legA,145,239,145,238,14*sin(beat-.68)+jet*32);
      fill(c,'#351626',[126,155,155,168,167,219,152,233,136,229,123,202]);
      const piston=R(5*a-clench*6+jet*5);
      fill(c,'#59221a',[161,101-piston,194,101-piston,192,118,164,118]);
      box(c,'#ffd756',185,99-piston,4,17+piston);
      put(c,pipe,178,111,178,111-piston);
      put(c,body,0,0);
      // Pressure relief just above the brass collar.
      if(piston>5){
        box(c,'#ffb448',165,102-piston,23,2);
        box(c,'#fff8ba',179,102-piston,9,1)
      }
      put(c,L,126,169,126,169,-15-24*f-clench*23);
      brass(c,126,169);
      // The vent wheel advances one tooth on each downstroke.
      const wheel=beat/6+jet*2.3;
      for(let i=0;i<6;i++){
        const r=wheel+i*PI/3,v=9*cos(r),u=11*sin(r);
        box(c,'#ffd474',184+v-u*.48,218+u,2,2)
      }
      if(!jet&&(t+1.2)%3.13<.097){
        fill(c,'#401221',[167,145,197,155,193,161,173,155]);
        fill(c,'#701a22',[202,155,214,145,213,157,202,160])
      }
      return {eye:point(186,150),bell:point(234,171)}
    }
    return function animate(c,{t,move,q,hurt,fall}){
      if(fall>.30)t-=fall-.30;
      const beat=t*13.15+.65,shriek=move==='shriek';
      c.save();let res;
      if(fall>=0||hurt>=0&&hurt<.26){
        const f=fall>=0?step(fall,0,.3):0,v=fall>=0?1:hold(hurt,-.09,.04,.095,.28);
        const pt=hinge(c,154,183,157,181+f*26,-12*v-39*f+4*sin(t*20));
        put(c,flail,181,151,181,151,13*wave(t,.26)-f*46);
        put(c,jolt,0,0);put(c,droop,114,189,114,189,17*wave(t,.24)+31*f);
        res={eye:pt(147,156),bell:pt(202,142)}
      }else if(hurt>=0){
        const d=1-step(hurt,.26,.42);
        res=hover(c,t,beat,-14*d,d*.52)
      }else if(move&&q>-.53&&q<-.362){
        const wind=hold(q,-.54,-.455,-.418,-.344);
        const pt=hinge(c,171,173,168,173+wind*6,-8*wind);
        fill(c,'#662a2f',[113,154,154,172,153,247,140,259,131,231,111,161]);
        put(c,tuckedR,223,159,223,159,-15*(1-wind));
        put(c,windBody,0,0);put(c,tuckedL,110,149,110,149,15*(1-wind));
        res={eye:pt(163,156),bell:pt(222,171)}
      }else if(shriek&&q>=-.362&&q<.113){
        const attack=hold(q,-.368,-.252,-.034,.138),drum=sin((q+.36)*36);
        const pt=hinge(c,186,181,171+attack*7,168,4-attack*6+drum*1.6);
        fill(c,'#4d1931',[119,224,129,205,159,192,166,216,138,236]);
        put(c,rushFeet,135,222,135,222,19*drum);
        put(c,shout,0,0);
        fill(c,'#48142a',[231,180,259,184,262,198,232,196]);
        box(c,'#aa5924',241,188,16,7);
        put(c,trumpet,247,194,247+4*drum,194,drum*4);
        put(c,rushL,172,181,172,181,sin(beat*1.23)*15);
        brass(c,171,181);
        res={eye:pt(225,174),bell:pt(285+4*drum,191)}
      }else{
        const open=move?hold(q,-.38,-.291,.075,.325):0;
        const recoil=move?hold(q,.073,.165,.243,.483):0;
        const prep=move?hold(q,-.6,-.536,-.366,-.302):0;
        const kick=open*(shriek?-11:10)+recoil*-9;
        res=hover(c,t,beat+open*3,kick,prep+recoil*.43,open)
      }
      c.restore();return res
    }
  }
  // Slagback's feet lock to the ground during its breath and shoulder load.
  // The shoulder plates move first, the jut of the nose follows. Then
  // the forelimbs swing out separately as the hind feet leave the floor.
  function slag(){
    const face=[142,130,190,126,227,127,264,144,310,191,304,234,274,240,247,233,242,239,223,236,206,246,182,237,181,223,152,215,158,201,163,190,144,185];
    const front=[101,239,120,220,139,209,148,205,157,207,155,218,152,224,170,252,162,273,154,278,174,289,175,313,108,313,94,285];
    const feet=[36,266,65,266,77,263,100,273,115,282,161,282,174,274,193,273,212,284,230,280,228,256,283,261,284,316,32,316];
    const plume=[14,201,44,202,60,218,66,228,55,252,55,269,22,271];
    const dorsal=[45,178,82,111,142,68,218,74,230,142,211,152,199,164,171,158,159,161,158,167,148,163,135,170,122,164,107,178,98,175,96,183,86,181,82,188,79,194,67,199,61,205,56,210,45,216];
    const skull=part(0,face,[dorsal]),crest=part(0,dorsal);
    const chassis=part(0,[21,39,305,39,304,310,18,311],[face,front,feet,plume,dorsal]);
    const claws=part(0,feet,[front]),plateLeg=part(0,front),tail=part(0,plume);
    const snout=[136,202,161,190,193,190,214,196,237,211,261,247,265,278,252,284,227,278,200,281,177,274,177,255,155,248,148,234];
    const loaded=part(1,[0,0,320,0,320,320,0,320],[snout]),loadedHead=part(1,snout);
    const launchLeg=[27,256,55,237,62,219,86,212,98,213,117,224,130,264,126,286,98,315,5,315];
    const reaching=[117,217,118,190,140,175,167,181,178,202,196,207,204,218,228,225,248,260,217,281,177,270,161,257,147,255];
    const farPaw=[256,211,275,200,304,202,318,240,282,265,254,248,248,233];
    const bite=[145,166,161,164,174,168,180,158,190,148,201,147,209,149,216,145,219,141,248,149,257,145,287,132,297,179,269,191,254,215,250,231,222,217,198,205,173,192,166,184,154,177];
    const neck=part(2,bite,[reaching,farPaw]);
    const mid=part(2,[0,21,320,21,320,320,0,320],[bite,reaching,launchLeg,farPaw]);
    const backKick=part(2,launchLeg),pounce=part(2,reaching),stretched=part(2,farPaw);
    const paws=[86,259,160,277,205,275,211,243,269,267,288,313,88,310];
    const grab=[138,207,150,189,195,170,224,178,218,212,190,225,163,230,149,225];
    const spine=part(3,[36,20,290,20,294,317,30,317],[grab,paws]);
    const planted=part(3,paws),curl=part(3,grab);
    const ember='#ff9935',edge='#ffef82',shade='#190e25',wool='#26192e';
    function pinFur(c,x,y,X,Y,d){
      c.strokeStyle=shade;c.lineWidth=d;c.lineCap='round';
      c.beginPath();c.moveTo(R(x),R(y));c.lineTo(R(X),R(Y));c.stroke()
    }
    function ready(c,t,load=0,flinch=0){
      const cycle=t*tau/2.22,up=cos(cycle),rest=sin(cycle-.56);
      const dy=R(up*3+17*load-10*flinch),dx=R(2*rest+4*load-8*flinch);
      const nose=2.5*rest+16*load-12*flinch;
      pinFur(c,70,271,91,221+dy,32);
      pinFur(c,199,210+dy,252,270,28);
      put(c,tail,56,231,56+dx,231+dy,12*sin(cycle*1.92-.44)+load*19);
      fill(c,wool,[58,234,93,169+dy,189,140+dy,226,196+dy,208,252+dy,132,270,76,234+dy]);
      put(c,chassis,0,0,dx,dy);
      put(c,claws,0,0);
      put(c,plateLeg,136,286);
      put(c,crest,141,172,141+dx,172+dy,1.1*sin(cycle-.32)-load*4);
      pinFur(c,188+dx,211+dy,220+dx,186+dy,44);
      c.save();
      const pt=hinge(c,189,197,189+dx,197+dy+2*rest,nose);
      put(c,skull,0,0);
      // On the exhale hot light ebbs in the four cuts below its eye.
      c.globalAlpha*=.26+.20*up+.16*load;
      for(let i=0;i<4;i++){
        const x=196+i*7,y=213+i*2;
        fill(c,i%2?ember:edge,[x,y,x+3,y+1,x-1,y+11,x-4,y+10])
      }
      c.restore();
      return {eye:pt(246,206)}
    }
    function compress(c,t,load,down=false){
      // Planted toes remain outside the rocking neck mask.
      pinFur(c,177,260,243,273,21);
      put(c,loaded,0,0);
      const nod=down?4.5:2.1*wave(t,.24)-2*(1-load);
      pinFur(c,172,230,229,245,40);
      pinFur(c,185,258,235,273,21);
      c.save();
      const pt=hinge(c,175,232,175,232,nod);put(c,loadedHead,0,0);
      if(down){
        fill(c,'#291221',[215,245,236,257,231,260,221,258]);
        fill(c,'#9d6850',[217,247,235,257,227,255])
      }
      c.restore();
      return {eye:pt(226,252)}
    }
    function leap(c,t,q){
      const out=step(q,-.24,.016),home=step(q,.055,.355);
      const push=hold(q,-.242,-.112,.022,.29),swing=hold(q,-.175,-.055,.08,.215);
      const y=8*sin(PI*home)-6*sin(PI*out);
      const point=hinge(c,145,211,145,211+y,8*sin(home*PI)-5*sin(out*PI));
      pinFur(c,93,228,176,211,46);
      pinFur(c,199,185,238,221,32);
      put(c,stretched,249,224,247,223,-9*swing+23*home);
      put(c,backKick,100,238,100,238,-18+19*push+28*home);
      put(c,mid,0,0);
      const a=7-12*push-5*home;
      put(c,neck,204,171,204,171,a);
      put(c,pounce,151,200,151,200,-17*swing+18*home);
      return {eye:point(242,168+a*.67)}
    }
    function impact(c,t,hurt,fall){
      const crush=fall>=0?step(fall,0,.30):0;
      const recoil=fall>=0?1:hold(hurt,-.02,.064,.139,.282);
      const bend=-3.5*recoil+7.5*crush;
      const y=R(-recoil*4+23*crush);
      pinFur(c,135,278,178,239+y,33);
      pinFur(c,232,274,199,240+y,31);
      fill(c,shade,[105,260,112,236,235,232,255,264,225,280,212,272,161,283,149,271]);
      put(c,planted,0,0);
      c.save();
      const pt=hinge(c,170,248,170,248+y,bend);
      pinFur(c,161,205,194,195,56);
      pinFur(c,201,196,221,197,21);
      put(c,spine,0,0);put(c,curl,163,209,163,209,16*wave(t,.31)+27*crush);
      c.restore();
      return {eye:pt(198,158)}
    }
    return function animate(c,{t,move,q,hurt,fall}){
      if(fall>.30)t-=fall-.30;
      c.save();let res;
      if(fall>=0){
        if(fall<.11)res=impact(c,t,hurt,fall);
        else if(fall<.214)res=ready(c,t,step(fall,.11,.216),1-step(fall,.11,.17));
        else res=compress(c,t,1,true)
      }else if(hurt>=0){
        if(hurt<.241)res=impact(c,t,hurt,-1);
        else res=ready(c,t,.27*hold(hurt,.27,.32,.36,.418),1-step(hurt,.241,.33))
      }else if(move==='coals'||move==='surge'||move==='spume'){
        if(q<-.43)res=ready(c,t,step(q,-.56,-.43));
        else if(q<-.245)res=compress(c,t,step(q,-.44,-.28));
        else if(q<.319)res=leap(c,t,q);
        else if(q<.399)res=compress(c,t,1-step(q,.319,.399));
        else res=ready(c,t,1-ramp(q,.397,.548))
      }else res=ready(c,t);
      c.restore();return res
    }
  }
  return id==='whistle'?whistle():slag()
};
