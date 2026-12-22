// STILLWORLD · side-view battle staging. The battle resolver owns the clock.
// Every effect is local to this encounter, and never drives a combat decision.
window.BellScene=function(c,im,P){
 'use strict';
 const {box,grad,rhomb,star,centered,cream,gold}=P;
 const {round:R,sin,cos,PI,min,max,abs}=Math, TAU=2*PI;
 const clamp=v=>max(0,min(1,v)), step=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=q=>q*q*(3-2*q), mix=(a,b,u)=>a+(b-a)*u;
 const ramp=(t,a,b)=>ease(step(t,a,b)), hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
 const slots=[[574,339,1.27],[708,306,1.24],[857,369,1.32]];
 // [torso x/y, near contact x/y, floating number x/y, ground y, width]
 const anchors={
   parasol:[235,228,280,223,238,113,358,182],
   coffin:[224,255,302,253,232,117,360,243],
   ray:[242,208,319,201,249,111,345,261],
   keeper:[234,245,292,244,253,147,369,294],
   slag:[287,287,349,276,312,172,364,205],
   whistle:[124,185,161,186,125,142,321,153]
 };
 const amber='#ffaf4a', aqua='#6affed', ice='#a8e2ff',ink='#241431';
 let floats=[],sparks=[],blows=[],shock=0,bellFlash=0;
 const tools={c,P,light,slots,anchors,step,ramp,hold,mix,clamp};
 const fx=BattleEffects(tools),creatures=CreatureFX(tools);
 let eyeX=330,eyeY=207;
 const hit=[0,0,0],hurt=[0,0],death=[-1,-1];
 // Cache the small halo texture and each cel's alpha silhouette once.
 const masks={};
 function mask(key,tint){
   const pic=im[key],n=document.createElement('canvas');
   n.width=pic.width;n.height=pic.height;
   const g=n.getContext('2d');g.drawImage(pic,0,0);
   g.globalCompositeOperation='source-in';g.fillStyle=tint;g.fillRect(0,0,n.width,n.height);
   return n
 }
 const flash={};
 for(const k of ['sable','pip','venn','bell0','bell1','bell2','bell3','slag','whistle','parasol','coffin','ray']){
   if(im[k])flash[k]=mask(k,'#fff7c7')
 }
 function light(x,y,r,col,a,ctx=c){
  if(a<.012||r<1)return;
  if(!masks[col]){
    const n=document.createElement('canvas');n.width=n.height=128;
    const g=n.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,col);v.addColorStop(.32,col+'84');v.addColorStop(1,col+'00');
    g.fillStyle=v;g.fillRect(0,0,128,128);masks[col]=n;
  }
  ctx.save();ctx.globalAlpha*=clamp(a);ctx.globalCompositeOperation='lighter';
  ctx.drawImage(masks[col],R(x-r),R(y-r),R(2*r),R(2*r));ctx.restore()
 }
 function shade(x,y,w,h,a=.8){
   c.save();c.translate(R(x),R(y));c.scale(1,h/w);
   const g=c.createRadialGradient(0,0,0,0,0,w);
   g.addColorStop(0,'#09081aff');g.addColorStop(.56,'#0b0618e9');g.addColorStop(1,'#12091900');
   c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()
 }
 function spray(x,y,col,n=15,v=100,g=145){
  for(let i=0;i<n;i++){
   const a=i*2.4,s=v*(.48+(i*23%31)/31);
   sparks.push({x,y,dx:cos(a)*s,dy:sin(a)*s*.76-48,g,col:i%4===0?cream:col,t:0,life:.26+(i*7%17)*.021,s:i%3+1});
  }
 }
 function emit(e,d,s){
   const i=d.target,j=d.foe??s.action?.foe??0,hero=i>=0&&i<3;
   const p=anchors[s.enemies[j]?.id]||anchors.keeper;
   const x=hero?slots[i][0]:p[2],y=hero?slots[i][1]-(i===2?48:65):p[3];
   function note(txt,color,scale=1,life=1.03){
     const nx=hero?x:p[4],ny=hero?slots[i][1]-[153,146,126][i]:p[5];
     const stacked=floats.some(f=>abs(f.x-nx)<72&&f.t<.42);
     floats.push({x:nx,y:ny+(stacked?33:0),txt,col:color,scale,t:0,life});
   }
   switch(e){
     case 'damage':{
       const power=d.damage>=150?1.3:1;
       const col=d.guarded?ice:d.marked?aqua:hero?'#ff9871':cream;
       const hue=s.action?.key;
       const hot=d.guarded?ice:hero?(hue==='toll'?aqua:'#ff764a'):d.marked||s.action?.actor===1?aqua:amber;
       if(hero)hit[i]=.29;
       else{
         hurt[j]=.29;
         if(s.enemies[j]?.hp===0||d.down){
           death[j]=0;spray(p[0],p[1],hot,23,194,-10)
         }
       }
       note(String(d.damage),col,hero?1.66:power>1?2.22:1.95);
       shock=max(shock,(hero?.17:.112)*power);
       blows.push({x,y,col:hot,t:0,power,hero,guarded:d.guarded});spray(x,y,hot,13,157*power);
       break;
     }
     case 'status':if(d.label)note(d.label,'#97fcdf');break;
     case 'block':note(d.kind==='mail'?'Returned!':'Blocked!',gold,1,.472);spray(x,y,ice,14);break;
     case 'heal':note('+'+d.amount,'#96ffab',1.75);spray(x,y,'#72ffb5',25,73,-10);break;
     case 'phase':shock=.24;spray(240,225,'#22ffed',35,210,40);break;
     case 'impact':
      if(d.key==='map')spray(p[0],p[1],aqua,22);
      if(d.key==='counter'||d.key==='guard')spray(x,y,ice,16,74,25);
      if(d.key==='shift')spray(282,254,amber,26,88,-11);
      break;
     case 'response':spray(p[2],p[3],amber,14,215);break;
     case 'end':
      if(d.result==='win'&&s.id==='bridge'){spray(225,195,aqua,68,192,-38);bellFlash=.69;shock=.21}
      break;
   }
 }
 function update(dt){
   shock=max(0,shock-dt);bellFlash=max(0,bellFlash-dt);
   for(let i=0;i<3;i++)hit[i]=max(0,hit[i]-dt);
   for(let i=0;i<2;i++){
     hurt[i]=max(0,hurt[i]-dt);
     if(death[i]>=0)death[i]+=dt
   }
   floats=floats.filter(f=>(f.t+=dt)<f.life);
   sparks=sparks.filter(f=>(f.t+=dt)<f.life);
   blows=blows.filter(f=>(f.t+=dt)<.25);
 }
 function oval(x,y,r,col,w=2,flat=1){
   c.beginPath();c.ellipse(R(x),R(y),max(.5,r),max(.5,r*flat),0,0,TAU);
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function line(x,y,X,Y,col,w=1){
   c.beginPath();c.moveTo(R(x),R(y));c.lineTo(R(X),R(Y));c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function compass(x,y,r,t,large=false){
   const spin=t*(large?3:.48);
   oval(x,y,r,'#145456',4);oval(x,y,r,'#7effe5',1);
   oval(x,y,r*.79,'#ffe494',1);
   for(let j=0;j<12;j++){
     const a=spin+PI*j/6;
     const xx=R(x+cos(a)*r),yy=R(y+sin(a)*r);
     if(j%3===0){rhomb(xx,yy,5,'#1d493f');star(xx,yy,7,'#98ffee')}
     else rhomb(xx,yy,2,'#efdb95');
   }
   if(large){
     c.save();c.translate(x,y);c.rotate(-spin*.55);
     for(let j=0;j<4;j++){
       c.beginPath();c.moveTo(-5,0);c.lineTo(0,-r*.89);c.lineTo(0,0);
       c.fillStyle='#ffdb81';c.fill();
       c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.89);c.lineTo(5,0);
       c.fillStyle='#e4ffff';c.fill();c.rotate(PI*.5)
     }c.restore()
   }
   light(x,y,r*1.5,'#26dbd6',.26)
 }
 function arrow(x,y,t,tint=gold,enemy=false){
   // Set the enemy cursor beside the silhouette, below the intent bars.
   c.save();c.translate(R(x+(enemy?5*sin(t*6):0)),R(y+(enemy?0:3*sin(t*5))));
   if(enemy)c.rotate(PI*.5);
   for(let j=0;j<12;j++)box(j-13,j-2,27-2*j,5,'#160e19');
   for(let j=0;j<12;j++)box(j-11,j,23-2*j,1,j<3?cream:j<7?tint:enemy?'#ff4b39':'#be6928')
   if(enemy){
     box(-8,-7,17,4,'#190e1a');box(-7,-6,15,2,cream);
     rhomb(0,-12,4,ink);rhomb(0,-12,3,tint)
   }
   c.restore()
 }
 function scenery(s,t,mine,phase,z){
   if(!mine&&s.id!=='bridge'){
     const plate=im.meadow||im.mine;
     const h=R(976*plate.height/plate.width);
     c.save();c.imageSmoothingEnabled=true;
     c.drawImage(plate,-8,R((390-h)*.55),976,h);c.restore();
     box(0,115,960,280,grad(115,280,['#19122c00','#2b14282c','#1e13293f']));
   }else if(mine){
     c.save();c.imageSmoothingEnabled=true;c.drawImage(im.mine,-4,-10,968,430);c.restore();
     const pulse=.91+.07*sin(t*8)+.04*cos(t*18);
     box(0,120,960,280,grad(120,280,['#18091e00','#200c1d21','#1c102538']));
     for(const [x,y,r] of [[274,100,57],[443,127,43],[536,127,46],[721,102,58],[880,98,65],[485,208,99],[341,171,44],[662,160,45]]){
       light(x,y,r,'#ff912c',.24*pulse+.046*sin(t*9+x))
     }
     for(let j=0;j<16;j++){
       const k=(j*.618+t*.14)%1;
       const x=R(486+42*sin(7.3*j+t)),y=R(220-k*106);
       c.globalAlpha=.49*sin(k*PI);box(x,y,1,2,cream);c.globalAlpha=1
     }
   }else{
     c.drawImage(im.bridge,-4,-13,968,422);
     light(448,93,134,'#ff9655',.08+.05*sin(t*1.36));
     if(s.boss.phase===2){
       const v=phase?clamp(z):1;c.save();c.globalAlpha=v*.26;
       box(0,0,960,393,grad(0,393,['#510849','#7e2143','#161036']));c.restore();
       light(455,85,154,'#ff6232',.12)
     }
   }
   for(let k=1;k<(mine?38:55);k++){
     const xx=R((k*181+t*(9+k%11))%980),yy=R(387-(k*57+t*(8+k%13))%264);
     c.globalAlpha=(.45+.4*sin(t*2+k*1.74))*clamp((yy-122)/84);
     box(xx,yy,k%4===0?3:2,1,k%5===0?'#ff9a31':'#ffde89');
     if(k%13===0)light(xx,yy,5,'#ffb844',.26)
   }
   c.globalAlpha=1;
   box(0,305,960,96,grad(305,96,['#100b2100','#160c282e','#0a0619c4']))
 }
 // A defeated enemy collapses into discrete, offset bands of its last cel.
 // The remaining enemy retains its own anchor, target cursor and timing.
 function sprite(id,sx,sy,w,h,x,y,W,H,stun,fall,motion){
   const alpha=fall<0?1:1-step(fall,.11,.82);
   c.save();c.globalAlpha=alpha;
   if(fall>.17&&motion){
     // Split the actual sprite into cells. Work in source pixels, rounding
     // both ends of each cell against the same original destination rect.
     const u=step(fall,.17,.82),cells=14;
     for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
       const a=R(i*w/cells),b=R((i+1)*w/cells),d=R(j*h/cells),e=R((j+1)*h/cells);
       const x0=R(a*W/w),x1=R(b*W/w),y0=R(d*H/h),y1=R(e*H/h);
       const n=i*113+j*17,v=ramp(u,.22*(j/cells)+.12*sin(n)**2,.96);
       const dx=R(((i-7)*11+62*sin(n))*v),dy=R((-155+74*cos(n*2))*v+103*v*v);
       const xx=R(x+x0+dx),yy=R(y+y0+dy),k=1-v*.61;
       c.drawImage(im[id],sx+a,sy+d,b-a,e-d,xx,yy,R((x1-x0)*k),R((y1-y0)*k));
       if(v>.1&&n%6===0)star(xx,yy,R(6*sin(v*PI)),n%4?gold:aqua)
     }
   }else{
     const args=[sx,sy,w,h,x,y,W,H];c.drawImage(im[id],...args);
     if(stun>.17&&motion){c.globalAlpha*=step(stun,.17,.29)*(['venn','sable','pip'].includes(id)?.21:.36);c.drawImage(flash[id],...args)}
   }
   c.restore()
 }
 function drawKeeper(b,a,t,z,motion,phase){
   const dead=b.hp<=0,fade=dead?1-step(death[0],.1,.82):1;
   if(fade<=0)return;
   const enemy=a?.actor===-1,wind=enemy&&!a.hit,catchHit=hurt[0]>0||phase;
   const k=catchHit||dead?3:wind?1:enemy&&a.hit&&z<a.impact+.33&&a.key!=='toll'?2:0;
   const id='bell'+k,pic=im[id];
   let gx=206,gy=369;
   if(motion){
      gx-=R(hurt[0]*43);
      if(wind)gx-=R(9*ramp(z,0,.5));
      if(k===2)gx+=R(19*(1-ramp(z,a.impact+.08,a.impact+.33)));
      if(k===0&&sin(t*2.24)>.74)gy-=1;
      if(dead)gy+=R(32*death[0]**2)
   }
   const bx=gx-Math.floor(pic.width/2),by=gy-pic.height;
   shade(214,350,186,31,.91*fade);shade(164,357,82,13,.87*fade);shade(311,352,62,12,.86*fade);
   sprite(id,0,0,pic.width,pic.height,bx,by,pic.width,pic.height,hurt[0],dead?death[0]:-1,motion);
   if(dead)return;
   const cx=bx+[175,168,165,196][k],cy=by+[194,174,211,151][k];
   const glow=(b.phase===2?.44:.23)+.1*sin(t*3)+b.time*.25+(wind?.27:0);
   light(cx,cy,64,'#09d2cc',glow);
   if(k===0)light(bx+211,by+99,15,'#54fff4',.73+.12*sin(t*3));
   if(b.mark)compass(cx,cy,36,t);
   if(wind&&motion){
     const u=clamp(z/a.impact);
     if(a.key==='toll'){
       oval(cx,cy,14+70*(1-u),aqua,1);oval(cx,cy,33+62*(1-u),'#efbf65',1,.7);
       light(cx,cy,135,'#79ffeb',u*.64)
     }else{
       light(bx+238,by+35,68,amber,u*.74);
       for(let j=0;j<9;j++){
         const angle=j*TAU/9+z*4,r=37+21*cos(j*43+z*6);
         star(bx+238+cos(angle)*r,by+35+sin(angle)*r,2+R(u*2),cream)
       }
     }
   }
 }
 function drawBeast(b,a,t,z,motion){
   const i=b.i,bat=b.id==='whistle',base=anchors[b.id],fallen=b.hp<=0;
   const fade=fallen?1-step(death[i],.1,.82):1;
   if(fade<=0)return;
   const acts=a?.actor===-1&&a.foe===i;
   const q=acts?z-a.impact:0;
   const pose=fallen||hurt[i]>0?3:!acts?0:q<-.26?1:q<.18?2:q<.34?1:0;
   const dim=bat?170:251,air=bat?6*sin(t*3.1)+3*cos(t*5.3):0;
   let x=base[0],y=bat?base[1]-air:base[6],jump=0;
   if(motion){
     x-=R(hurt[i]*54);
     if(acts){
       if(bat){
         x+=R(22*hold(q,-.35,-.1,.08,.42)-8*hold(q,-a.impact,-.41,-.36,-.1));
         y-=R(7*hold(q,-.38,-.16,.01,.32))
       }else{
         const dest=slots[a.intent.target]||slots[0];
         const charge=hold(q,-.265,-.01,.07,.42);
         const recoil=hold(q,-a.impact,-.35,-.265,-.08);
         jump=26*sin(charge*PI);
         x=mix(x,dest[0]-128,charge)-14*recoil;
         y=mix(y,dest[1]+6,charge)-jump;
         if(charge>.01){
           for(let m=0;m<23;m++){
             const p=(m*.47+3*t)%1,yy=y-26-m*4;
             c.globalAlpha=charge*(1-p);
             box(x-45-p*143,yy,4+(m%5)*6,2,m%2?'#ff913a':'#ffe592')
           }
           c.globalAlpha=1
         }
       }
     }
     if(fallen&&bat)y+=R(165*death[i]**2)
   }
   const l=R(x-dim*.5),top=R(y-dim*(bat?.5:305/320));
   shade(x,bat?base[6]:y+jump-3,bat?64:112,bat?10:19,fade*(bat?.46:.86));
   sprite(b.id,320*(pose%2),320*(pose>>1),320,320,l,top,dim,dim,hurt[i],fallen?death[i]:-1,motion);
   if(fallen)return;
   const cx=x,cy=bat?y:y-86;
   if(!bat){
     const burn=.19+.1*sin(5*t)+.2*b.time+(acts?.33:0);
     light(cx-15,cy-43,70,'#ff901d',burn);light(cx+42,cy,41,'#ff500b',burn);
     if(acts&&q<.16)light(cx,cy+48,148,'#ff621c',.23);
   }else{
     light(cx+35,cy+4,29,'#ffc157',acts?.65:.15+.08*sin(t*4))
   }
   if(b.mark)compass(cx,cy,bat?27:34,t)
 }
 // Traveling creatures use the same atlas format, with the ray pivoted
 // around its body and the two ground creatures planted on the grass.
 function traveler(b,a,t,z,motion){
   const fade=b.hp?1:1-step(death[0],.1,.82);
   if(fade<=0)return;
   const p=anchors[b.id],ray=b.id==='ray',bear=b.id==='coffin';
   const attacking=a?.actor===-1,q=attacking?z-a.impact:-2;
   const pose=!b.hp||hurt[0]>0?3:!attacking?0:q<-.23?1:q<.19?2:q<.36?1:0;
   const dim=ray?290:bear?319:252;
   const u=attacking&&motion?hold(q,-.27,-.02,.085,.41):0;
   const wind=attacking&&motion?hold(q,-.6,-.35,-.28,-.08):0;
   const goal=slots[a?.intent?.target]||slots[0];
   const lift=ray?0:bear?31*sin(u*PI):11*sin(u*PI);
   let x=p[0],y=ray?p[1]:p[6];
   if(motion){
     x-=hurt[0]*60+wind*(ray?9:17);
     if(ray){
       x+=u*29; y+=6*sin(t*2.4)+2*sin(t*4)-12*wind+5*u;
       if(!b.hp)y+=122*death[0]**2;
     }else{
       x=mix(x,bear?goal[0]-128:p[0]+42,u);
       y=mix(y,bear?goal[1]+5:p[6],u)-lift
     }
   }
   x=R(x);y=R(y);
   const l=R(x-dim/2),top=R(y-dim*(ray?.5:305/320));
   shade(x,ray?p[6]:y+lift-3,ray?113:bear?135:97,ray?11:19,fade*(ray?.42:.86));
   sprite(b.id,320*(pose%2),320*(pose>>1),320,320,l,top,dim,dim,hurt[0],b.hp?-1:death[0],motion);
   if(!b.hp)return;
   const strength=.26+.07*cos(4*t)+b.time*.28+wind*.3;
   if(ray){
     eyeX=x+[89,56,92,73][pose];eyeY=y+[1,53,46,12][pose];
     light(eyeX,eyeY,25,'#ff5f37',strength);
   }else if(bear){
     light(x+[-3,-7,-28,-49][pose],y-[161,126,164,196][pose],55,'#ffb840',strength);
   }else{
     light(x-2,y-[186,126,132,163][pose],57,'#ff747d',strength);
   }
   if(b.mark)compass(x,ray?y:y-(bear?92:131),35,t)
 }
 function heroPose(f,hero,z,t,contact){
   const {s,motion,target,foe}=f,i=hero.i,a=s.action,own=a?.actor===i,ready=s.actor===i;
   const [baseX,baseY,scale]=slots[i],dead=!hero.hp,guard=!s.result&&(hero.guard||hero.counter);
   const move=a?.key,counter=a?.actor===-1&&a.returnType&&a.returnType!=='mail'&&i===0;
   let x=baseX,y=baseY,pose=guard?1:0,jump=0;
   if(own){
     if(move==='guard'||move==='counter')pose=z<.19?4:1;
     else pose=z<a.impact-.15?4:z<a.impact+.16?5:z<a.duration-.085?6:0;
     if(motion&&i===2&&['attack','redirect'].includes(move)){
       jump=20*sin(PI*step(z,.1,a.duration-.05));y-=jump
     }
   }
   if(counter){
     const q=z-a.impact;
     pose=q<.22?1:q<.39?4:q<.67?5:q<.96?6:0
   }
   if(motion&&(own&&i===0&&move==='attack'||counter)){
     // The hand on pose 5 is 76 pixels forward of the planted foot.
     // A high counter to Tinwhistle clears Slagback before the crest.
     const q=z-a.impact-(counter?.51:0);
     const lunge=hold(q,-.288,-.014,.09,.445);
     x=mix(x,contact[2]+76,lunge)+12*hold(q,-.435,-.306,-.289,-.15);
     jump=(contact[3]<220?56:37)*sin(PI*lunge);
     y=mix(y,contact[3]+91,lunge)-jump;
     fx.wake(x,y,baseX,baseY,lunge,q,a.returnType==='relay',im)
   }
   if(hit[i]>.06){pose=2;if(motion)x+=R(hit[i]*31)}
   else if(dead)pose=3;
   else if(s.result==='win'&&s.ending>.41+i*.15)pose=7;
   if(!dead&&!a&&!s.result&&motion&&sin(t*3.6+i*1.86)>.5)y--;
   x=R(x);y=R(y);
   const selected=target==null?ready:target===i;
   shade(x,y+jump-1,dead?84:69,12,.9-jump*.007);
   if(selected&&!s.result){
     c.save();c.globalAlpha=.75+.18*sin(t*4);oval(x,y,52,target!=null?'#71ff9c':gold,1.3,.148);c.restore();
     light(x,y-9,65,target!=null?'#32ff87':'#ffb840',.17)
   }
   if(!dead&&guard)light(x,y-58,78,i===0&&hero.counter?'#f49f46':'#76b3ff',.19);
   const W=R(scale*160),H=R(scale*144);
   sprite(hero.id,pose%4*160,(pose>>2)*144,160,144,x-R(W/2),y-R(scale*134),W,H,hit[i],-1,motion);
   if(selected&&!s.result&&foe==null){
     arrow(x,y-(dead?54:[137,126,113][i])-17,t,target!=null?'#9dffbe':gold)
   }
   if(!dead&&!s.result&&s.redirect&&i===2)window.BellIcon(c,'redirect',x+36,y-104);
   if(!dead&&guard)window.BellIcon(c,hero.counter?'counter':'guard',x+47,y-110)
 }
 function debris(t){
   for(const v of sparks){
     const x=R(v.x+v.dx*v.t),y=R(v.y+v.t*(v.dy+v.g*v.t));
     c.globalAlpha=clamp(2*(1-v.t/v.life));box(x,y,v.s,v.s,v.col);
     if(v.s===3)light(x,y,12,v.col,.38);
   }c.globalAlpha=1;
   for(const v of blows)fx.impact(v);
   if(bellFlash>0)light(220,246,254,'#49fff2',bellFlash*.48)
 }
 function scene(f){
   const {s,time,motion,foe}=f,a=s.action,t=motion?time:0;
   const z=a?.age||0,mine=s.id==='mine',phase=a?.actor===-2;
   const active=s.enemies[a?.foe??0]||s.enemies[0],contact=anchors[active.id];
   c.save();box(0,0,960,540,'#0a0a1b');
   c.beginPath();c.rect(0,0,960,384);c.clip();
   if(motion&&a){
     // A restrained push toward contact. Menus and the entire HUD stay fixed.
     const duration=a.duration+(a.returnType?.56:0);
     const reversal=a.returnType?ramp(z-a.impact,.08,.52):0;
     const focus=a.actor===-1?mix(565,340,reversal):a.actor>=0&&!['attack','map'].includes(a.key)?670:340;
     const kind=phase?.055:a.actor===-1?.033+(a.returnType==='relay'?.009:0)*reversal:.021;
     const u=hold(z,0,min(.43,a.impact),duration-.41,duration);
     const k=1+kind*u;
     c.translate(R((1-k)*focus),R((1-k)*260));c.scale(k,k)
   }
   if(motion&&shock>0)c.translate(R(sin(t*154)*shock*12),R(cos(t*95)*shock*10));
   scenery(s,t,mine,phase,z);
   if(motion&&a){
     fx.atmosphere(s,a,z,contact);
     if(phase)fx.phase(z,true)
   }
   // Venn crosses behind Slagback on the way to the airborne target.
   const high=mine&&active.id==='whistle'&&(a?.actor===0&&a.key==='attack'||a?.returnType==='relay'||a?.returnType==='counter');
   if(mine){
     drawBeast(s.enemies[1],a,t,z,motion);
     if(high)heroPose(f,s.team[0],z,t,contact);
     drawBeast(s.enemies[0],a,t,z,motion)
   }else if(s.id==='bridge')drawKeeper(s.boss,a,t,z,motion,phase);
   else traveler(s.boss,a,t,z,motion);
   for(const i of [1,0,2])if(!high||i!==0)heroPose(f,s.team[i],z,t,contact);
   if(motion){
     if(a){
       if(a.actor===-1&&s.id!=='bridge')creatures(a,z,t,eyeX,eyeY);
       fx.foreground(s,a,z,t,contact)
     }
     debris(t)
   }
   if(foe!=null&&s.enemies[foe]?.hp&&!a&&!s.result){
     const p=anchors[s.enemies[foe].id];
     const x=R(p[0]+p[7]*.5+21),y=p[1];
     light(x,y,36,'#ff7843',.36);arrow(x,y,t,'#ffad48',true)
   }
   c.restore();
   // Lay out combat text on unscaled whole pixels so impact zoom cannot
   // change the shape or spacing of the digits, even on a bright flash.
   for(const n of floats){
     const y=max(110,n.y-(motion?R(23*ramp(n.t,0,.39)+sin(n.t*9)*3):8));
     c.save();c.globalAlpha=clamp((n.life-n.t)/(n.life<1?.13:.25));
     const size=n.scale>1?(motion&&n.t<(n.scale>2?.23:.083)?3:2):1,px=-R(RidgeType.width(n.txt,1)/2);
     c.translate(n.x,y-(size===3?6:0));c.scale(size,size);
     for(const [dx,dy] of [[-1,0],[0,-1],[1,0],[0,1],[1,2]])RidgeType.draw(c,n.txt,px+dx,dy,'#160e1f',1);
     RidgeType.draw(c,n.txt,px,0,n.col,1);
     c.restore()
   }
 }
 return {scene,emit,update,slots}
};
