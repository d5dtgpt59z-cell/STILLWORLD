// STILLWORLD · side-view battle staging. The battle resolver owns the clock.
// Every effect is local to this encounter, and never drives a combat decision.
window.BellScene=function(c,im,P,room,chamber,voyage){
 'use strict';
 const {box,grad,rhomb,star,centered,cream,gold}=P;
 const {round:R,sin,cos,PI,min,max,abs}=Math, TAU=2*PI;
 const clamp=v=>max(0,min(1,v)), step=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=q=>q*q*(3-2*q), mix=(a,b,u)=>a+(b-a)*u;
 const ramp=(t,a,b)=>ease(step(t,a,b)), hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
 const slots=[[574,339,1.27],[708,306,1.24],[857,369,1.32]];
 // [torso x/y, near contact x/y, floating number x/y, ground y, width]
 const anchors={
   parasol:room==='grove'?[126,230,181,212,128,120,320,157]:[235,228,280,223,238,113,358,182],
   coffin:['grove','watch'].includes(room)?[330,271,402,257,336,155,364,216]:[224,255,302,253,232,117,360,243],
   warden:[218,231,312,228,261,112,367,303],
   ray:['trawl','tidebell'].includes(room)?[319,253,393,243,336,154,353,202]:[242,208,319,201,249,111,345,261],
   lacewing:room==='latch'?[224,215,273,178,234,103,344,201]:room==='echo'?[320,231,355,202,320,139,337,155]:[110,194,145,167,111,115,307,148],
   breaker:[232,256,322,257,233,124,358,260],
   inspector:room==='escort'?[317,258,369,238,321,143,363,189]:[219,243,280,211,228,111,360,209],
   regent:[217,230,317,227,257,119,366,300],
   choir:[316,250,398,249,330,138,373,227],
   keeper:[234,245,292,244,253,147,369,294],
   slag:[287,287,349,276,312,172,364,205],
   whistle:['trawl','echo'].includes(room)?[119,211,168,212,129,135,337,151]:[124,185,161,186,125,142,321,153]
 };
 const amber='#ffaf4a', aqua='#6affed', ice='#a8e2ff',ink='#241431';
 let floats=[],sparks=[],blows=[],shock=0,bellFlash=0;
 const tools={c,P,light,slots,anchors,step,ramp,hold,mix,clamp,room};
 const fx=BattleEffects(tools),creatures=CreatureFX(tools);
 const actors=BattleActors({...tools,im,fx});
 const opponents=EnemyStage({...tools,im,shade,compass,star,gold,aqua,amber});
 const hit=[0,0,0],masks={};
 let released=2,postCrab=false;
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
   actors.emit(e,d);opponents.signal(e,d);
   const i=d.target,j=d.foe??s.action?.foe??0,hero=i>=0&&i<3;
   const p=anchors[s.enemies[j]?.id]||anchors.keeper;
   const x=hero?slots[i][0]:p[2],y=hero?slots[i][1]-(s.team[i].hero===2?48:65):p[3];
   function note(txt,color,scale=1,life=1.03){
     const nx=hero?x:p[4],ny=hero?slots[i][1]-[153,146,126,153,151,162,138,160][s.team[i].hero??i]:p[5];
     const stacked=floats.filter(f=>abs(f.x-nx)<72&&f.t<.42).length;
     floats.push({x:nx,y:ny+33*stacked,txt,col:color,scale,t:0,life});
   }
   switch(e){
     case 'damage':{
       const power=d.damage>=150?1.3:1;
       const col=d.guarded?ice:d.marked?aqua:hero?'#ff9871':cream;
       const hue=s.action?.key;
       const hot=d.guarded?ice:hero?(hue==='toll'?aqua:'#ff764a'):d.marked||s.action?.hero===1?aqua:s.action?.hero===3?'#91ff8a':amber;
       if(hero)hit[i]=.29;
       else{
         if(s.enemies[j]?.hp===0||d.down){
           spray(p[0],p[1],hot,23,194,-10)
         }
       }
       note(String(d.damage),col,hero?1.66:power>1?2.22:1.95);
       shock=max(shock,(hero?.17:.112)*power);
       blows.push({x,y,col:hot,t:0,power,hero,guarded:d.guarded});spray(x,y,hot,13,157*power);
       break;
     }
     case 'status':
       if(d.label)note(d.label,'#97fcdf');
       if(d.target===s.orrik&&d.label==='Crab ×2'){released=0;postCrab=!!s.action?.link}
       break;
     case 'bolt':spray(p[2],p[3],aqua,15,111,50);break;
     case 'block':note(d.kind==='mail'?'Returned!':d.kind==='split'?'Split!':'Blocked!',gold,1,.472);spray(x,y,ice,14);break;
     case 'heal':note('+'+d.amount,'#96ffab',1.75);spray(x,y,'#72ffb5',25,73,-10);break;
     case 'phase':shock=.24;spray(240,225,'#22ffed',35,210,40);break;
     case 'impact':
      if(d.key==='map')spray(p[0],p[1],aqua,22);
      if(d.key==='counter'||d.key==='guard')spray(x,y,ice,16,74,25);
      if(d.intent?.support){
        const dest=anchors[s.enemies[d.intent.ally].id];spray(dest[0],dest[1],amber,26,88,-11)
      }
      break;
     case 'response':spray(p[2],p[3],amber,14,215);break;
     case 'end':
      if(d.result==='win'&&s.id==='bridge'){spray(225,195,aqua,68,192,-38);bellFlash=.69;shock=.21}
      break;
   }
 }
 function update(dt){
   actors.update(dt);opponents.update(dt);released+=dt;
   shock=max(0,shock-dt);bellFlash=max(0,bellFlash-dt);
   for(let i=0;i<3;i++)hit[i]=max(0,hit[i]-dt);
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
 function scenery(s,t,mine,phase,z,inGrove){
   if(!mine&&s.id!=='bridge'){
     const grove=inGrove||s.id==='grove'||s.id==='warden';
     const water=voyage===3||!voyage&&['latch','tidebell'].includes(room);
     const abbey=voyage===4||!voyage&&['echo','chorus'].includes(room);
     const chapter=voyage||({trawl:5,winch:5,watch:6,clerk:6,escort:7,governor:7})[room];
     const late=chapter===5?im.quayArena:chapter===6?im.cityArena:chapter===7?im.spireArena:null;
     const plate=late?late:water&&im.tideArena?im.tideArena:abbey&&im.choirArena?im.choirArena:s.id==='warden'?im.sluiceArena||im.groveArena:chamber==='hall'?im.hallArena:grove?im.groveArena:im.meadow||im.mine;
     const h=R(976*plate.height/plate.width);
     c.save();c.imageSmoothingEnabled=true;
     c.drawImage(plate,-8,R((390-h)*.55),976,h);c.restore();
     box(0,115,960,280,grad(115,280,['#19122c00','#2b14282c','#1e13293f']));
     if(late){
       const harbor=chapter===5,spire=chapter===7;
       const hue=harbor?'#5beeff':spire?'#ff8758':'#ffdb86';
       box(0,0,960,384,grad(0,384,['#26162a52','#130f2e46','#07101f66']));
       for(let n=0;n<17;n++){
         const x=R(19+(n*367+23*sin(t*.74+n))%937);
         const y=R((harbor?251:74)+(n*139)%(harbor?85:160)+6*cos(t*1.71+n));
         const u=.31+.26*sin(2.7*t+n);
         light(x,y,25+n%7,hue,u);
         c.save();c.globalAlpha=u;
         if(harbor)box(x,y,4+n%18,2,'#b2fbff');
         else star(x,y,2+n%4,hue);
         c.restore()
       }
       if(s.boss.phase===2)box(0,0,960,384,grad(0,384,['#ba321f71','#a42b3235','#6b221133']))
     }else if(water||abbey){
       box(0,0,960,385,grad(0,385,['#10123951','#10133726','#0a101c43']));
       for(let k=0;k<18;k++){
          const x=R(7+(k*337)%945+14*sin(t*.74+k)),y=R(246+k*10%94+5*sin(t*1.4+k));
          const a=.31+.24*sin(t*3+k);
          light(x,y,16+k%7,water?'#76eaff':'#dda4ff',a);
          c.save();c.globalAlpha=a;
          if(water)box(x,y,3+k%13,1,'#9cedff');
          else star(x,y-(k*13)%110,k%4+1,'#ffe0ff');
          c.restore()
       }
       if(s.boss.phase===2)box(0,0,960,384,grad(0,384,['#4e045c73','#9434753a','#11083532']))
     }else if(grove){
       box(0,0,960,384,grad(0,384,['#160d3652','#0c193455','#1013332d']));
       for(let k=0;k<14;k++){
         const x=R(35+(k*337)%884+12*sin(t*.74+k)),y=R(166+(k*91)%138+5*sin(t*1.4+k));
         const r=1+k%3;
         light(x,y,19+5*r,'#ff9b42',.34+.14*sin(t*3+k));
         box(x-r,y-r,2*r+1,2*r+3,'#ffaf58');box(x,y-r,1,r+1,cream)
       }
       if(s.boss.phase===2)box(0,0,960,384,grad(0,384,['#94173570','#9434753a','#11083532']))
     }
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
 function heroPose(f,hero,z,t,contact){
   const {s,motion,target,foe}=f,i=hero.i,a=s.action,own=a?.actor===i||a?.link?.with===i,ready=s.actor===i;
   const [baseX,baseY,scale]=slots[i],dead=!hero.hp&&s.result!=='win',guard=!s.result&&(hero.guard||hero.counter);
   // Reduced motion retains the original still silhouettes and fixed feet.
   const animated=motion?actors.pose(s,hero,contact):null;
   const x=animated?.x??baseX,y=animated?.y??baseY;
   const floor=animated?.base??baseY,jump=max(0,floor-y);
   const selected=target==null?ready:target===i;
   shade(x,floor-1,dead?84:69-jump*.16,12-jump*.045,max(.27,.9-jump*.007));
   if(selected&&!s.result){
     c.save();c.globalAlpha=.75+.18*sin(t*4);oval(x,y,52,target!=null?'#71ff9c':gold,1.3,.148);c.restore();
     light(x,y-9,65,target!=null?'#32ff87':'#ffb840',.17)
   }
   if(!dead&&guard)light(x,y-58,78,hero.counter?'#f49f46':'#76b3ff',.19);
   if(animated){
     if(own&&hero.hero===7&&a.copy){
       const beat=z-a.impact,glow=hold(beat,-.43,-.12,.07,.41);
       c.save();c.globalCompositeOperation='lighter';
       for(let j=1;j<=3;j++){
          c.globalAlpha=glow*(.34-.065*j);
          actors.paint(hero.id,scale,animated.clip,max(0,animated.n-j),x+R(j*12*glow),y-5*j,0)
       }
       c.restore()
     }
     actors.paint(hero.id,scale,animated.clip,animated.n,x,y,hit[i])
   }else{
     let pose=guard?1:0;
     if(own)pose=['guard','counter'].includes(a.key)?1:z<a.impact-.15?4:z<a.impact+.16?5:6;
     if(a?.actor===-1&&hero.hero===0&&['counter','relay'].includes(a.returnType)){
       const beat=z-a.impact;pose=beat<.22?1:beat<.39?4:beat<.67?5:beat<.96?6:0
     }
     if(hit[i]>.06)pose=2;
     else if(dead)pose=3;
     else if(s.result==='win'&&s.ending>.41+i*.15)pose=7;
     const W=R(scale*160),H=R(scale*144);
     c.drawImage(im[hero.id],pose%4*160,(pose>>2)*144,160,144,x-R(W/2),y-R(scale*134),W,H)
   }
   if(selected&&!s.result&&foe==null){
     arrow(x,y-(dead?54:[137,126,113,152,141,153,119,152][hero.hero??i])-17,t,target!=null?'#9dffbe':gold)
   }
   if(!dead&&!s.result&&s.redirect&&hero.hero===2)window.BellIcon(c,'redirect',x+36,y-104);
   if(!dead&&guard&&animated?.clip!=='skill')window.BellIcon(c,hero.counter?'counter':'guard',x+47,y-110)
 }
 // The double waits between the two ranks. It uses Morrow's own idle and
 // guard cels so it can cover a different ally without moving Morrow.
 function double(s,t,motion){
   if(s.result||s.morrow<0||!s.team[s.morrow])return;
   const a=s.action,q=a?a.age-a.impact:0;
   const casting=a?.actor===s.morrow&&(a.key==='split'||a.link);
   const slot=a?.defense?.split??-1;
   if(!s.split&&!casting&&slot<0)return;
   const [mx,my]=slots[s.morrow],[dx,dy]=slots[slot]||[510,292];
   const arise=casting?ramp(q,-.18,.22):1,cover=slot>=0?ramp(q,-.37,-.055):0;
   const x=R(mix(mx,mix(484,dx-54,cover),arise)),y=R(mix(my-31,mix(296,dy-9,cover),arise)+sin(4*t)*5);
   const f=slot<0?1:1-ramp(q,.07,.49),k=.82+.18*cover;
   if(f<=0||arise<=0)return;
   c.save();
   c.globalAlpha=(.5+.27*cover)*arise*f;
   light(x,y-44,84,'#4affad',.68);
   if(motion){
     const clip=cover>.6?'block':'idle',n=clip==='idle'?Math.floor((t+.26)*10)%24:Math.floor(step(q,-.13,.25)*5);
     actors.paint('morrow',k,clip,n,x,y,0)
   }else c.drawImage(im.morrow,160,0,160,144,x-64,y-106,128,115);
   c.globalAlpha=.95*arise*f;
   oval(x,y,37*k,'#a0ffae',1.7,.15);
   for(let j=0;j<7;j++){
     const u=(j/7+t*.51)%1;
     rhomb(x+R(37*sin(u*6.28+j)),y-R(107*u),j%3===0?3:2,'#99ffb1')
   }
   c.restore()
 }
 // The final free-standing crab from Orrik’s installation cel keeps
 // walking as the other heroes take their turns. Hold it at the front
 // of the formation so its ranged shot is visible from every lineup.
 function crab(s,t,motion){
   const a=s.action,fire=a?.bolt!=null,q=fire?a.age-a.impact:-1;
   if(s.result||s.orrik<0||!s.bolts&&(!fire||q>.31))return;
   const [x,y,k]=slots[s.orrik];
   const delay=postCrab?0:.625*1.13*.52;
   if(motion&&released<delay)return;
   const u=motion?ramp(released,delay,delay+.50):1;
   const cool=motion&&fire?hold(q,.02,.09,.14,.31):0;
   const X=R(mix(x-k*75,473,u)+4*cool),Y=R(mix(y-k*10,354,u)+sin(9*t)*1.4-13*sin(u*PI));
   shade(X,Y+10,27,6,.73);
   const cell=BattleCels,idx=cell.clips.skill.first+12;
   c.save();
   c.imageSmoothingEnabled=false;
   c.drawImage(im.orrikMotion,(idx%cell.columns)*cell.width,Math.floor(idx/cell.columns)*cell.height+132,42,27,
     X-R(21*k),Y-R(16*k),R(42*k),R(27*k));
   for(let j=0;j<2;j++)rhomb(X-5+j*11,Y+15,3,j<s.bolts?'#94ffff':'#59442c');
   light(X+4,Y-5,23,'#5bfbff',.48+cool*.4);
   if(motion&&fire&&q<.37){
     const aim=anchors[s.enemies[a.bolt].id],xx=aim[2],yy=aim[3];
     const head=step(q,.02,.258),tail=step(q,.13,.31);
     for(let j=0;j<16;j++){
       const f=mix(tail,head,j/15),a=mix(X,xx,f),b=mix(Y-4,yy,f)-34*sin(f*PI);
       rhomb(R(a),R(b),R(4*j/15),j>12?cream:j<7?'#1588ba':aqua)
     }
     if(q>.23)light(xx,yy,61,aqua,.67*hold(q,.23,.25,.28,.37))
   }
   c.restore()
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
   scenery(s,t,mine,phase,z,f.grove);
   if(motion&&a){
     fx.atmosphere(s,a,z,contact);
     if(phase)fx.phase(z,true)
   }
   // Venn crosses behind Slagback on the way to the airborne target.
   const high=mine&&active.id==='whistle'&&(a?.actor===0&&a.key==='attack'||a?.link?.with===0||a?.returnType==='relay'||a?.returnType==='counter');
   let pins;
   if(mine){
     const bat=opponents.draw(s.enemies[1],a,motion);
     if(high)heroPose(f,s.team[0],z,t,contact);
     const slag=opponents.draw(s.enemies[0],a,motion);
     pins=a?.foe===1?bat:slag
   }else if(s.id==='grove'){
     const cap=opponents.draw(s.enemies[0],a,motion);
     const bear=opponents.draw(s.enemies[1],a,motion);
     pins=a?.foe===1?bear:cap
   }else if(s.enemies.length===2){
     const bird=opponents.draw(s.enemies[1],a,motion);
     const lead=opponents.draw(s.enemies[0],a,motion);
     pins=a?.foe===1?bird:lead
   }else pins=opponents.draw(s.boss,a,motion);
   for(const i of [1,0,2])if(!high||i!==0)heroPose(f,s.team[i],z,t,contact);
   double(s,t,motion);crab(s,t,motion);
   if(motion){
     if(s.result==='win'&&s.ending<2.8)fx.victory(s);
     if(a){
       if(a.actor===-1&&s.id!=='bridge')creatures(a,z,t,pins,a.intent.support?anchors[s.enemies[a.intent.ally].id]:null);
       fx.foreground(s,a,z,t,contact,pins)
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
