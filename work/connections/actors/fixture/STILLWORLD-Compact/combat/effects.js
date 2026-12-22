// STILLWORLD • Combat lighting and action cels
// Distances are in the 960 x 384 field. Every gesture is sampled against
// the resolver's action clock, including the held frame at first contact.
window.BattleEffects=function(tools){
 'use strict';
 const {c:screen,slots,step,ramp,hold,mix,clamp}=tools;
 // Paint on the same two-pixel grid as the creature effects. The layer
 // stays transparent outside the action, including between held frames.
 const layer=document.createElement('canvas');
 layer.width=480;layer.height=192;
 const c=layer.getContext('2d'),P=BellPaint(c);
 c.scale(.5,.5);c.imageSmoothingEnabled=false;
 const light=(x,y,r,k,a)=>tools.light(x,y,r,k,a,c);
 function composite(draw){
    return (...args)=>{
      c.clearRect(0,0,960,384);draw(...args);
      screen.save();screen.imageSmoothingEnabled=false;
      screen.drawImage(layer,0,0,960,384);screen.restore()
    }
 }
 const {sin,cos,abs,min,max,round:R,PI,exp,hypot}=Math,TAU=2*PI;
 const sun='#ffb139',pearl='#fffbe1',gold='#ffdd82',ice='#a0fbff',aqua='#3cfde4',
       mint='#69ffa7',flame='#fc4933',night='#141332';
 const {box,rhomb,star}=P;
 const shade=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))};
 const fade=(q,start,len)=>1-ramp(q,start,start+len);
 function path(k,pts){
    c.beginPath();c.moveTo(R(pts[0]),R(pts[1]));
    for(let i=2;i<pts.length;i+=2)c.lineTo(R(pts[i]),R(pts[i+1]));
    c.closePath();c.fillStyle=k;c.fill()
 }
 function line(k,w,x,y,X,Y){
   c.beginPath();c.moveTo(R(x),R(y));c.lineTo(R(X),R(Y));
   c.strokeStyle=k;c.lineWidth=w;c.stroke()
 }
 function arc(k,w,x,y,r,a=0,b=TAU){
   if(r<.2||b<=a)return;
   c.beginPath();c.arc(R(x),R(y),r,a,b);c.strokeStyle=k;c.lineWidth=w;c.stroke()
 }
 function lens(k,x,y,r,h,a){
    if(a<.005)return;
    c.save();c.translate(R(x),R(y));c.scale(1,h/r);light(0,0,r,k,a);c.restore()
 }
 function groundRing(x,y,r,k,alpha=1){
    if(r<1||alpha<=0)return;
    c.save();c.translate(R(x),R(y));c.scale(1,.175);c.globalAlpha*=alpha;
    arc(k,6,0,0,r);arc(pearl,2.5,0,0,r-1);c.restore()
 }
 // Double-edged tapered light. The belly follows a quadratic path, with
 // a hot, thin lip running down one side. Short paths also draw embers.
 function plume(x,y,bx,by,X,Y,w,colors,p=0,q=1,lean=0){
    if(q-p<.001||w<=0)return;
    w*=ramp(q-p,0,.27);
    const nodes=[],N=18;
    for(let n=0;n<=N;n++){
      const f=n/N,v=p+(q-p)*f,u=1-v,dx=(bx-x)*u+(X-bx)*v,dy=(by-y)*u+(Y-by)*v;
      const m=w*sin(f*PI)**.77*(.38+.91*f)/max(hypot(dx,dy),.001);
      nodes.push([R(x*u*u+2*bx*u*v+X*v*v),R(y*u*u+2*by*u*v+Y*v*v),-dy*m,dx*m])
    }
    for(let i=0;i<colors.length;i++){
      const pts=[],a=[1,.71,.38,.142][i],b=lean*(1-a);
      for(const [x,y,u,v] of nodes)pts.push(x+(b+a)*u,y+(b+a)*v);
      for(let j=N;j>=0;j--){const [x,y,u,v]=nodes[j];pts.push(x+(b-a)*u,y+(b-a)*v)}
      path(colors[i],pts)
    }
 }
 function shard(x,y,theta,d,w,col,k=pearl){
    const dx=cos(theta),dy=sin(theta);
    path(col,[x,y,x+dx*d*.35-w*dy,y+dy*d*.35+w*dx,x+dx*d,y+dy*d,x+dx*d*.32+w*dy,y+dy*d*.32-w*dx]);
    if(w>2)path(k,[x,y,x+dx*d*.35-w*.64*dy,y+dy*d*.35+w*.64*dx,x+dx*d*.85,y+dy*d*.85])
 }
 function crystal(x,y,r,k){
   light(x,y,3.2*r,k,.28);
   star(R(x),R(y),max(1,R(r)),k);star(R(x),R(y),max(1,R(.58*r)),pearl)
 }
 function scatter(x,y,r,u,n,col,angle=0,span=TAU){
   if(u>=1||u<0)return;
   c.save();c.globalAlpha*=1-u*u;
   for(let j=0;j<n;j++){
      const a=angle+span*((j*.6180339+.132)%1-.5),v=.38+((19*j+5)%29)/41;
      const d=r*(1-(1-u)**2)*v,xx=x+cos(a)*d,yy=y+.78*sin(a)*d+44*u*u;
      shard(xx,yy,a,(3+v*(j%5+2)*6)*fade(u,0,1),1+(j%3),j%4?col:pearl);
      if(j%5===2)light(xx,yy,12,col,.46)
   }
   c.restore()
 }
 function sparkRing(x,y,r,age,col,n=12){
    c.save();c.globalAlpha*=clamp(sin(PI*age));
    for(let j=0;j<n;j++){
      const a=2*PI*j/n+age*1.23,d=r*(.46+.56*age)*(1+.17*cos(j*19));
      const xx=x+d*cos(a),yy=y+.81*d*sin(a);
      if(j%3===1)crystal(xx,yy,3+2*sin(j*2.9+age*17),col);
      else rhomb(R(xx),R(yy),2,col)
    }c.restore()
 }
 const firePaint=['#be2245',flame,sun,pearl],waterPaint=['#225298','#119bd4',aqua,pearl];
 // Catch light falls on the scenery alone. Foreground silhouettes stay
 // clean against each skill's local pool of light.
 function atmosphere(s,a,z,contact){
   const m=a.key,i=a.actor,q=z-a.impact,cast=i>=0;
   const u=hold(z,0,min(.23,a.impact),a.duration+(a.returnType?.56:0)-.28,a.duration+(a.returnType?.56:0));
   const ret=a.returnType&&q>.045?hold(q,.045,.32,.76,1.18):0;
   const intensity=m==='phase'?.62:m==='toll'?.51:m==='map'||m==='redirect'?.40:cast?.30:.32;
   const hero=cast?slots[i]:slots[a.intent?.target];
   const id=a.hero??i;
   const tone=id===7?'#839aff':id===6?'#68ffbb':id===5?'#ef94ff':id===4?'#ffc35e':m==='tonic'||id===3?mint:m==='guard'?ice:m==='map'||(id===1&&m==='attack')||m==='toll'||m==='phase'?aqua:id===2?gold:sun;
   c.save();c.globalAlpha*=min(.69,u*intensity+.22*ret);
   shade('#05051c',-14,-8,990,410);c.restore();
   if(hero&&cast){
     const [x,y]=hero;
     lens(tone,x,y-2,133,29,.47*u);
     light(x-20,y-68,131,tone,.20*u)
   }
   if(m==='phase'||m==='toll'){
     light(contact[0],contact[1],301,'#3cdff3',u*.41);light(458,85,147,'#ee642b',.41*u)
   }
   if(ret>0)lens('#ff5738',439,337,347,55,ret*.62);
   const p=(cast&&m==='attack')||m==='map'||ret>0;
   if(p||hero){
     const x=p?contact[0]:hero[0],y=p?contact[6]:hero[1];
     const beat=q-(ret ? .51 : 0);
     lens(tone,x,y-14,172,45,.43*hold(beat,-.14,0,.06,.35))
   }
 }
 // Venn. Keep a few discrete whole poses trailing the actual dash.
 // Ground flecks kick backwards as he leaves the contact point.
 function wake(x,y,u,at,relay,echo){
    if(u<.07||at>.075)return;
    c.save();
    for(let i=3;i>0;i--){
      c.globalAlpha=.11+(3-i)*.055;c.globalCompositeOperation='source-over';
      echo(c,i)
    }
    lens(relay?aqua:flame,x+76,y-76,120,34,.67);
    c.globalAlpha=.85;
    for(let n=0;n<9;n++){
      const width=19+n*23%76,Y0=y-108+n*9;
      const X0=x+44+n*17%42;
      shard(X0,Y0,.11*cos(n*11),width*(.25+u),n%3===2?2.4:1.3,n%3?flame:gold)
    }c.restore()
 }
 function rush(x,y,q,relay,counter){
   if(q<-.38||q>.48)return;
   const u=ramp(q,-.279,-.004),impact=step(q,0,.42),f=fade(q,.03,.31);
   const scale=relay?1.27:counter?1.12:1;
   c.save();c.translate(R(x),R(y));c.scale(scale,scale);
   c.globalAlpha*=f;
   if(u>.01){
     const p=impact*.86;
     // A descending scarf-coloured crescent sweeps through the knuckles.
     plume(245,-63,46,-112,-29,43,19,firePaint,p,u,-.46);
     plume(153,-95,29,-85,-55,49,6,[flame,sun,pearl],p,u,.34);
     plume(208,-49,69,-86,8,29,4,[sun,pearl],p,u,-.18);
     if(counter){
       plume(174,76,16,94,-38,-85,13,relay?waterPaint:firePaint,p,u,.48);
       plume(92,91,-10,65,-43,-55,4,[relay?aqua:sun,pearl],p,u,.7)
     }
     const hx=245*(1-u)**2+92*(1-u)*u-29*u*u,hy=-63*(1-u)**2-224*(1-u)*u+43*u*u;
     if(q<0)light(hx,hy,68,'#ff7534',.58)
   }
   c.restore();
   if(q<0)return;
   scatter(x,y,relay?234:162,impact,relay?28:17,sun,PI,PI*1.05);
   if(relay)scatter(x,y,189,step(q,0,.46),14,aqua,.12,PI*1.17);
   c.save();c.globalAlpha*=f;
   lens(flame,x,y,163*scale,29,.60);
   for(const sign of [-1,1]){
     shard(x,y,-.21+(sign>0?0:PI),(sign>0?85:163)*scale*(.65+impact),3.2,pearl);
     if(relay)shard(x,y,.96+(sign>0?0:PI),103+impact*53,4,aqua)
   }
   c.restore()
 }
 // Sable. The brass bezel and two-colour needle close onto the mark
 // as an actual route is drawn from her open chart across the sky.
 function dial(x,y,r,t,alpha,outer=false){
    if(alpha<.012||r<3)return;
    c.save();c.translate(R(x),R(y));c.globalAlpha*=alpha;
    light(0,0,r*1.76,'#11c6fa',.56);
    c.fillStyle='#081e487b';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
    const spin=.68*sin(t*4.1)*exp(-.17*t);
    arc('#123967',6,0,0,r);arc(aqua,2,0,0,r);arc(gold,1,0,0,.81*r);
    for(let j=0;j<4;j++){
       const a=PI/2*j+t*1.1;
       arc('#ffe797',2,0,0,r+6,a+.18,a+1.39);
       arc(aqua,1,0,0,r+11,a+.45,a+1.28)
    }
    c.rotate(spin);
    for(let j=0;j<48;j++){
       c.rotate(TAU/48);const major=j%6===0;
       box(major?-1:0,-r+2,major?3:1,major?r*.14:r*.065,j%3?ice:gold)
    }
    for(let j=0;j<8;j++){
       const d=r*(j%2?.61:1.24),w=r*(j%2?.075:.111);
       path('#153558',[0,-d-3,-w-2,0,0,w,w+2,0]);
       path(j%2?aqua:gold,[0,-d,-w,0,0,w]);path(pearl,[0,-d,w,0,0,w]);
       c.rotate(PI/4)
    }
    rhomb(0,0,9,night);rhomb(0,0,7,gold);rhomb(0,0,5,'#098ba8');rhomb(0,0,3,pearl);
    if(outer)for(let j=0;j<4;j++){
      const a=j*PI*.5+PI/4,px=cos(a)*(r+9),py=sin(a)*(r+9);crystal(px,py,6,pearl)
    }
    c.restore()
 }
 function survey(contact,z,q,attack,[hx,hy]){
   const x=attack?contact[2]:contact[0],y=attack?contact[3]:contact[1];
   const cast=ramp(z,.067,.26),sx=hx-(attack?56:mix(42,103,cast)),sy=hy-(attack?91:mix(91,146,cast));
   const v=cast*fade(q,-.075,.19),u=step(q,attack?-.262:-.328,.002);
   if(!attack)dial(sx,sy,51*v,z,v);
   else if(v>.02)crystal(sx,sy,18*v,aqua);
   if(u>0&&q<.39){
     const a=fade(q,.025,.34),h=attack?52:78,bx=(x+sx)/2,by=min(y,sy)-h;
     c.save();c.globalAlpha*=a;
     const points=[];
     for(let j=0;j<=7;j++){
       const p=min(u,j/7),px=mix(sx,x,p),py=(1-p)**2*sy+2*(1-p)*p*by+p*p*y;
       const shift=sin(PI*p)*(j%2?-19:14)*(attack?.18:1);
       const last=points.at(-1);
       if(last){
         line('#093665',3,...last,px,py+shift);line(ice,1,...last,px,py+shift)
       }
       points.push([px,py+shift]);if(p>=u)break
     }
     for(const [j,[sx,sy]] of points.entries())crystal(sx,sy,j===points.length-1?13:3+j%3*2,j%3?ice:gold);
     plume(sx,sy,bx,by,x,y,attack?8:5,waterPaint,max(0,u-.47),u,.31);
     if(!attack)plume(sx,sy,bx,by-21,x,y,1.9,[aqua,pearl],0,u,.2);
     c.restore()
   }
   if(q>=0){
      const a=ramp(q,0,.39);
      if(!attack)dial(x,y,46+46*a,q,fade(q,.11,.27),true);
      else scatter(x,y,143,a,16,aqua)
   }
 }
 // Pip's letter has its own wing cycle, even while the stamp is hovering.
 function envelope(x,y,k,angle,flap){
   if(k<.05)return;
   c.save();c.translate(R(x),R(y));c.rotate(angle);c.scale(k,k);
   lens(sun,0,0,67,42,.7);
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1);c.translate(13,1);c.rotate(-.38+.5*cos(flap));
     for(let j=0;j<3;j++){
       const w=32-j*6,v=j*5;
       path('#984021',[0,-7+v,11,-8+v,w,-16+v,w-4,-5+v,6,5+v,0,6+v]);
       path(j===2?gold:pearl,[1,-6+v,11,-7+v,w-2,-14+v,w-6,-6+v,6,3+v,0,4+v]);
     }c.restore()
   }
   shade(night,-18,-13,36,26);shade('#c8692f',-17,-12,34,24);
   shade('#ffd47d',-16,-11,32,21);
   path(pearl,[-16,10,0,-3,16,10]);
   path('#b35232',[-17,-11,17,-11,0,5]);
   path(pearl,[-16,-11,16,-11,0,2]);
   P.ruby(0,2,5,'#e73a23');c.restore()
 }
 function post(x,y,X,Y,p,h,scale=1){
   if(p<=0||p>1.32)return;
   const u=min(1,p),v=fade(p,1,.32),k=(x+X)/2,b=(y+Y)*.5-2*h;
   const px=mix(x,X,u),py=mix(y,Y,u)-4*h*u*(1-u);
   c.save();c.globalAlpha*=v;
   const tail=max(0,p-.58);
   plume(x,y,k,b,X,Y,10*scale,['#e05437',sun,gold,pearl],tail,u,.55);
   plume(x,y-6,k,b-33,X,Y-6,2.2,[gold,pearl],tail,u);
   for(let j=0;j<16;j++){
     const t=u-.042*j,dy=sin(j*4.78+p*7)*(.75*j+4);
     if(t<tail)continue;
     const xx=mix(x,X,t),yy=mix(y,Y,t)-4*h*t*(1-t)+dy;
     if(j%3===0)crystal(xx,yy,4,gold);
     else shard(xx,yy,.36+dy*.05,11,2,pearl)
   }
   envelope(px,py,scale*min(1,p*6)*v,-.12+(1-u*2)*.31,19*p);
   c.restore()
 }
 // Defenses grow from the guarding hand. A successful interception splits
 // the rim into sparks before the return animation leaves for its target.
 function ward(x,y,q,kind,block=false){
   if(q<-.36||q>.4)return;
   const mail=kind==='mail'||kind==='relay',steel=kind==='guard';
   const col=steel?'#66c4ff':mail?gold:sun,body=steel?'#143672':mail?'#83302c':'#9d1c24';
   const s=block?1:step(q,-.35,-.016),f=fade(q,block?.045:.086,block?.23:.29);
   c.save();c.globalAlpha*=s*f;
   c.translate(R(x),R(y));const k=.36+.66*s+.18*sin(PI*step(q,-.073,.127));
   c.scale(k,k);lens(col,0,0,104,95,.43);
   for(let i=0;i<3;i++){
     const a=TAU*i/3+q*4;arc(col,2,0,0,48,a,a+1.73);arc(pearl,1,0,0,53,a+.21,a+1.12)
   }
   if(mail){
     arc('#a83825',8,0,0,37);arc(sun,4,0,0,36);arc(pearl,2,0,0,32);
     envelope(0,0,1.16,.09*sin(q*9),q*24)
   }else{
     for(const [d,color] of [[1.04,night],[1,pearl],[.93,col],[.84,body]]){
       const w=d*31;
       path(color,[-w,-24*d,0,-38*d,w,-24*d,w*.83,13*d,0,41*d,-w*.83,13*d])
     }
     path(steel?'#3085d9':'#f3482f',[0,-30,24,-20,20,10,0,31]);
     if(steel)shard(0,-23,PI/2,47,9,ice);
     else for(let j=0;j<2;j++)plume(15,j*14-1,-3,j*14-13,-16,j*14+1,6,[sun,pearl]);
     crystal(0,1,steel?10:6,pearl)
   }
   c.restore();
   if(q>=0)scatter(x,y,block?130:83,step(q,0,.36),block?18:12,col,PI,block?3.15:TAU)
 }
 function tonic(a,q){
    const [x,y]=slots[a.target],[X,Y]=slots[a.actor],v=step(q,-.37,0);
    if(q<0){
      const dx=X-32,dy=Y-107;
      const f=mix(dx,x,v),g=mix(dy,y-78,v)-273*v*(1-v);
      plume(dx,dy,(x+dx)/2,.5*(dy+y-78)-136,x,y-78,7,['#0d7f76',mint,pearl],max(0,v-.4),v);
      light(f,g,52,mint,.66);window.BellIcon(c,'tonic',R(f)-20,R(g)-20,2)
    }
    const u=step(q,-.075,.46),k=hold(q,-.075,0,.18,.46);
    if(k<=0)return;
    c.save();c.globalAlpha*=k;
    light(x,y-66,118,mint,.53);groundRing(x,y,42+37*u,mint);
    for(let j=0;j<2;j++){
      let prev;
      for(let m=0;m<=36;m++){
        const t=m/36,ang=j*PI+8*t+q*11;
        const xx=x+cos(ang)*(49-18*t),yy=y-144*t*u-8+10*sin(ang);
        if(prev&&sin(ang)>-.7){
          line('#25d7a8',4,...prev,xx,yy);line(pearl,1,...prev,xx,yy)
        }
        prev=[xx,yy]
      }
    }
    for(let i=0;i<14;i++){
       const xx=x+sin(i*2.3)*67,yy=y-8-(i*29%71+90)*u;
       if(i%3)crystal(xx,yy,3+i%5,mint);
       else for(const [r,col] of [[6,'#066344'],[5,mint],[3,pearl]]){
         shade(col,xx-r,yy-(r>>1),2*r+1,(r>>1)*2+1);shade(col,xx-(r>>1),yy-r,(r>>1)*2+1,2*r+1)
       }
    }
    c.restore()
 }
 // Stone courses light up in sequence across the causeway, then break.
 function stones(x,y,q,crush,fist){
   const t=step(q,-.49,.018),u=step(q,0,.52),f=fade(q,.04,.43);
   if(!t||!f)return;
   c.save();c.globalAlpha*=f;
   const n=crush?13:8;
   const anchor=tools.anchors.keeper;
   const from=anchor[0]+80*(tools.boss?.width??294)/294;
   for(let j=0;j<n;j++){
     const p=j/n,ix=mix(from,x,p),iy=mix(anchor[6]-22,y-6,p);
     const v=step(t,p*.8,p*.8+.12),length=(x-from)/n*v;
     const a=5+(j*31%8);
     if(!v)continue;
     path('#160f24',[ix-4,iy,ix+.4*length,iy-a,ix+.73*length,iy-1,ix+length+8,iy,ix+.67*length,iy+5,ix+.5*length,iy+10,ix+.32*length,iy+6]);
     line('#291425',3,ix,iy,ix-16,iy+a);
     line('#291425',2,ix-16,iy+a,ix-37,iy+a-2);
     line('#ffb549',2,ix,iy,ix+.52*length,iy-a+3);
     lens('#ff883b',ix,iy,40,8,.8*v)
   }
   // Hammerfall's gold fracture telegraphs the lane. The stones wait for the downswing.
   const heave=crush?step(q,-.162,.038):t;
   for(let j=0;j<n;j++){
     const p=j/(n-1),xx=mix(from,x,p)+sin(j*41)*7,yy=mix(anchor[6]-24,y-3,p)+4*cos(j*31);
     const v=step(heave,p*.81,p*.81+.17),h=(11+j*47%42)*v*(.78+.43*p);
     if(v<.01)continue;
     const a=step(q,-.02+.04*p,.37),spin=sin(47*j+1.4),d=R(v*(10+j*19%14));
     const lift=h*.49+173*a*(1-a)+a*(j*47%54);
     c.save();c.translate(R(xx+a*a*spin*73),R(yy-lift));
     c.rotate(-.32+spin*.43+a*spin*2.8);
     // Dressed stone with a chipped edge, a lit seam and a cool shadow.
     path('#190e25',[-d,h*.55,-d-3,-h*.28,-4,-h*.73,d*.6,-h*.69,d+1,-h*.41,d+4,2,d-2,h*.46,1,h*.58]);
     path('#754041',[-d+1,h*.5,-d,-h*.23,-3,-h*.65,0,h*.21,-4,h*.42]);
     path('#463047',[-4,-h*.56,d-2,-h*.38,d+2,1,d-4,h*.40,-d+1,h*.5,0,h*.2]);
     path('#e09359',[-d,-h*.26,-4,-h*.67,d*.52,-h*.61,d-2,-h*.38,1,-h*.26,-3,-h*.32,-d,0]);
     path('#a45e48',[-d+1,-h*.21,-4,-h*.38,-6,-h*.1,-d,4]);
     line('#ffcf84',2,-d+1,-h*.29,-4,-h*.67);
     line('#2b2239',2,0,-h*.26,3,1);line('#24172b',2,3,1,-1,h*.29);
     for(let m=0;m<7;m++){
        const u=cos(m*45+j)*d*.68,l=sin(m*13.6)*h*.4;
        shade(l<0?'#fcac69':'#9a635d',u,l,m%3+2,2)
     }
     c.restore();
     for(let m=0;m<4;m++){
       const t=(j+m*3)*1.32,puff=R(4+6*sin(v*PI)+a*6);
       const dx=xx+sin(t)*(11+36*a),dy=yy-v*(4+m*4)-a*54*(sin(t)+1);
       c.save();c.globalAlpha*=.36*(1-a);
       shade('#dd9464',dx-puff,dy-puff,puff*2,puff);
       shade('#ffd592',dx-puff/2,dy-1.4*puff,puff,puff*.64);
       c.restore();
       if(m%2===0)shard(dx,dy-.67*lift,t,v*(6+m*2),3,'#9c5352','#ffc078')
     }
   }
   if(crush){
     const v=ramp(q,-.278,0);
     for(let j=-2;j<=2;j++){
       const xx=x+16*j;
       plume(xx+71,-9,xx+30,107,xx,y-47,13-abs(j)*3,firePaint,u,v,.2)
     }
   }else{
     const [px,py]=fist||[385,268],sx=px,sy=py;
     plume(sx,sy,(sx+x)*.5,min(sy-55,196),x,y-64,16,['#993520',sun,gold,pearl],max(u,.05),t);
     plume(sx-4,sy-5,(sx+x)*.5,min(sy-72,178),x,y-72,3,[sun,pearl],max(u,.05),t)
   }
   if(q>=0){
      lens('#ff7721',x,y-24,166,56,.73);
      groundRing(x,y-4,23+128*u,sun);scatter(x,y,168,u,23,gold,-PI/2,PI*.92)
   }
   c.restore()
 }
 function toll(s,q,bell){
   const u=step(q,-.56,.51);
   c.save();c.globalAlpha*=hold(q,-.59,-.33,.24,.64);
   for(let j=0;j<3;j++){
     const p=step(u,.02+j*.098,.76+j*.11);
     if(p<.01||p>=1)continue;
     const r=23+812*p**1.53;
     c.save();c.translate(...(bell||[211,226]));c.scale(1,.61);
     arc('#154969',10,0,0,r);arc(aqua,5,0,0,r);arc(pearl,2,0,0,r);
     arc(gold,2,0,0,r+12);
     for(let m=0;m<26;m++){
        const ang=m*TAU/26+q*.61;
        crystal(r*cos(ang),r*sin(ang),m%2?4:7,ice)
     }
     c.restore()
   }
   for(const [i,[x,y]] of slots.entries()){
     if(!s.team[i].hp&&q<0)continue;
     const d=step(q,-.057,.4);
     if(!d||d>=1)continue;
     light(x,y-55,96,aqua,.34*(1-d));
     groundRing(x,y-4-121*d,47+23*d,ice,1-d);
     sparkRing(x,y-58,97,d,aqua)
   }
   c.restore()
 }
 function phase(z,back,contact){
   const [x,y]=contact,u=step(z,0,1.62),k=hold(z,0,.27,1,1.58);
   c.save();c.globalAlpha*=k;
   if(back){
     const r=contact[7]*.47+31*sin(PI*u);
     c.translate(x,y);c.rotate(-3.6*ramp(z,.2,1.32));
     arc(sun,5,0,0,r-14);arc('#f9491b',1,0,0,r-4);arc(gold,1,0,0,r);
     arc(aqua,2,0,0,r+14);
     for(let j=0;j<60;j++){
       c.rotate(TAU/60);
       const long=j%5===0;
       shade(long?pearl:gold,long?-2:-1,r-12,long?4:2,long?18:8);
       if(long)shard(0,r+4,PI/2,33,6,sun)
     }
   }else{
     light(x,y,166,'#13aab3',.6);
     groundRing(x,contact[6]-10,contact[7]*.53+66*u,gold);
     for(let j=0;j<24;j++){
        const p=(u*1.23+j*.294)%1,xx=x+sin(9*j)*(128+j*11%54),yy=373-315*p;
        shard(xx,yy,-PI/2,(14+j%7*5)*sin(p*PI),1+j%3,j%2?gold:aqua)
     }
     sparkRing(x,y,202,u,aqua,27)
   }
   c.restore()
 }
 function impact(v){
   const {x,y,col}=v,u=step(v.t,0,.25),power=v.power*(v.hero?.79:1);
   if(v.guarded)ward(x-48,y,v.t,'guard',true);
   c.save();c.globalAlpha*=(1-u)**1.52*(v.hero?.67:.96);
   light(x,y,115*power,col,.6);
   for(let i=0;i<11;i++){
     const a=TAU*i/11+.23,w=(i%2?3.8:6)*power;
     const r=(i%2?29:58)*power*(.9+u*.6);
     shard(x,y,a,r,w,col)
   }
   crystal(x,y,13*power,pearl);
   c.restore()
 }
 // Three stems uncoil from the same palm, each arriving on the impact cel.
 function briar(x,y,X,Y,q){
   const reach=step(q,-.262,0),withdraw=step(q,-.039,.22);
   const paint=['#105648','#48cb78','#cbff76','#fffee7'];
   light(x,y,60,mint,.51*hold(q,-.38,-.22,-.15,.04));
   for(const n of [-1,1,0]){
     const bx=mix(x,X,.48),by=mix(y,Y,.5)+104*n-32;
     plume(x,y,bx,by,X,Y,n?7:12,paint,withdraw,reach);
     for(let j=1;j<=6;j++){
       const f=j/7,u=1-f;
       if(f<=withdraw||f>=reach)continue;
       const px=x*u*u+2*bx*u*f+X*f*f,py=y*u*u+2*by*u*f+Y*f*f;
       const k=Math.min(1,7*(reach-f),7*(f-withdraw)),a=PI+(j%2?1:-1)*1.12;
       shard(px,py,a,17*k,4*k,j%2?mint:'#daff78')
     }
   }
   if(q>=0){
     const v=step(q,0,.42);
     sparkRing(X,Y,97,v,mint,11);scatter(X,Y,142,v,22,'#a0f364')
   }
 }
 function spores(x,y,q){
   const u=hold(q,-.44,-.19,.06,.36);
   if(u<=0)return;
   light(x,y,90,mint,u*.44);
   for(let j=0;j<3;j++){
     const a=q*8+j*TAU/3;
     const xx=x+u*48*cos(a),yy=y+u*31*sin(a)-q*50;
     crystal(xx,yy,10*u,mint);arc(mint,2,xx,yy,15*u,a,a+4.3)
   }
   if(q>0)scatter(x,y,103,step(q,0,.36),14,mint)
 }
 // Brass teeth advance by one pitch on each tap of the pincers.
 function ratchet(x,y,X,Y,q,cast){
   const rise=hold(q,-.42,-.26,.04,.29);
   if(rise<=0)return;
   const cog=(x,y,r,p)=>{
     if(r<2)return;
     c.save();c.translate(R(x),R(y));c.rotate(p);
     arc('#52273e',7,0,0,r);arc(sun,4,0,0,r);
     for(let j=0;j<8;j++){
       line('#59283c',7,0,r-2,0,r+6);line(gold,4,0,r-2,0,r+5);
       if(j%2===0)line('#f2b34e',3,0,r-2,0,2);
       c.rotate(PI/4)
     }
     crystal(0,0,r*.57,ice);c.restore()
   };
   c.save();c.globalAlpha=rise;
   const angle=.32*Math.floor(q*32);
   if(cast){
     cog(x+18,y-26,18*rise,angle);cog(x-11,y-45,10*rise,-angle);
     scatter(x,y,66,step(q,-.11,.31),12,sun)
   }else{
     const u=step(q,-.26,0),v=step(q,-.07,.19);
     plume(x,y,(x+X)*.5,min(y,Y)-72,X,Y,9,['#915433',sun,gold,pearl],v,u);
     const xx=mix(x,X,u),yy=mix(y,Y,u)-37*sin(u*PI);
     cog(xx,yy,19*rise,angle);
     if(q>=0)scatter(X,Y,113,step(q,0,.34),12,gold)
   }
   c.restore()
 }
 // The three lines leave Vesper’s instrument in unison. Each wave
 // crosses the targeted foe on its own arc before fading upstage.
 function strings(x,y,X,Y,q,multiple){
   const col='#ef89ff',glow=hold(q,-.48,-.28,.04,.27);
   if(glow<=0)return;
   const u=step(q,-.362,0),v=step(q,-.11,.19);
   c.save();c.globalAlpha*=glow;
   for(let j=-1;j<=1;j++){
     const px=(x+X)/2,py=min(y,Y)-37+j*36;
     plume(x,y,px,py,X,Y,4.3,['#6546bd',j===0?ice:col,pearl],v,u);
     const f=u,xx=mix(x,X,f),yy=mix(y,Y,f)+f*(1-f)*(2*py-y-Y);
     crystal(xx,yy,7,j===0?ice:col)
   }
   if(multiple)for(let j=0;j<3;j++){
     const f=step(q-j*.07,-.39,.03);
     const xx=mix(x,X,f),yy=mix(y,Y,f)-28*sin(f*PI);
     arc(col,4,xx,yy,16+47*f,2.13,4.16);
     arc(pearl,2,xx,yy,17+47*f,2.26,4.02)
   }
   if(q>-.08)sparkRing(X,Y,103,step(q,-.08,.39),col,15);
   c.restore()
 }
 // The spare button turns edge-on in flight. Refit sends a second
 // strand back to the companion as the thimble reaches the foe.
 function salvage(x,y,X,Y,q,tool,patients){
   const l=hold(q,-.43,-.25,.04,.28);
   if(!l&&q<0)return;
   const u=step(q,-.315,0),v=step(q,-.13,.16),px=(x+X)*.5,py=min(y,Y)-151;
   plume(x,y,px,py,X,Y,10,['#a44533',sun,gold,pearl],v,u);
   const tx=mix(x,X,u),ty=mix(y,Y,u)+u*(1-u)*(2*py-y-Y);
   c.save();c.globalAlpha*=l;
   c.translate(R(tx),R(ty));c.rotate(u*4*PI);
   c.scale(.2+.8*abs(cos(u*PI*3)),1);
   if(tool){
     path('#351b32',[-18,17,-12,-15,-5,-18,5,-18,12,-15,18,17]);
     path(gold,[-14,12,-9,-13,9,-13,14,12]);shade('#fff5ab',-7,-11,5,19);
     shade('#b4572b',-14,8,28,5);shade(gold,-17,14,34,3);
     for(let j=0;j<6;j++)shade('#ae4b1a',j%2*6-2,-9+5*R(j/2),3,3);
   }else{
     arc(night,11,0,0,10);arc(sun,8,0,0,10);arc(pearl,3,0,0,12,PI,TAU);
     shade(gold,-8,-8,16,16);
     for(const i of [-6,2])for(const j of [-6,2])shade('#56202d',i,j,4,4)
   }
   c.restore();
   if(q>-.03)scatter(X,Y,125,step(q,-.03,.38),18,gold);
   for(const i of patients){
     const [bx,by]=slots[i],v=step(q,-.26,.012),w=step(q,-.09,.28);
     plume(x,y,(x+bx)*.5,by-175,bx,by-61,8,['#185e83','#64efa9',gold,pearl],w,v);
     const buoy=hold(q,-.17,.03,.16,.44);
     if(!buoy)continue;
     groundRing(bx,by,62,mint,buoy);light(bx,by-56,76,mint,buoy*.26);
     for(let j=0;j<9;j++){
        const t=(j*.39+q+1)%1;
        crystal(bx+55*sin(2*j+t*2),by-115*t,6*buoy,j%2?mint:gold)
     }
   }
 }
 function shadowPlay(x,y,X,Y,q,copy){
   const hue=copy?.area?'#d18aff':'#6dbdff',glow=hold(q,-.44,-.24,.05,.34);
   if(!glow)return;
   const f=step(q,-.325,0),v=step(q,-.14,.166);
   c.save();c.globalAlpha*=glow;
   // Reflected crescents close like two hands; one for each captured note.
   for(const side of [-1,1]){
     const py=(y+Y)/2+side*(copy?121:60);
     plume(x,y,(x+X)/2,py,X,Y,copy?14:8,['#482682',hue,ice,pearl],v,f,side*.36);
     const xx=mix(x,X,f),yy=mix(y,Y,f)+f*(1-f)*(2*py-y-Y);
     crystal(xx,yy,9,hue);
     const a=side===1?.18:PI+.18;
     arc(hue,4,xx,yy,17+9*f,a,a+2.89);
     arc(pearl,2,xx,yy,18+9*f,a+.22,a+2.26)
   }
   if(copy){
     const u=step(q,-.31,.09);
     dial(X,Y,74-45*u,-q-1,glow,true);
     if(q>-.05)sparkRing(X,Y,110,step(q,-.05,.36),hue,18)
   }
   c.restore()
 }
 function tandem(s,a,z,q,X,Y){
   const i=a.actor,j=a.link.with,[hx,hy]=slots[i],[px,py]=slots[j];
   const ready=hold(z,0,.22,.43,.71),colors=[flame,aqua,gold,mint,sun,'#fdacff','#79efc7','#8ca6ff'];
   for(const slot of [i,j]){
     const [x,y]=slots[slot];
     const color=colors[s.team[slot].hero??slot];
     groundRing(x,y-1,60,color,ready*.88);
     lens(color,x,y-8,87,22,.49*ready)
   }
   const role=a.hero??i;
   if(role===6){
     ratchet(px-65,py-66,hx-42,hy-35,q+.33,false)
   }else if(role===7){
     strings(px-18,py-71,hx-70,hy-79,q+.32,true)
   }else if(role===4){
     post(px-35,py-76,hx-42,hy-71,step(z,.1,.45)+max(0,z-.45)*5.3,76,.86)
   }else if(role===5){
     dial(X,Y,57,z,hold(z,.17,.51,.72,1.13),true);
     plume(px-32,py-94,460,121,X,Y,10,['#62396b','#dd76d9',gold,pearl],step(q,-.2,.14),step(q,-.53,0))
   }else if(role===3){
     dial(X,Y,59,z,hold(z,.19,.53,.73,1.04),true);
     plume(px-48,py-88,503,68,X,Y,12,waterPaint,step(q,-.21,.12),step(q,-.53,0))
   }else if(role===0){
     // Sable closes the compass around the target as Venn crosses it.
     const u=step(z,.12,.645),r=hold(z,.12,.48,.755,.97);
     plume(px-47,py-80,493,57,X,Y,9,waterPaint,max(0,u-.58+max(q,0)*2),u);
     dial(X,Y,38+44*(1-u),z,.86*r,true);
     if(q>-.29&&q<.12)plume(hx,hy-85,443,hy-121,X,Y,21,waterPaint,step(q,-.115,.12),step(q,-.29,0))
   }else if(role===1){
     // Pip launches the sealed star over Sable's chart.
     post(px-35,py-89,X,Y,step(q,-.49,0)+max(0,q)*3.2,118,.97);
     if(q>=0)sparkRing(X,Y,124,step(q,0,.41),gold,15)
   }else{
     // Venn catches the mail at his planted hand, then drives it home.
     post(hx-32,hy-75,px-38,py-91,step(z,.07,.45)+max(0,z-.45)*5,84);
     if(q>-.35&&q<.31)rush(X,Y,q,false,true);
     if(q>0){
       const u=step(q,0,.565);
       for(const [x,y] of slots){
         const head=min(1,u*1.6);
         plume(X,Y,446,45,x,y-42,7,['#247789',mint,pearl],max(0,u*2-1),head);
         groundRing(x,y,48+u*20,mint,hold(u,.38,.58,.78,1))
       }
     }
   }
 }
 function victory(s){
   for(const i of slots.keys()){
     const [x,y]=slots[i],hero=s.team[i].hero??i,color=[sun,aqua,gold,mint,sun,'#ef94ff','#78ffc3','#95b3ff'][hero];
     const t=s.ending-(s.team[i].hp?.18:.56)-i*.122;
     const glow=hold(t,0,.32,.56,1.5);
     if(!s.team[i].hp&&s.ending<.55)groundRing(x,y,49,mint,sin(PI*s.ending/.55));
     if(t<=0||t>2.1)continue;
     lens(color,x,y-5,112,25,.43*glow);
     groundRing(x,y,42+29*step(t,.21,.88),color,glow*.72);
     if(hero===6)sparkRing(x,y-86,74,step(t,.3,1.48),gold,12);
     else if(hero===7)dial(x,y-199,40,t,glow,true);
     else if(hero===4)ratchet(x-12,y-94,0,0,t-.61,true);
     else if(hero===5)sparkRing(x,y-106,96,step(t,.36,1.49),color);
     else if(hero===3)spores(x,y-105,t-.65);
     else if(hero===0){
       // The fringe of the scarf sheds sparks just after his fist rises.
       const u=step(t,.08,.55);
       if(t<.83)plume(x+12,y-92,x+79,y-139,x+17,y-151,9,firePaint,step(t,.28,.83),u);
       sparkRing(x+18,y-153,55,step(t,.46,1.13),sun,9)
     }else if(hero===1){
       const stars=[[-31,-132],[-58,-163],[-21,-192],[18,-175],[46,-207]];
       c.save();c.globalAlpha*=fade(t,1.18,.54);
       for(let n=0;n<stars.length;n++){
         const u=step(t,.41+n*.095,.51+n*.095);
         if(!u)continue;
         const [dx,dy]=stars[n],[a,b]=stars[n-1]||stars[0];
         if(n)line('#94ffef',2,x+a,y+b,x+mix(a,dx,u),y+mix(b,dy,u));
         crystal(x+dx,y+dy,7*u,aqua)
       }
       c.restore()
     }else if(t<1.55){
       const u=step(t,.14,1.52);
       envelope(x-35+74*u,y-84-139*u-79*sin(PI*u),.71*hold(u,0,.21,.76,1),sin(10*u)*.22,32*u)
     }
   }
 }
 function foreground(s,a,z,t,contact,pins){
   const q=z-a.impact,i=a.actor,m=a.key,[,,X,Y]=contact;
   if(i===-2){phase(z,false,contact);return}
   if(i>=0){
     const [x,y,k]=slots[i],id=a.hero??i;
     if(a.link)tandem(s,a,z,q,X,Y);
     if(m==='salvage'||id===6&&m==='attack'){
       const tool=m==='salvage';
       const patients=tool?[a.repair]:a.link?s.team.filter(p=>p.hp).map(p=>p.i):[];
       salvage(x-(tool?30:35)*k,y-(tool?30:53)*k,X,Y,q,tool,patients)
     }else if(m==='mimic'||id===7&&m==='attack'){
       for(const j of a.voices||[a.foe]){
         const aim=tools.anchors[s.enemies[j].id];
         shadowPlay(x-65*k,y-64*k,aim[2],aim[3],q,a.copy);
         if(a.signature)shadowPlay(x-65*k,y-96*k,aim[2],aim[3],q-.29,a.copy)
       }
     }else if(m==='map'||id===1&&m==='attack')survey(contact,z,q,m==='attack',slots[i]);
     else if(m==='attack'&&id===0)rush(X,Y,q,false,false);
     else if(m==='build'||id===4&&m==='attack')ratchet(x-61*k,y-56*k,X,Y,q,m==='build');
     else if(m==='tune'||id===5&&m==='attack'){
       for(const e of s.enemies)if(e.i===a.foe||m==='tune'&&(e.hp||a.voices?.includes(e.i))){
         const aim=tools.anchors[e.id];
         const dip=m==='tune'?ramp(q,-.07,.04):0;
         strings(x-(15+11*dip)*k,y-(56-17*dip)*k,aim[2],aim[3],q,m==='tune'||!!a.link)
       }
     }
     else if(m==='attack'&&id===3)briar(x-33*k,y-48*k,X,Y,q);
     else if(m==='split')spores(x-6*k,y-78*k,q);
     else if(m==='attack'){
       post(x-52,y-74,X,Y,step(q,-.262,0)+max(0,q)*3.4,106);
       if(q>=0)sparkRing(X,Y,123,step(q,0,.42),gold)
     }else if(m==='tonic')tonic(a,q);
     else if(m==='redirect'){
       const u=ramp(z,.13,a.impact);
       if(u>0&&u<.92)envelope(x-47-68*sin(PI*u),y-65-55*sin(PI*u),.9*(1-u*u),-.29,17*u);
       ward(x-46,y-79,q,'mail')
     }else ward(x-48,y-(id===2?53:75),q,m);
     if(a.signature){
       const hue=a.signature.tint,u=step(q,-.36,.08),r=74-39*u;
       const glow=hold(q,-.36,-.16,.03,.32);
       c.save();c.globalAlpha*=glow;
       const mid=y-66*k;
       for(let j=0;j<6;j++){
         const a=j*TAU/6+u*1.5;
         arc(hue,3,x,mid,r,a,a+.56);
         crystal(x+cos(a)*r,mid+sin(a)*r,9,hue)
       }
       c.restore();
       if(q>-.06)for(const ally of s.team){
         if(!ally.hp||ally.i!==i&&![3,5,6].includes(id))continue;
         const [ax,ay]=slots[ally.i];
         const v=step(q,-.06,.38);
         sparkRing(ax,ay-65,88,v,hue,13);
         groundRing(ax,ay,52+37*v,hue,1-v)
       }
     }
     return
   }
   const ret=a.returnType,venn=s.team.findIndex(p=>p.hero===0);
   const target=a.intent.area&&venn>=0?venn:a.intent.target;
   const [x,y]=slots[target]||slots[0],ay=y-((s.team[target]?.hero??target)===2?48:65);
   if(s.id==='bridge'){
     if(m==='toll')toll(s,q,pins.bell);
     else stones(x,y,q,m==='crush',pins.fist)
   }
   if(q<0||!ret)return;
   if(a.saved>=0){
     const [ax,ay]=slots[a.saved];
     spores(ax-57,ay-65,q);
     briar(ax-64,ay-65,X,Y,q-.51);
     if(ret==='split')return
   }
   ward(x-33,ay,q,ret,true);
   if(ret==='mail')post(x-44,ay,X,Y,(q-.069)/.442,117,1.23);
   else{
     if(ret==='relay'){
       // Pick up the blow where it was intercepted and deliver it to
       // Venn. For a hit on Venn, show Pip's seal flying in instead.
       const [vx,vy]=slots[venn]||slots[0];
       const [px,py]=slots[s.team.findIndex(p=>p.hero===2)]||slots[2];
       const [dx,dy]=target===venn?[px-38,py-72]:[x-34,ay];
       post(dx,dy,vx-60,vy-85,q/.267,70,.88)
     }
     rush(X,Y,q-.51,ret==='relay',true)
   }
 }
 return {atmosphere:composite(atmosphere),wake:composite(wake),victory:composite(victory),
   foreground:composite(foreground),impact:composite(impact),phase:composite(phase)}
};
