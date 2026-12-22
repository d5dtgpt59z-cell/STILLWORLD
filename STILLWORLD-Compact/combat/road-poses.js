// Road encounters. Articulated at the native size of the four source cels.
// All joints below are local to the artwork, so contact sockets follow
// the pose even when the stage moves or the camera closes in.
window.RoadPoses=function(tools){
 const {id,frames,part,put,step,ramp,hold,mix,clamp}=tools;
 const {sin,cos,PI,round:R,min,max}=Math,rad=PI/180;
 const all=[0,0,320,0,320,320,0,320];
 function cut(i,pins){
   const out={};
   for(const [k,poly] of Object.entries(pins))out[k]=part(i,poly);
   out.body=part(i,all,Object.values(pins));return out
 }
 function patch(c,k,points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
    c.closePath();c.fillStyle=k;c.fill()
 }
 function orbit(c,x,y,u,v,angle,draw){
    c.save();c.translate(R(u),R(v));c.rotate(angle*rad);c.translate(-x,-y);draw();c.restore()
 }
 function jewel(c,x,y,size,k){
    if(size<1)return;
    x=R(x);y=R(y);
    const n=R(size),d=R(n*.5);
    c.fillStyle=k;c.fillRect(x-1,y-n,2,2*n);c.fillRect(x-n,y-1,2*n,2);
    c.fillRect(x-d,y-2,2*d,4);c.fillStyle='#fff9d7';c.fillRect(x-1,y-1,2,2)
 }
 function glassRay(){
   // Each fin lifts at its gold root. The tail lags a quarter beat behind
   // the leading edge and flexes the opposite way as the body banks.
   const wings=[
     [[48,131,76,34,239,33,242,122,229,128,205,125,191,119,178,121,150,142,107,149],
      [82,159,115,162,164,152,186,165,207,178,149,267,68,253,86,204],
      [84,135,88,170,59,183,55,281,6,282,3,109]],
     [[186,175,183,43,286,31,309,138,245,208,225,186,202,181],
      [41,32,181,25,182,155,198,192,169,202,160,219,137,213,102,210,76,176],
      [108,209,116,225,86,263,30,263,12,166,104,175]],
     [[185,126,147,73,274,71,287,184,265,182,222,150],
      [29,134,84,143,138,143,168,148,205,165,217,206,177,192,140,218,33,193],
      [0,46,112,51,112,129,68,116,0,110]],
     [[61,130,67,34,179,30,182,110,163,124,127,149],
      [123,160,157,147,180,143,217,150,254,204,222,286,112,282,123,197],
      [115,137,115,172,115,225,1,225,4,126]]
   ];
   // Eye, fore and aft roots and base of the tail.
   const anchors=[
     [259,161,139,146,114,166,87,155],
     [247,224,206,182,147,197,107,215],
     [273,208,217,143,172,165,112,102],
     [241,101,149,126,167,156,110,155]
   ];
   const art=wings.map(([top,bottom,tip],i)=>cut(i,{top,bottom,tip}));
   return function draw(c,{t,move,q,hurt,fall}){
     if(fall>.30)t-=fall-.30;
     const falling=fall>=0,hurtTime=falling?fall:hurt,hit=hurtTime>=0;
     const sink=falling?ramp(fall,0,.30):0;
     const attack=!hit&&!!move,glare=move==='glare';
     const beat=t*4.1;
     const rise=attack?hold(q,-.59,-.23,-.16,.37):0;
     const flare=attack?hold(q,-.19,-.018,.066,.47):0;
     const pain=hit?(falling?1:1-ramp(hurtTime,.10,.41)):0;
     const pose=hit&&pain>.28?3:attack&&q>=-.46&&q<-.145?1:attack&&q>=-.145&&q<.236?2:0;
     const frame=art[pose],[ox,oy,ax,ay,bx,by,dx,dy]=anchors[pose];
     const x=R(259+sin(beat)*3-rise*11+flare*10-pain*15-10*sink);
     const y=R(161+cos(beat)*3+rise*(glare?22:31)+flare*25-pain*32+sink*97);
     // Bank through the change in wing silhouettes, pivoting on the eye
     // so the beam stays planted while the tail sweeps over the body.
     const bank=attack?hold(q,-.30,-.078,.108,.34):0;
     const roll=sin(beat-.7)*3+rise*5-flare*(glare?8:4)-pain*8+sink*43+bank*26-(pose===2?26:0);
     let a=7*sin(beat),b=-8*sin(beat-.58),tail=12*sin(beat-1.71);
     if(attack&&pose===0){
       const fold=hold(q,-.58,-.46,-.36,-.19);
       b+=29*fold;tail+=15*fold
     }
     if(pose===1){
       const v=step(q,-.46,-.145);
       a=14-18*sin(v*PI)-19*bank;b=11*sin(v*PI)-9-17*bank;tail+=8*sin(v*PI)+21*bank
     }else if(pose===2){
       const v=step(q,-.145,.236);
       a=-13*cos(PI*v);b=8-16*sin(PI*v);tail=-16*cos(PI*v)
     }else if(pose===3){
       a-=10*pain;b+=6*pain;tail+=12*pain
     }
     orbit(c,ox,oy,x,y,roll,()=>{
       put(c,frame.tip,dx,dy,dx,dy,tail);
       if(pose===0){
         patch(c,'#1c1744',[82,153,160,128,201,129,190,173,143,181,86,162]);
         patch(c,'#365ca3',[108,151,150,138,169,163,155,168])
       }else if(pose===1)patch(c,'#171634',[104,213,141,168,193,182,227,173,243,210,216,231,156,223,114,220]);
       else if(pose===2)patch(c,'#151634',[107,98,138,112,193,139,227,143,252,180,220,209,145,168,125,125]);
       else patch(c,'#171634',[106,161,148,131,191,106,210,135,222,169,199,187,167,176,113,166]);
       put(c,frame.top,ax,ay,ax,ay,a);put(c,frame.bottom,bx,by,bx,by,b);
       put(c,frame.body,0,0);
       if(!hit){
         const strength=max(0,sin(t*3.16))**8;
         jewel(c,ox+2,oy-4,2+strength*6+rise*5,glare?'#ffaf51':'#f6e4ad');
         const spec=max(0,cos(t*3.16+.5))**14;
         jewel(c,ox-18,oy-11,6*spec,'#aefefe')
       }
     });
     return {eye:[x,y]}
   }
 }
 function pallbear(){
   // Shoulder and shrine settle on different beats. The lantern rocks
   // after landing while the weight returns to the paws.
   const post=[
    [123,80,156,62,226,83,230,141,187,144,178,151,148,154,121,146,98,120],
    [103,120,147,83,225,124,220,184,166,177,151,188,123,178,104,168],
    [82,86,105,56,209,90,182,125,125,145,93,139],
    [38,106,85,54,182,82,151,106,86,146,53,136]
   ];
   const head=[
    [182,146,204,141,230,142,245,106,296,150,295,239,245,232,221,252,195,250,172,222,171,187,181,149],
    [180,177,220,180,238,147,290,144,320,298,266,286,230,278,191,258,174,232],
    [170,131,179,128,198,102,256,93,281,179,271,183,254,183,252,200,226,188,202,173,172,154],
    [155,87,223,67,228,177,204,177,198,179,144,159,127,127]
   ];
   const front=[126,204,139,184,160,177,184,182,209,194,223,199,247,211,261,222,266,250,260,278,178,268];
   const rear=[251,192,296,174,317,213,308,239,276,245,262,230,251,215,224,200];
   const art=head.map((face,i)=>cut(i,{face,roof:post[i],...i===2?{front,rear}:{}}));
   const light=[[159,144],[155,170],[135,138],[117,131]];
   const jaw=[[185,191],[180,213],[180,154],[146,142]];
   return function draw(c,{t,move,q,hurt,fall}){
     if(fall>.30)t-=fall-.30;
     const dying=fall>=0,pain=dying?fall:hurt,hit=pain>=0;
     const hurtPose=dying?1:hit?1-ramp(pain,.13,.405):0;
     const attack=!!move&&!hit;
     const gather=attack?hold(q,-.60,-.33,-.26,-.085):0;
     const sweep=attack?step(q,-.216,.155):0;
     const land=attack?hold(q,.124,.24,.274,.503):0;
     // Pass through the standing shoulders on both sides of the leap.
     // Rear claws stay put while the nose lifts out of the crouch.
     const push=attack&&((q>=-.287&&q<-.217)||(q>=.182&&q<.25));
     const pose=hurtPose>.42?3:push?0:attack&&q>=-.217&&q<.182?2:attack&&q>=-.456&&q<.39?1:0;
     const artNow=art[pose],[sx,sy]=light[pose],[nx,ny]=jaw[pose];
     const sag=dying?ramp(fall,.048,.30):0;
     const inhale=sin(t*2.72),nod=sin(t*2.72-.82);
     const breath=2.5*inhale+9*(gather+land)-2*hurtPose;
     const shake=attack?10*hold(q,-.184,-.028,.12,.31)*sin((q+.14)*18):0;
     const pitch=pose===2?mix(-7,11,sweep)+10*(1-step(q,-.217,-.114)):pose===3?-5+11*sag:0;
     
     const lift=pose===2?-9*sin(PI*sweep)-9*(1-sweep):0;
     const lantern=(1.6*nod+shake+4*gather-6*land)-6*hurtPose;
     const raise=attack?hold(q,-.37,-.285,.248,.343):0;
     const headTilt=push?mix(15,-13,q<0?step(q,-.287,-.217):1-step(q,.182,.25)):
       pose===1?nod-3.1*gather-3*land-13*raise:pose===2?2*nod+5*(sweep-.5):2*nod+3*gather+4*land-4*hurtPose+16*sag;
     const upperY=R(pose===1?breath*.33:pose===3?0:breath);
     const pivotY=pose===2?202:300;
     c.save();
     c.translate(160,pivotY+R(lift));c.rotate(pitch*rad);c.translate(-160,-pivotY);
     // Overlap the lower boot layer. Clipping at the lower shins keeps
     // claws planted, including when the head bows to the charge.
     if(pose<2){
       c.save();c.beginPath();c.rect(-28,260,376,74);c.clip();put(c,artNow.body,0,0);c.restore()
     }
     c.save();
     c.translate(0,upperY);
     if(pose===2){
       put(c,artNow.rear,247,204,246,202,12-26*sweep);
       patch(c,'#3c1a37',[146,139,204,148,247,191,232,211,177,221,141,209,118,171])
     }else if(pose===0){
       patch(c,'#401d35',[130,129,208,149,224,219,188,245,164,217,146,197,121,151]);
     }else if(pose===1)patch(c,'#36152f',[118,168,180,160,209,199,257,272,203,257,164,210]);
     else patch(c,'#451934',[85,127,162,121,177,160,135,210,90,167]);
     c.save();
     if(pose<2){c.beginPath();c.rect(-32,-32,384,304-upperY);c.clip()}
     put(c,artNow.body,0,0);c.restore();
     put(c,artNow.face,nx,ny,nx+R(nod*2),ny+R(2*inhale),headTilt);
     if(pose===2)put(c,artNow.front,158,195,157,194,-12+24*sweep);
     orbit(c,sx,sy,sx,sy,lantern,()=>{
       put(c,artNow.roof,0,0);
       const d=.42+.15*sin(t*9.3)+.08*sin(t*14)+.26*gather;
       c.save();c.globalAlpha*=d*(1-sag);c.fillStyle='#fff6a7';
       for(let j=0;j<3;j++)c.fillRect(sx-6+5*j,sy-3,3,9);c.restore()
     });
     c.restore();c.restore();
     const X=R(160+(sx-160)*cos(pitch*rad)-(sy+upperY-pivotY)*sin(pitch*rad));
     const Y=R(pivotY+lift+(sx-160)*sin(pitch*rad)+(sy+upperY-pivotY)*cos(pitch*rad));
     return {eye:[X,Y]}
   }
 }
 function veilcap(){
   // The cap counterbalances the thorax. Paired sickle petals spread
   // just before spore release and fold with a short, delayed flick.
   const cap=[
     [39,14,278,18,289,165,207,141,183,128,158,136,152,155,139,185,102,182,67,207,34,213],
     [27,106,154,49,270,95,307,174,316,263,229,260,220,224,188,193,161,189,139,188,136,202,118,199,97,194,70,205,48,213,17,207],
     [0,39,246,45,252,121,233,184,214,189,191,167,172,181,139,185,117,208,83,204,9,201],
     [15,107,91,20,232,21,247,115,188,116,159,134,153,176,97,209,63,231,4,221]
   ];
   const clawA=[
     [174,186,198,142,207,137,213,158,209,186,197,218,182,235,174,212],
     [133,228,180,209,196,217,174,256,129,281,143,262,152,256,145,247,109,236],
     [190,204,214,198,248,187,281,184,310,184,306,245,239,230,191,214],
     [173,155,188,119,210,146,221,178,199,190,178,171]
   ];
   const clawB=[
     [212,148,219,139,236,167,229,215,208,230,204,207,212,180],
     [195,219,225,218,212,279,181,279,172,260,187,243],
     [237,176,249,139,311,140,312,182,264,181,218,199,223,189],
     [211,146,205,118,247,132,244,188,221,188,216,165]
   ];
   const pin=[[171,128,183,118,182,194,216,176],[192,192,209,203,168,232,183,250],[191,163,218,164,195,201,226,179],[159,123,168,111,191,172,213,154]];
   const lights=[
      [[129,75],[174,59],[203,83]],[[140,125],[169,127],[204,123]],
      [[162,111],[125,113],[97,139]],[[86,96],[112,69],[132,69]]
   ];
   const art=cap.map((crown,i)=>cut(i,{crown,near:clawA[i],far:clawB[i]}));
   return function draw(c,{t,move,q,hurt,fall}){
     if(fall>.30)t-=fall-.30;
     const dying=fall>=0,pain=dying?fall:hurt,hit=pain>=0;
     const hurtPose=dying?1:hit?1-ramp(pain,.10,.402):0;
     const fallOver=dying?ramp(fall,.01,.30):0;
     const attack=!hit&&!!move;
     const crouch=attack?hold(q,-.59,-.41,-.32,-.14)+hold(q,.134,.236,.31,.52):0;
     const burst=attack?hold(q,-.27,-.046,.042,.234):0;
     const pose=hurtPose>.33?3:attack&&q>=-.22&&q<.186?2:attack&&q>=-.487&&q<.424?1:0;
     const [nx,ny,ex,ey,ax,ay,bx,by]=pin[pose],artNow=art[pose];
     const sway=sin(t*3.63),head=sin(t*3.63-.9);
     const pitch=4*head+4*crouch-5*burst-5*hurtPose;
     const xx=R(2*sway+3*burst),yy=R(2*head+2*crouch+2*hurtPose);
     const reach=4*sin(t*4.15)-4*crouch+12*burst+6*hurtPose;
     const roll=-fallOver*19;
     c.save();c.translate(143,300-R(fallOver*18));c.rotate(roll*rad);c.translate(-143,-300);
     const base=[[173,142],[168,209],[190,185],[171,148]][pose];
     patch(c,'#170f27',[base[0]-7,base[1],base[0]+7,base[1],nx+xx+10,ny+yy-7,nx+xx-11,ny+yy-8]);
     if(pose===3)patch(c,'#18142f',[159,111,176,113,181,142,188,164,175,163,165,139]);
     if(pose===2){
       // A visible hinge from the collar to the far, upward-facing petal.
       patch(c,'#1b1636',[200,193,228,190,222,199,196,203]);
       patch(c,'#3d6571',[203,194,226,192,224,195,197,199]);
       patch(c,'#e49d67',[205,195,218,192,225,193,213,195])
     }
     put(c,artNow.body,0,0);
     patch(c,'#24132c',[nx-5,ny,nx+5,ny,nx+xx+8,ny+yy-11,nx+xx-8,ny+yy-13]);
     orbit(c,nx,ny,nx+xx,ny+yy,pitch,()=>{
       if(pose===1){
         patch(c,'#0c888d',[268,194,272,195,265,211,260,222,256,227,256,220]);
         patch(c,'#51fff4',[269,194,271,195,261,216,259,225,257,224,257,219])
       }
       put(c,artNow.crown,0,0);
       const shimmer=max(0,cos(t*4.3));
       for(const [j,[x,y]] of lights[pose].entries()){
         const gleam=clamp(sin(3.1*t+j*.95))**10;
         jewel(c,x,y,(gleam*4.2+4*crouch)*(1-fallOver),'#ffe699')
       }
       if(!hit)jewel(c,ex,ey,(shimmer**8)*4,'#bcfffa')
     });
     put(c,artNow.far,bx,by,bx,by,-reach*.7);
     put(c,artNow.near,ax,ay,ax,ay,reach);
     c.restore();
     const X=nx+xx+(ex-nx)*cos(rad*pitch)-(ey-ny)*sin(rad*pitch);
     const Y=ny+yy+(ex-nx)*sin(rad*pitch)+(ey-ny)*cos(rad*pitch);
     return {eye:[R(143+(X-143)*cos(roll*rad)-(Y-300)*sin(roll*rad)),R(300+(X-143)*sin(roll*rad)+(Y-300)*cos(roll*rad)-18*fallOver)]}
   }
 }
 // Keys turn at the brass shoulder, independently of the pendant's
 // swing. Keep the flight line through the beak when the dive begins.
 function latchwing(){
   const pins=[[175,131,163,190,217,108,161,272],[161,160,156,215,215,158,195,273],
               [180,139,144,187,235,132,57,223],[166,128,201,181,188,96,257,222]];
   const layers=[
     [[23,6,157,6,184,121,165,143,81,186,24,173],[156,190,173,190,190,315,122,315]],
     [[61,5,207,5,173,157,153,170,107,189,58,125],[145,214,165,214,244,295,153,315]],
     [[13,69,123,64,180,131,159,150,18,168],[145,179,149,199,48,281,10,192]],
     [[9,128,168,110,142,207,107,257,6,255],[194,189,209,175,309,207,296,278]]
   ].map(([fan,chain],i)=>cut(i,{fan,chain}));
   return function draw(c,{t,move,q,hurt,fall}){
     const pain=fall>=0||hurt>=0&&hurt<.25;
     const diving=move==='needle';
     const pose=pain?3:!move||q<-.52||q>.39?0:q<-.21||q>.12?1:2;
     const force=move?hold(q,-.51,-.27,.05,.34):0;
     const [ax,ay,hx,hy,ex,ey,bx,by]=pins[pose],{fan,body,chain}=layers[pose];
     const pitch=sin(4.9*t)*3.5+(pain?-6:diving?force*6:0);
     const wing=7*sin(17*t)+3*cos(11*t)+force*(diving?12:-9);
     const swing=12*sin(3.2*t-.41)+(diving?-13:9)*force;
     const rotate=(x,y,m,n,d)=>{
       const u=cos(d*rad),v=sin(d*rad);
       return [R(m+(x-m)*u-(y-n)*v),R(n+(y-n)*u+(x-m)*v)]
     };
     const [px,py]=rotate(bx,by,hx,hy,swing);
     orbit(c,ax,ay,ax,ay,pitch,()=>{
       put(c,chain,hx,hy,hx,hy,swing);
       put(c,fan,ax,ay,ax,ay,wing);
       put(c,body,0,0);
       jewel(c,ex,ey,1.8+3*force,'#65ffff');
       jewel(c,px,py,2.2+2*sin(t*5)+5*force,'#ffdf80');
       if(pose===0)for(let j=0;j<6;j++){
         const a=(162+j*11+wing)*rad,r=100+(j%2)*16;
         jewel(c,ax+cos(a)*r,ay+sin(a)*r,5*max(0,cos(t*4-j))**10,'#fff6c6')
       }
     });
     return {eye:rotate(ex,ey,ax,ay,pitch),bell:rotate(px,py,ax,ay,pitch)}
   }
 }
 function tollClerk(){
   // The ticket punch is pinned at the elbow. The worn tails of the
   // coat trail it, then swing back as the Clerk plants its rear heel.
   const pins=[
     [[195,198,225,175,273,208,275,290,202,294,206,244],[110,139,156,184,132,238,135,291,40,320,31,209]],
     [[65,150,104,151,92,194,66,224,30,214,37,167],[33,202,111,193,116,222,99,260,22,278]],
     [[203,110,318,107,317,216,211,211,191,176],[4,189,88,163,109,188,99,228,22,261,4,254]],
     [[201,134,292,136,281,230,239,227,221,193],[23,180,97,132,106,161,87,206,45,238]]
   ];
   const layers=pins.map(([cuff,tail],n)=>cut(n,{cuff,tail}));
   const joints=[[213,199,134,187,175,104,235,239],[81,165,96,213,236,175,76,193],
     [207,155,89,190,194,135,283,161],[220,166,88,156,124,97,249,180]];
   return function draw(c,{t,move,q,hurt,fall}){
     const force=move?hold(q,-.32,-.035,.045,.28):0;
     const charge=move?hold(q,-.58,-.36,-.22,-.11):0;
     const pose=fall>=0||hurt>=0&&hurt<.27?3:!move?0:q<-.45?0:q<-.17?1:q<.19?2:q<.36?1:0;
     const {body,cuff,tail}=layers[pose],[x,y,tx,ty,ex,ey,px,py]=joints[pose];
     const swing=pose===2?-6+9*force:pose===1?4*charge:sin(t*3.8)*4;
     const tip=swing*rad,dx=px-x,dy=py-y;
     const punch=[x+cos(tip)*dx-sin(tip)*dy,y+sin(tip)*dx+cos(tip)*dy];
     put(c,tail,tx,ty,tx,ty,-4+3.5*sin(4*t)-8*force);
     put(c,body,0,0);
     put(c,cuff,x,y,x,y,swing);
     if(pose!==3){
       jewel(c,ex,ey,2+.9*sin(t*3)+4*charge,'#ff9041');
       jewel(c,...punch,1+force*9+charge*4,'#fff395')
     }
     return {eye:[ex,ey],bell:punch}
   }
 }
 function lampWarden(){
   // The brass armillary is gimballed at the saddle. The shell and feet
   // remain on the ground while its seven lights turn in a second plane.
   const axle=[[140,165,145,122,256,171],[167,191,165,126,245,252],
               [137,162,110,124,278,151],[140,158,95,114,211,108]];
   const layers=[
     [43,44,246,44,246,136,227,157,198,161,164,160,120,166,99,175,86,154,44,153],
     [95,27,243,27,243,161,221,182,195,192,162,189,123,185,95,176],
     [20,54,183,54,183,147,171,160,136,162,119,172,77,173,53,166,18,154],
     [0,41,166,41,166,115,149,132,126,141,88,160,45,160,0,150]
   ].map((wheel,j)=>cut(j,{wheel}));
   return function draw(c,{t,move,q,stage,phase,hurt,fall}){
     const pain=fall>=0||hurt>=0&&hurt<.28,charge=move?hold(q,-.56,-.25,-.19,.18):0;
     const strike=move?hold(q,-.23,-.02,.05,.44):0;
     const windup=move==='night'?-.07:move==='snuff'?-.24:-.17;
     const pose=pain?3:!move?0:q<-.48?0:q<windup?1:q<.21?2:q<.36?1:0;
     const {wheel,body}=layers[pose],[x,y,cx,cy,ex,ey]=axle[pose];
     const turn=phase<0?0:sin(PI*step(phase,0,1.65));
     const pitch=2.8*sin(2*t)+3.3*charge+(move==='snuff'?5:-4)*strike+5*turn;
     const flip=stage===2?-1:1;
     put(c,wheel,x,y,x,y+1,pitch);
     put(c,body,0,0);
     orbit(c,x,y,x,y+1,pitch,()=>{
       if(id==='regent'){
         // Each tooth hinges out to reveal the smaller dial as the
         // governor changes speed. The hour hand turns back on itself.
         const radius=47+18*turn+9*charge;
         for(let i=0;i<12;i++){
           const a=i*PI/6+flip*(t*.36+strike*.47);
           const f=stage===2?1.28:1;
           orbit(c,cx,cy,cx,cy,a/rad,()=>{
             const end=cy-radius-16*f;
             patch(c,'#260e2d',[cx-7,cy-radius+7,cx,end-3,cx+7,cy-radius+7]);
             patch(c,'#e38334',[cx-5,cy-radius+5,cx,end,cx+5,cy-radius+5]);
             patch(c,'#ffeb9d',[cx-3,cy-radius+2,cx,end,cx+1,cy-radius+4]);
             jewel(c,cx,end,1.6+2*turn,stage===2?'#ffed90':'#97f9ef')
           })
         }
         for(const [len,angle] of [[22,t*.39],[35,t*1.7+turn*PI]]){
           orbit(c,cx,cy,cx,cy,flip*angle/rad,()=>{
             c.fillStyle='#401739';c.fillRect(cx-4,cy-len-2,8,len+6);
             c.fillStyle='#ffdd74';c.fillRect(cx-2,cy-len,4,len+3)
           })
         }
       }
       if(id==='choir'){
         // A hinged crown of seven flue pipes. The feet are fixed to
         // the brass ring while the nested silver tubes telescope.
         const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
         const band=(x,y)=>{
           fill(x-6,y,13,5,'#30243b');fill(x-5,y+1,11,3,'#ad553c');
           fill(x-4,y+1,9,1,'#ffcd71');fill(x-3,y+1,3,2,'#fffac1');
           fill(x+2,y+2,2,1,'#e2944a')
         };
         for(let i=-3;i<=3;i++){
           const h=74-9*Math.abs(i)+R(4*sin(i-t*4)+14*charge+9*turn);
           const p=cx+13*i,top=cy-h,y=cy-3-R(1.16*i*i);
           fill(p-6,top,13,y-top,'#211632');
           fill(p-5,top,11,y-top-2,'#37365e');
           fill(p-4,top,7,y-top-4,'#556aa0');
           fill(p-3,top,3,y-top-3,'#9dd4dc');
           fill(p-2,top,1,y-top-7,'#f9fff7');
           fill(p+4,top+5,1,y-top-10,'#958bb5');
           band(p,top-2);band(p,y-19);band(p,y-5);
           fill(p-3,top+5,6,4,'#10102b');
           fill(p-2,top+9,4,1,'#fff4ce');
           fill(p-2,y-13,5,5,'#192145');fill(p-1,y-13,3,4,'#78cfff');
           jewel(c,p,top-1,1.7+charge*4,'#a9fbff')
         }
         for(let i=-47;i<=47;i++){
           const y=cy-5-R(i*i/148);
           fill(cx+i,y,1,9,'#321a30');fill(cx+i,y+1,1,7,'#984521');
           fill(cx+i,y+1,1,2,'#ffe6ac');fill(cx+i,y+5,1,2,'#da8438');
           if(i%11===0)fill(cx+i,y+3,2,2,'#ffdb6f')
         }
       }
       for(let j=0;j<7;j++){
         const a=flip*(t*(stage===2?2.1:1.12)+j*2*PI/7+strike*1.35);
         const r=42+30*charge+32*turn+3*sin(t*3+j);
         const xx=cx+r*cos(a),yy=cy+.51*r*sin(a)-.25*r*cos(a);
         const tint=move==='night'?'#b78aff':move==='borrow'?'#63ffbd':move==='snuff'||stage===2?'#ff6246':'#ffee89';
         jewel(c,xx,yy,2+charge*4+turn*3+(1+sin(a))*.8,tint)
       }
       jewel(c,cx,cy,3+charge*10+turn*9+strike*6,move==='night'?'#cb8fff':'#7dffdf')
     });
     if(!pain)jewel(c,ex,ey,1.2+charge*3+2*strike+max(0,sin(t*3)),'#70fafa');
     return {eye:[ex,ey],bell:[cx,cy]}
   }
 }
 return id==='inspector'?tollClerk():id==='lacewing'?latchwing():id==='warden'||id==='choir'||id==='regent'?lampWarden():id==='ray'?glassRay():id==='coffin'?pallbear():veilcap()
};
