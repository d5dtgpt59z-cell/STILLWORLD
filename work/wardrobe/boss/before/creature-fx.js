// Copper Lift and western road attacks. Cast time stays local to the action,
// so pausing, hit-stop and a skipped animation frame cannot desync a trail.
window.CreatureFX=function(api){
  'use strict';
  const {c,light,slots,anchors,step,hold,mix,ramp}=api;
  const {PI,sin,cos,max,min,round:R,hypot,atan2}=Math,TAU=2*PI;
  const warm='#fff8cd',white='#f6ffff',gold='#ffb443',ice='#57efff',rose='#ff3a65';
  const layer=document.createElement('canvas');
  layer.width=480; layer.height=192;
  const p=layer.getContext('2d');
  p.scale(.5,.5);
  const pos=v=>R(v*.5)*2;
  function polygon(points,col){
    p.fillStyle=col;p.beginPath();p.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2)p.lineTo(points[j],points[j+1]);
    p.closePath();p.fill()
  }
  // Short flares, split highlights and dark facets work at the game's native scale.
  function gleam(x,y,r,tint,vertical=1){
    if(r<1)return;
    x=pos(x);y=pos(y);
    const h=r*vertical;
    polygon([x-r,y,x-2,y-2,x,y-h,x+2,y-2,x+r,y,x+2,y+2,x,y+h,x-2,y+2],tint);
    p.fillStyle=white;p.fillRect(x-2,y-2,4,4)
  }
  function shard(x,y,r,a,col,edge){
    const u=r*cos(a),v=r*sin(a),U=v*.47,V=-u*.47;
    polygon([x-u,y-v,x+U,y+V,x+u,y+v,x-U,y-V],col);
    polygon([x-u,y-v,x+U,y+V,x+u,y+v],edge);
    if(r>5){p.fillStyle=white;p.fillRect(pos(x+U),pos(y+V),2,2)}
  }
  function starburst(x,y,u,col){
    if(u<=.001)return;
    light(x,y,82,col,.48*u);
    for(let i=0;i<9;i++){
      const a=i*TAU/9+u,r=(14+i%3*11)*u;
      shard(x+cos(a)*r,y+sin(a)*r,r*.72,a,col,white)
    }
    gleam(x,y,45*u,white,1.2)
  }
  // Variable-width strokes drawn as a single silhouette. Optional oscillation
  // in the path is sampled in animation time rather than random per frame.
  function ribbon(path,w,col){
    let pts=[],tail=[];
    for(let j=0;j<path.length;j++){
      const [x,y,k]=path[j],a=path[max(0,j-1)],b=path[min(j+1,path.length-1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],r=w*k/max(.1,hypot(dx,dy));
      pts.push(x-r*dy,y+r*dx);tail.push(y-r*dx,x+r*dy)
    }
    polygon(pts.concat(tail.reverse()),col)
  }
  function blade(path,outer,mid,core=white){
    const v=p.globalAlpha;
    p.globalAlpha=v*.28;ribbon(path,2.2,outer);
    p.globalAlpha=v;ribbon(path,1.16,outer);ribbon(path,.73,mid);ribbon(path,.33,core)
  }
  function streak(x,y,X,Y,w,col,core=white){
    const dx=X-x,dy=Y-y,l=max(.01,hypot(dx,dy));
    p.save();p.translate(x,y);p.rotate(atan2(dy,dx));
    for(const [k,tint] of [[3,col+'26'],[1.6,col+'69'],[1,col],[.44,core]]){
      const h=w*k;
      polygon([-6,0,5,-h,l*.84,-h*.7,l+3,0,l*.84,h*.7,5,h],tint)
    }
    p.restore()
  }

  // A cut gemstone bends the eye's single white ray toward all three allies.
  // The individual paths split wide so their destinations stay distinguishable.
  function glass(q,x,y,tx,ty,split){
    const charge=hold(q,-.56,-.27,-.03,.19),pulse=hold(q,-.26,-.11,.035,.23);
    const dx=split?448:tx,dy=split?224:ty;
    p.globalAlpha=charge;
    const color=split?ice:rose;
    light(x,y,66,color,.7*charge);
    for(let j=0;j<13;j++){
      const u=step(q,-.55+j%4*.038,-.04),r=(1-u)*(52+(j*17)%43);
      const a=j*2.4+u*1.5;
      shard(x+r*cos(a),y+r*.76*sin(a),sin(u*PI)*(4+j%3*3),a,color,white)
    }
    gleam(x,y,22*charge,white,1.45);
    if(split){
      const h=hold(q,-.45,-.27,.03,.26),spin=step(q,-.47,-.07);
      const beam=step(q,-.38,-.22);
      if(beam>0)streak(x,y,mix(x,dx,beam),mix(y,dy,beam),6*charge,ice);
      p.globalAlpha=pulse;
      if(pulse>0){
        const u=step(q,-.214,0);
        // Bend the rearmost ray underneath Venn's feet and bring the
        // upper branch over his head. Each glint arrives at impact.
        for(let j=0;j<slots.length;j++){
          const [X,Y]=slots[j],targetY=Y-(j===2?48:65);
          const hue=['#5dfff7','#c891ff','#5daaff'][j];
          const ray=f=>[mix(dx,X,f),mix(dy,targetY,f)+[0,-68,61][j]*sin(f*PI),5.1+1.25*cos(f*14-q*27)];
          const trace=Array.from({length:19},(_,k)=>ray(u*k/18));
          blade(trace,hue,hue,white);
          const [hx,hy]=ray(u);
          gleam(hx,hy,18*pulse,hue,1.3);
          light(hx,hy,47,hue,.45*pulse);
          for(let k=0;k<6;k++){
            const v=(k/6+u*.84)%1;
            const [sx,sy]=ray(u*v);
            shard(sx,sy+sin(k*2.42+u*6)*15,2+4*v,k+q*7,hue,white)
          }
        }
      }
      p.globalAlpha=h;
      if(h>.001){
        // A suspended crystal turns edge-on as it fractures.
        const r=(41+9*sin(PI*spin))*h;
        p.save();p.translate(dx,dy);p.rotate((1-spin)**2*1.7);
        p.scale(r*(1-.68*ramp(q,.01,.17)),r);
        polygon([0,-1.24,.72,-.14,.67,.24,0,1.24,-.67,.24,-.72,-.14],white);
        polygon([0,-1.12,.62,-.13,.59,.2,0,1.12,-.59,.2,-.62,-.13],'#466ae3');
        polygon([0,-1.12,-.62,-.13,-.23,.02],'#36e4ff');
        polygon([0,-1.12,.62,-.13,.23,.02],'#9b72ee');
        polygon([-.59,.2,-.23,.02,0,1.12],'#a878ff');
        polygon([.59,.2,.23,.02,0,1.12],'#62fbff');
        polygon([-.62,-.13,0,.02,.62,-.13,.59,.2,0,.08,-.59,.2],'#b7ffff');
        polygon([0,-1.12,.23,.02,0,1.12,-.23,.02],'#bcecff');
        polygon([0,-.73,.21,0,0,.49,-.21,0],white);
        p.restore();
        gleam(dx,dy-1.18*r,17*h,white);
        gleam(dx,dy,36*pulse,white,.6);
        light(dx,dy,104,ice,h*.42)
      }
      if(q>0){
        p.globalAlpha=1-step(q,.03,.29);
        for(let j=0;j<15;j++){
          const a=j*2.4,r=q*(185+14*j);
          shard(dx+cos(a)*r,dy+sin(a)*r,5+j%6,a+q*10,j%2?ice:'#c788ff',white)
        }
      }
    }else{
      const u=step(q,-.23,0),X=mix(x,tx,u),Y=mix(y,ty,u);
      p.globalAlpha=pulse;
      if(u>0&&pulse>0){
        streak(x,y,X,Y,8*pulse,rose,'#fffec8');
        for(let j of [-1,1]){
          const line=[];
          for(let k=0;k<=22;k++){
            const f=k/22;
            line.push([mix(x,X,f),mix(y,Y,f)+j*30*sin(f*PI)*sin(f*8-q*22),sin(f*PI)*4])
          }
          blade(line,'#ff245b','#ffa049',warm)
        }
        gleam(X,Y,pulse*38,warm,1.4);light(X,Y,81,rose,.65*pulse)
      }
    }
    p.globalAlpha=1
  }

  // Veilcap casts two twisting veils of luminous pollen. The pearls open
  // on arrival and drift down around the intended hero like broken petals.
  function spores(q,x,y){
    const u=step(q,-.48,0),fade=1-ramp(q,.21,.55);
    const sx=anchors.parasol[0]-6+42*hold(q,-.27,-.02,.085,.41),sy=anchors.parasol[1]-20-18*sin(PI*u);
    const height=min(96,(x-sx)*.19);
    const bloom=hold(q,-.56,-.34,-.18,.03);
    light(sx,sy,109,'#ff57bb',bloom*.59);
    const pos=(a,k)=>[mix(sx,x,a),mix(sy,y,a)-height*sin(a*PI)+k*23*sin(a*PI)*sin(13*a-6*q)];
    for(const k of [-1,1]){
      const hue=k===1?'#ff52ad':'#27f4c6',edge=k===1?'#ffc1db':'#d3ffe2';
      const trail=[];
      for(let j=0;j<=34;j++){
        const f=j/34,a=u*f;
        trail.push([...pos(a,k),sin(f*PI)*7*(1+.32*cos(f*13))])
      }
      p.globalAlpha=hold(q,-.55,-.3,-.02,.23);
      if(u>0)blade(trail,k===1?'#a41da6':'#238aac',hue,edge);
      for(let j=0;j<29;j++){
        const v=step(q,-.54+(j%13)*.025,(j%9)*.038),a=j*2.4+q*3;
        if(!v||!fade)continue;
        const [px,py]=pos(v,k),r=6+(j*29%25)+step(q,0,.5)*48;
        const X=px+k*r*cos(a),Y=py+r*sin(a)+max(0,q)**2*305;
        const radius=2+j%5;
        p.globalAlpha=fade*min(1,v*8);
        if(j%3===0){
          light(X,Y,27,hue,p.globalAlpha*.25);gleam(X,Y,4+radius,hue)
        }else{
          pollen(X,Y,radius,hue,edge)
        }
      }
    }
    p.globalAlpha=1;
    if(q>=0){
      for(const k of [1,-1]){
        const a=step(q,0,.42),r=21+62*a;
        const arc=[];
        for(let j=0;j<=18;j++){
          const v=j/18,ang=PI*v+k*PI*.5+a*3.1;
          arc.push([x+r*cos(ang),y+r*.74*sin(ang),sin(v*PI)*6])
        }
        p.globalAlpha=1-a;blade(arc,'#bb3894','#ff99c5')
      }
    }
  }
  function pollen(x,y,r,col,edge){
    const d=pos(r);
    p.fillStyle=col;p.fillRect(pos(x)-d,pos(y)-d+2,2*d,max(2,2*d-4));
    p.fillRect(pos(x)-d+2,pos(y),max(2,2*d-4),d);
    p.fillStyle=edge;p.fillRect(pos(x)-d+2,pos(y)-d,max(2,2*d-4),d);
    p.fillStyle=warm;p.fillRect(pos(x)-2,pos(y)-d,2,2)
  }

  // Tinwhistle plays two registers. Shift Change winds a brass escapement.
  // Shriek sends sharp toothed wavefronts and an unstable violet overtone.
  function gear(x,y,r,a){
    if(r<2)return;
    p.save();p.translate(x,y);p.rotate(a);
    const pts=[];
    for(let i=0;i<12;i++){
      const v=i*TAU/12;
      for(const [j,k] of [[0,.84],[.09,1],[.29,1],[.38,.84]]){
        pts.push(cos(v+j)*r*k,sin(v+j)*r*k)
      }
    }
    p.fillStyle='#ffb436';p.beginPath();
    p.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1]);
    p.closePath();p.moveTo(.62*r,0);p.arc(0,0,.62*r,0,TAU);
    p.fill('evenodd');
    p.strokeStyle='#fff9bc';p.lineWidth=1.8;p.stroke();
    for(let j=0;j<3;j++){p.fillRect(-r*.67,-1.2,1.34*r,2.4);p.rotate(PI/3)}
    p.restore();gleam(x,y,r*.42,white)
  }
  function whistle(q,x,y,support,t,bell){
    const charge=hold(q,-.56,-.25,.02,.12);
    const [X,Y]=bell||[anchors.whistle[0]+54,anchors.whistle[1]+9];
    const hue=support?'#ffae2b':'#de67ff',mid=support?'#ffe47b':'#ff9cd7';
    const dx=x-X,dy=y-Y,len=hypot(dx,dy),theta=atan2(dy,dx);
    light(X,Y,78,hue,.55*charge);gleam(X,Y,22*charge,white);
    p.save();p.translate(X,Y);p.rotate(theta);
    if(!support){
      const u=step(q,-.44,0);
      const wave=[];
      for(let j=0;j<=70;j++){
        const k=j/70,d=k*len*u,s=sin(k*PI);
        const w=sin(d*.44+q*47)*cos(d*.09-q*19);
        wave.push([d,15*w*s,2.7*(1+w*.36)])
      }
      p.globalAlpha=hold(q,-.44,-.16,-.018,.22);
      if(u)blade(wave,'#8035c9','#ff75c6');
    }
    for(let j=6;j>=0;j--){
      const u=step(q-j*.067,-.44,0);
      if(!u||u>=1)continue;
      const r=(13+u*(support?18:51))*(1-j*.025),xx=u*len-r*.54;
      p.globalAlpha=min(1,sin(PI*u)*2)*(1-j*.069);
      const front=[],rim=[];
      for(let k=0;k<=32;k++){
        const a=k/32*PI,s=sin(a),v=cos(a);
        front.push([xx+r*s*.54,r*v,s*(support?5:8)]);
        rim.push([xx-r*s*.25,r*v,s*2.35])
      }
      blade(front,support?'#bd5217':'#7922bc',mid);
      ribbon(rim,1.2,hue);
      for(let i=0;i<2;i++){
        const k=i===0?1:-1;
        if(support)shard(xx,r*k,4.5,0,hue,warm);
        else shard(xx-7,r*k,11,-k*.45,hue,white)
      }
      gleam(xx+r*.54,0,9,white)
    }
    p.restore();
    if(!support)return;
    const fill=hold(q,-.21,0,.2,.49),up=step(q,-.04,.52);
    p.globalAlpha=fill;
    gear(x-4,y-4-48*up,43*fill,q*5.5);
    gear(x+36,y-32-48*up,19*fill,-q*9);
    light(x,y-14,131,hue,.4*fill);
    for(let j=0;j<19;j++){
      const a=j*2.4+q*1.6;
      const r=47+18*sin(j*5);
      const X=x+r*cos(a),Y=y+47+45*sin(a)-106*up;
      if(j%2)shard(X,Y,8,-1.4,hue,white);
      else gleam(X,Y,4+j%5,warm)
    }
  }

  // Chips leave the floor in short parabolic hops behind both ground
  // charges. Their flight begins at the instant each foot crosses a patch.
  function chips(q,sx,sy,x,y,hot){
    for(let j=0;j<32;j++){
      const f=j/32,age=q+.245-f*.318;
      if(age<=0||age>.53)continue;
      const speed=105+j*47%235;
      const height=age*(speed-627*age);
      if(height<0)continue;
      const X=mix(sx,x,f)+sin(j*8)*11-age*(40+98*cos(j*4.1));
      const Y=mix(sy,y,f)+sin(j*2.4)*6-height;
      const r=(4+j%5)*min(1,age*33);
      p.globalAlpha=1-ramp(age,.18,.53);
      shard(X,Y,r,j+age*6,hot?'#a42224':'#34223f',hot?'#ffbd37':'#b48261');
      if(hot&&j%4===0)light(X,Y,24,'#ff5d24',p.globalAlpha*.24)
    }
    p.globalAlpha=1
  }
  function ground(q,sx,sy,x,y,hot){
    const progress=step(q,-.282,0);
    const alpha=hold(q,-.273,-.12,.015,.34);
    if(!alpha)return;
    const color=hot?'#ff5a0c':'#f9c573';
    const side=hot?'#ffe944':'#feedb0';
    for(let j=0;j<3;j++){
      const track=[];
      for(let i=0;i<=34;i++){
        const f=i/34,u=progress*f;
        track.push([mix(sx,x,u),mix(sy,y,u)+(j-1)*13*(1-u)+sin(i*4+.16*j)*2,sin(f*PI)*(j===1?6:3)])
      }
      p.globalAlpha=alpha*(1-j*.16);blade(track,hot?'#c23911':'#6f3e33',color,side);
    }
    p.globalAlpha=1;
    if(q>=-.02){
      const v=step(q,-.02,.34);
      for(let i=0;i<3;i++){
        const arc=[];
        for(let j=0;j<=20;j++){
          const s=j/20,a=i*TAU/3+s*1.85+v*.7;
          arc.push([x+cos(a)*(26+v*132),y+sin(a)*(6+v*20),sin(PI*s)*4])
        }
        p.globalAlpha=1-v;blade(arc,color,side)
      }
    }
    p.globalAlpha=1
  }
  function march(q,x,y,floor){
    // Gold lantern embers from Pallbear's back streak away during the leap.
    const lunge=hold(q,-.27,-.02,.085,.41),wind=hold(q,-.6,-.35,-.28,-.08);
    const X=mix(anchors.coffin[0]-17*wind,x-128,lunge),Y=mix(anchors.coffin[6],floor+5,lunge)-31*sin(lunge*PI);
    const charge=hold(q,-.55,-.31,-.02,.18);
    light(X-6,Y-144,108,gold,charge*.31);
    p.globalAlpha=charge;
    for(let j=0;j<22;j++){
      const f=(q*1.42+j*.618+2)%1,dx=X-9-37*cos(j*4)-f*(48+132*lunge);
      const dy=Y-113+sin(j*5.7)*32-62*f;
      shard(dx,dy,(3+j%7)*sin(f*PI),.21+f*.48,'#ff9d40',warm)
    }
    ground(q,148,357,x,floor,false);
    chips(q,162,355,x-13,floor,false);
    // Stagger the leading edge of the three slashes. All three have
    // crossed the torso by frame zero, then sharpen to their tips.
    for(let i=0;i<3;i++){
      const u=step(q-i*.009,-.152,.064),end=step(q-i*.009,-.035,.255);
      if(!u||end>=1)continue;
      const arc=[],lift=max(0,y+86-368);
      for(let k=0;k<=18;k++){
        const f=k/18,v=mix(end,u,f);
        arc.push([x-154+241*v+i*6,y-83+i*18+133*v-29*sin(PI*v)-lift*ramp(v,.65,1),sin(f*PI)*(9-i*.63)])
      }
      p.globalAlpha=1-end*.77;blade(arc,'#7a3a3c','#ffbd61',warm);
      const [tx,ty]=arc[arc.length-1];
      gleam(tx,ty,12,warm)
    }
  }
  function fireTongue(x,y,r,dx,s){
    const path=[];
    for(let j=0;j<=12;j++){
      const f=j/12;
      path.push([x+f*dx+sin(f*7+s)*r*.13*sin(f*PI),y-f*r,(.45+.55*sin(f*PI))*(1-f)*r*.24])
    }
    blade(path,'#ea3610','#ff9713','#fff995')
  }
  function coals(q,x,y,floor){
    const lunge=hold(q,-.265,-.01,.07,.42),wind=hold(q,-.6,-.35,-.265,-.08);
    const X=mix(anchors.slag[0],x-128,lunge)-14*wind;
    const Y=mix(anchors.slag[6],floor+6,lunge)-26*sin(lunge*PI);
    const heat=hold(q,-.56,-.25,-.025,.24);
    light(X-41,Y-117,154,'#ff520b',.54*heat);
    // Fire clings to the upper row of crystals. It bends in the slipstream.
    for(let j=0;j<13;j++){
      const k=j/12,u=(j*.618+q*3+3)%1;
      const tx=X-80+k*84,ty=Y-110-36*sin(k*2.6);
      const r=heat*(19+41*sin(PI*u));
      p.globalAlpha=heat*.96;
      fireTongue(tx,ty,r,-r*(.45+1.92*lunge),q*33+j);
      shard(tx-r*.9,ty-r-2,6*sin(PI*u),.92-lunge*.53,'#ff751b',warm)
    }
    p.globalAlpha=1;
    ground(q,212,357,x,floor,true);
    chips(q,248,357,x,floor,true);
    // The front continues past the coals after their carrier stops.
    for(let j=0;j<15;j++){
      const u=j/14,age=q+.27-u*.285;
      const pulse=hold(age,0,.05,.082,.38);
      if(pulse<=0)continue;
      const tx=mix(212,x,u),ty=mix(365,floor,u)+sin(j*.7)*5;
      const r=pulse*(24+(j*23)%25+u**6*61);
      p.globalAlpha=pulse;fireTongue(tx,ty,r,r*(u-.52),j+age*17);
      if(j%3===0)light(tx,ty-r*.35,r*1.4,'#ff671d',.39*pulse)
    }
    p.globalAlpha=1;
    const breath=hold(q,-.14,-.025,.005,.19);
    if(breath>0){
      const f=step(q,-.14,0),tx=mix(X+65,x,f),ty=mix(Y-78,y,f);
      for(let j=0;j<4;j++){
        const r=[];
        for(let i=0;i<=14;i++){
          const v=i/14;
          r.push([mix(X+65,tx,v),mix(Y-78,ty,v)+sin(v*6+j+q*25)*10*v,(3+v*13)*sin(v*PI)])
        }
        p.globalAlpha=breath;blade(r,'#ed3812','#ff9c13','#fff6a3')
      }
      starburst(tx,ty,breath*.71,'#ff942c')
    }
  }
  // Every beam begins on the armillary and reaches its target at q=0.
  function wheel(q,x,y,key,pin){
    const [cx,cy]=pin||[224,175],area=key==='night'||key==='refrain',dark=key==='snuff'||key==='peal';
    const hue=key==='refrain'?'#76ffff':key==='peal'?'#f488f4':area?'#b78aff':dark?'#ff6541':'#63ffbd';
    const glow=hold(q,-.57,-.21,-.02,.31);
    light(cx,cy,135,hue,.51*glow);
    for(let j=0;j<7;j++){
      const angle=j*TAU/7+q*4,r=81*glow;
      const a=cx+cos(angle)*r,b=cy+sin(angle)*r*.75;
      shard(a,b,10*glow,angle,hue,white);
      gleam(a,b,5*glow,hue)
    }
    const targets=area?slots.map(([x,y])=>[x,y-68]):[[x,y]];
    for(const [i,[tx,ty]] of targets.entries()){
      const a=step(q,-.35+i*.028,0),b=step(q,-.016,.19);
      if(a>b){
        const trail=[];
        for(let j=0;j<=35;j++){
          const u=j/35,f=mix(b,a,u);
          const py=mix(cy,ty,f)-sin(PI*f)*(dark?-75:55+i*14);
          trail.push([mix(cx,tx,f),py,(dark?20:10)*sin(PI*u)])
        }
        blade(trail,area?'#5b2598':dark?'#74132b':'#1d6b79',hue,white);
        const tip=trail.at(-1);
        gleam(tip[0],tip[1],(dark?23:13)*sin(PI*a),hue,1.4)
      }
      starburst(tx,ty,hold(q,-.072,0,.013,.24),hue);
      if(q>=0){
        const u=step(q,0,.4);
        for(let j=0;j<12;j++){
          const angle=j*TAU/12-u*2;
          shard(tx+cos(angle)*85*u,ty+sin(angle)*74*u,12*(1-u),angle,hue,warm)
        }
      }
    }
  }
  // Each punch leaves a clipped ticket. Roll Call fans three slips
  // toward the back line before they break into paper stars.
  function ticket(q,key,x,y,pin){
    const targets=key==='audit'?slots.map(([x,y])=>[x,y-62]):[[x,y]];
    const [sx,sy]=pin||[223,178];
    for(const [i,[tx,ty]] of targets.entries()){
      const u=step(q,-.36+.04*i,-.01),pulse=hold(q,-.38,-.23,.03,.17);
      const xx=mix(sx,tx,u),yy=mix(sy,ty,u)-sin(PI*u)*(102-41*i);
      p.save();p.globalAlpha=pulse;p.translate(xx,yy);p.rotate(PI*u*(i%2?1:-1)-.36);
      for(const [t,h] of [['#351a32',15],[gold,13],[warm,10]]){
        p.fillStyle=t;p.fillRect(-h*1.65,-h,h*3.3,h*2)
      }
      p.fillStyle='#64324a';p.fillRect(-17,-4,15,3);p.fillRect(-17,1,11,2);
      for(let j=0;j<4;j++)p.fillRect(3,-10+6*j,2,4);
      gleam(12,0,6,rose);p.restore();
      if(q>-.06){
        const w=step(q,0,.39);
        starburst(tx,ty,hold(q,-.047,0,.038,.24),gold);
        for(let j=0;j<8;j++){
          const a=TAU*j/8+1.2*w;
          gleam(tx+cos(a)*81*w,ty+sin(a)*81*w+32*w*w,9*(1-w),j%2?gold:rose)
        }
      }
    }
  }
  function surge(q,key,x,y,floor){
    const targets=key==='spume'?slots:[[x,floor]];
    for(const [i,[tx,ty]] of targets.entries()){
      const power=hold(q,-.32,-.07,.05,.28);
      for(let j=0;j<4&&power>0;j++){
        const k=step(q,-.42+i*.036,.04+j*.016),pts=[];
        for(let n=0;n<=21;n++){
          const u=n/21,v=k*u,xx=mix(208,tx,v),yy=mix(358,ty,v)-sin(v*PI)*(40+31*j)-v**5*49;
          pts.push([xx,yy+sin(17*u-q*9)*11,(4+2*j)*sin(PI*u)*power])
        }
        blade(pts,'#22357c','#16a9da',ice)
      }
      if(q<-.05)continue;
      starburst(tx,ty-62,hold(q,-.04,.012,.05,.23),ice);
      for(let j=0;j<24;j++){
        const u=step(q,0,.25+.027*(j%8)),h=(4*u*(1-u));
        shard(tx+(sin(j*61)*120)*u,ty-13-h*(31+j*7%129),9*(1-u),j+5*u,ice,white)
      }
    }
  }
  function turnkey(q,x,y,X,Y){
    const u=step(q,-.40,-.016),v=step(q,-.13,.21);
    const xx=mix(x,X,u),yy=mix(y,Y,u)-39*sin(u*PI);
    const tilt=step(q,-.30,.10);
    const alpha=hold(q,-.44,-.28,.06,.36);
    if(!alpha)return;
    p.save();p.globalAlpha=alpha;
    if(u>v){
       const trail=[];
       for(let j=0;j<=29;j++){
         const f=mix(v,u,j/29);
         trail.push([mix(x,X,f),mix(y,Y,f)-39*sin(f*PI),6*sin(j*PI/29)])
       }
       blade(trail,'#ad6f2b','#ffe24b')
    }
    p.translate(xx,yy);p.rotate(tilt*TAU);
    gear(-15,0,13,q*9);
    p.fillStyle=gold;p.fillRect(-6,-4,34,8);p.fillRect(18,-13,7,12);p.fillRect(8,-11,5,9);
    p.fillStyle=warm;p.fillRect(-6,0,34,2);p.restore();
    if(q>-.05)starburst(X,Y,hold(q,-.05,0,.04,.31),gold)
  }
  return function draw(a,z,t,pins,partner){
    const [eyeX,eyeY]=pins.eye||[330,207];
    const q=z-a.impact,key=a.key;
    if(q>.56)return;
    const target=a.intent.target,[x,floor]=slots[target]||[anchors.slag[0],anchors.slag[1]+52],y=floor-((a.targetHero??target)===2?48:65);
    p.clearRect(0,0,960,384);
    p.save();
    switch(key){
      case 'audit':case 'punch':ticket(q,key,x,y,pins.bell);break;
      case 'surge':case 'spume':surge(q,key,x,y,floor);break;
      case 'edict':case 'halt':wheel(q,x,y,key==='edict'?'night':'snuff',pins.bell);break;
      case 'turn':turnkey(q,eyeX,eyeY,partner[0],partner[1]);break;
      case 'needle':{
        const u=hold(q,-.19,-.03,.04,.19);
        if(u>0){
          p.globalAlpha=u;streak(eyeX,eyeY,x,y,6,ice,warm);
          starburst(x,y,hold(q,-.05,.0,.02,.22),ice)
        }
        break
      }
      case 'refrain':case 'peal':case 'borrow':case 'night':case 'snuff':wheel(q,x,y,key,pins.bell);break;
      case 'coals':coals(q,x,y,floor);break;
      case 'march':march(q,x,y,floor);break;
      case 'shift':case 'shriek':whistle(q,partner?.[0]??x,partner?.[1]??y,key==='shift',t,pins.bell);break;
      case 'curtain':spores(q,x,y);break;
      case 'glare':case 'refract':glass(q,eyeX,eyeY,x,y,key==='refract');break;
      default:p.restore();return
    }
    p.restore();
    c.save();c.imageSmoothingEnabled=false;c.drawImage(layer,0,0,960,384);c.restore()
  }
};
