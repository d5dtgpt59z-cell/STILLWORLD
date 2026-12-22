// STILLWORLD · side-view battle staging. The battle resolver owns the clock.
// Every effect is local to this encounter, and never drives a combat decision.
window.BellScene=function(c,im,P,room,chamber,voyage,fieldSize){
 'use strict';
 const {box,grad,rhomb,star,centered,cream,gold}=P;
 const {round:R,sin,cos,PI,min,max,abs}=Math, TAU=2*PI;
 const clamp=v=>max(0,min(1,v)), step=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=q=>q*q*(3-2*q), mix=(a,b,u)=>a+(b-a)*u;
 const ramp=(t,a,b)=>ease(step(t,a,b)), hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
 const slots=fieldSize===1?[[707,347,1.34]]:
   fieldSize===2?[[609,348,1.31],[792,325,1.29]]:[[574,339,1.27],[708,306,1.24],[857,369,1.32]];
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
 // Patrols have one set of pivots per lane. Anchor damage, selection,
 // projectile origins and attacks to the same bodies as each pairing swaps.
 const patrol=BellBattle.rules.patrols[room];
 if(patrol){
   const near={
     slag:[327,273,404,264,333,153,365,219],
     coffin:[329,269,401,259,334,145,365,215],
     ray:[322,244,397,239,328,133,355,201],
     parasol:[327,260,386,234,332,143,360,182],
     lacewing:[319,224,369,204,325,125,336,161]
   };
   const rear={
     coffin:[117,254,179,244,124,140,343,191],
     ray:[113,215,170,203,118,119,321,180],
     parasol:[115,234,168,213,117,120,326,157],
     lacewing:[110,195,156,167,111,115,307,149],
     whistle:[118,208,169,209,129,129,333,151]
   };
   const [leader,partner]=BellBattle.rules.rooms[room];
   anchors[leader]=near[leader];anchors[partner]=rear[partner]
 }
 const boss=BellScene.bosses[room];
 const guardian=BellBattle.rules.champions[room];
 const backgrounds={pilgrim:'pilgrim',saltmead:'saltmead',lanterns:'lanterns',crossing:'rootBridge',
   beacon:'beacon',pressure:'soundingGallery',siding:'sidingLate',scales:'scalesLate',threshold:'gateLate',measure:'measure'};
 if(boss)Object.assign(anchors,boss.anchors);
 const amber='#ffaf4a', aqua='#6affed', ice='#a8e2ff',ink='#241431';
 let floats=[],sparks=[],blows=[],shock=0,bellFlash=0;
 const tools={c,im,P,light,slots,anchors,step,ramp,hold,mix,clamp,room,boss};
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
   const i=d.target,j=d.foe??s.action?.foe??0,hero=Number.isInteger(i)&&i>=0&&i<slots.length;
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
       if(d.label&&!(room==='postmaster'&&d.label.startsWith('Exposed')))note(d.label,'#97fcdf');
       if(d.target===s.orrik&&d.label==='Crab ×2'){released=0;postCrab=!!(s.action?.link||s.action?.signature)}
       break;
     case 'bolt':spray(p[2],p[3],aqua,15,111,50);break;
     case 'block':note(d.kind==='mail'?'Returned!':d.kind==='split'?'Split!':'Blocked!',gold,1,.472);spray(x,y,ice,14);break;
     case 'heal':note('+'+d.amount,'#96ffab',1.75);spray(x,y,'#72ffb5',25,73,-10);break;
     case 'phase':shock=.24;spray(p[0],p[1],'#22ffed',35,210,40);break;
     case 'impact':
      if(d.key==='map')spray(p[0],p[1],aqua,22);
      if(d.key==='counter'||d.key==='guard')spray(x,y,ice,16,74,25);
      if(d.intent?.support){
        const dest=anchors[s.enemies[d.intent.ally].id];spray(dest[0],dest[1],amber,26,88,-11)
      }
      break;
     case 'response':spray(p[2],p[3],amber,14,215);break;
     case 'end':
      if(d.result==='win'&&s.id==='bridge'){spray(p[0],p[1],aqua,68,192,-38);bellFlash=.69;shock=.21}
      break;
   }
 }
 function update(dt){
   actors.update(dt);opponents.update(dt);released+=dt;
   shock=max(0,shock-dt);bellFlash=max(0,bellFlash-dt);
   for(let i=0;i<slots.length;i++)hit[i]=max(0,hit[i]-dt);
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
 // The firebox sits beyond the yard. Bake the junction with the floor once.
 // Build a wide, unobstructed fighting floor once per encounter.
 let floorArt;
 function stageFloor(theme){
   if(!floorArt){
     const stops=[['lamp',86,152,20,86,104],['lamp',874,152,20,874,104]];
     floorArt=LocalSurvey.build({flag:k=>k==='broken'&&voyage>=8},'arena-'+room,
       {unit:2,bounds:[[-16,147],[980,147],[980,434],[-16,434]],stops},992,440,theme)
   }
   c.save();c.imageSmoothingEnabled=false;c.drawImage(floorArt,-16,-18);
   box(-16,-18,992,440,grad(0,420,['#0a0e2b38','#1f143449','#190e2d84']));c.restore()
 }
 function foundry(t){
   stageFloor('foundry');
   box(0,0,960,390,grad(0,390,['#180e25a8','#1c0f23a8','#1a0f213a','#100e2b44']));
   const pulse=.22+.053*sin(t*5)+.023*cos(t*13);
   light(480,47,124,'#ff450f',pulse);
   light(480,194,115,'#ff802a',pulse);
   for(const x of [64,896])light(x,108,97,'#ff5a13',pulse);
   for(let j=0;j<26;j++){
     const u=(j*.618+t*.28)%1;
     const x=R(480+80*sin(j*3.9)+18*cos(t*2+j)),y=R(229-u*152);
     c.globalAlpha=.83*sin(u*PI);box(x,y,2,2+j%3,j%3?'#ffcd58':'#ff7b36')
   }
   c.globalAlpha=1
 }
 // The Spindle remembers the field it defended, the towns in its care
 // and, finally, the rooms of one particular home.
 function archiveStage(s,t,transition){
   const b=s.boss,stage=b.phase,open=b.mark>0;
   const glow=stage===3?'#6effeb':stage===2&&!open?'#ff7548':'#ffd77d';
   function print(img,x,y,w,h,a){
     if(!img)return;
     c.save();c.globalAlpha=a;c.imageSmoothingEnabled=true;
     c.drawImage(img,R(x),R(y),w,h);c.restore()
   }
   c.save();
   if(stage===1){
     print(im['plates/lift-field.png'],0,-95,960,540,.8);
     // Three interlocking barriers behind the plate. The formation
     // breaks when a traveler catches Shelter.
     for(let n=0;n<3;n++){
       const x=402+n*178,y=76+12*sin(t+n*1.6)+(open?75:0);
       c.save();c.translate(x,y);c.globalAlpha=open?.18:.55;
       c.beginPath();c.moveTo(0,0);c.lineTo(86,33);c.lineTo(76,120);
       c.quadraticCurveTo(63,180,0,216);c.quadraticCurveTo(-63,180,-76,120);
       c.lineTo(-86,33);c.closePath();
       c.fillStyle='#204b7c66';c.fill();c.strokeStyle='#9ce2ff';c.lineWidth=2;c.stroke();
       for(let i=0;i<3;i++){
         c.beginPath();c.moveTo(-34,82+i*15);c.lineTo(0,68+i*15);c.lineTo(34,82+i*15);
         c.strokeStyle='#fbce7a';c.lineWidth=4;c.stroke()
       }
       c.restore()
     }
   }else if(stage===2){
     box(0,0,960,384,'#150b21a3');
     for(let i=0;i<4;i++){
       const x=431+i*153+14*sin(t*.6+i*2),y=111+i%2*42+24*cos(t*.8+i*2.1);
       const image=im[['plates/homes.png','plates/lift-rail.png','plates/lift-city.png','meadow'][i]];
       const live=i<b.mark,hue=live?'#64fff2':glow;
       c.save();c.translate(R(x),R(y));c.rotate(t*.1*(i%2?1:-1)+i);
       for(let j=0;j<24;j++){
         c.rotate(PI/12);box(-4,74,8,9,'#3a192b');box(-4,74,6,7,'#bd7547')
       }
       c.restore();
       c.save();c.beginPath();c.arc(x,y,73,0,TAU);c.closePath();c.clip();
       print(image,x-118,y-75,266,150,.91);c.restore();
       for(const [r,col,w] of [[73,'#321528',10],[74,'#ad653d',5],[70,hue,2]]){
         c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()
       }
       const cable=new Path2D();cable.moveTo(204,270);
       cable.bezierCurveTo(275,406,x,310+i*35,x,y+74);
       for(const [col,w] of [['#1d1024',11],['#874335',7],[hue,2]]){
         c.strokeStyle=col;c.lineWidth=w;c.stroke(cable)
       }
       c.setLineDash([12,32]);c.lineDashOffset=-t*95;c.strokeStyle=live?aqua:cream;
       c.lineWidth=live?5:2;c.stroke(cable);c.setLineDash([]);
       light(x,y+74,live?62:28,hue,live?.95:.57);
     }
   }else{
     print(im['plates/homes.png'],0,-64,960,540,.95);
     const room=im.blueHouse;
     if(room){
       const weight=.42+.17*sin(t*.8);
       print(room,0,-106,960,540,weight);
       for(let j=0;j<9;j++){
         const y=(j*41+R(17*sin(t+j)))%368,x=R(18*sin(t*1.2+j*5));
         c.save();c.beginPath();c.rect(0,y,960,4+j%4);c.clip();
         print(room,x,-106,960,540,.74);c.restore()
       }
     }
     box(0,0,960,384,grad(0,384,['#30124738','#441a493e','#12173499']));
     for(let j=0;j<32;j++){
       const u=(j*.618+t*.12)%1,x=R(940*u),y=R(154+116*sin(PI*u+j*2));
       star(x,y,2+j%4,j%2?cream:aqua)
     }
   }
   if(transition>=0){
     const u=ramp(transition,0,1.38);
     c.globalAlpha=sin(PI*u)*.78;
     for(let i=0;i<32;i++){
       const angle=TAU*i/32+u*(stage===2?1:-1),rad=(76+u*(470+i%5*105));
       c.save();c.translate(223,214);c.rotate(angle);
       box(R(rad),-2,stage===2?68:24,4,glow);star(R(rad),0,7,cream);c.restore()
     }
   }
   c.restore()
 }
 function scenery(s,t,mine,phase,z,inGrove,copper){
   if((copper||s.id==='stoker')&&im.engineRoom)foundry(t);
   else if(!mine&&s.id!=='bridge'){
     const chapter=patrol?.chapter||voyage||({trawl:5,winch:5,watch:6,clerk:6,escort:7,governor:7,postmaster:8})[room];
     const grove=inGrove||s.id==='grove'||s.id==='warden';
     const water=chapter===3||!chapter&&['latch','tidebell'].includes(room);
     const abbey=chapter===4||!chapter&&['echo','chorus'].includes(room);
     const late=chapter>=5||guardian;
     stageFloor(patrol?.arena||guardian?.arena||backgrounds[chamber]||
       (water?'tide':abbey?'tower':grove?'grove':({5:'quay',6:'city',7:'spire',8:'snow'})[chapter]||chamber||'field'));
     box(0,115,960,280,grad(115,280,['#19122c00','#2b14282c','#1e13293f']));
     if(late){
       if(s.id==='archive')archiveStage(s,t,phase?z:-1);
       const harbor=chapter===5,spire=chapter===7;
       const hue=guardian?guardian.tint:harbor?'#5beeff':spire?'#ff8758':'#ffdb86';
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
       if(s.id!=='archive'&&s.boss.phase===3)box(0,0,960,384,grad(0,384,['#ffb93650','#c54d2472','#54154063']));
       if(s.id!=='archive'&&s.boss.phase===2)box(0,0,960,384,grad(0,384,['#ba321f71','#a42b3235','#6b221133']))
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
     stageFloor('mine');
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
     stageFloor('bridge');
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
   const cheer=motion&&s.result==='win'?max(0,sin(clamp((s.ending-i*.049)/.45)*PI)):0;
   const x=(animated?.x??baseX)+R(cheer*[0,-7,9,-6,4,-3,6,-5][hero.hero]),y=(animated?.y??baseY)-R(cheer*[9,14,28,18,7,12,20,16][hero.hero]);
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
   if(!dead&&!s.result&&hero.ward){
     light(x,y-60,81,ice,.14);star(x-37,y-70,7+R(2*sin(t*3)),ice)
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
   if(bellFlash>0)light(anchors.keeper[0],anchors.keeper[1],254,'#49fff2',bellFlash*.48)
 }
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
 let entrance=null;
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
   if(s.trial){
     stageFloor(({starIron:'vault',tidePet:'well',emberPet:'nest'})[s.arena]||'pit');
   }else scenery(s,t,mine,phase&&motion,z,f.grove,f.copper);
   if(s.trial){
     const broken=s.boss.phase>1||s.breach;
     for(const xx of [69,423]){
       for(let j=0;j<7;j++){
         if(!broken||j<2){
           box(xx,302-j*30,32,29,'#251c39');box(xx+3,304-j*30,25,24,'#63506a');
           box(xx+5,305-j*30,4,21,'#bba879')
         }else{
           const u=motion&&phase?ramp(z,0,1):1;
           box(xx+R(sin(j*8)*67*u),R(mix(302-j*30,323-j%3*6,u*u)),24,12,'#534368')
         }
       }
     }
     if(broken)light(220,238,211,'#ff414f',.48)
   }
   if(motion&&a&&a.key!=='summon'){
     fx.atmosphere(s,a,z,contact);
     if(phase)fx.phase(z,true,contact)
   }
   // A boss fills the rear plane. Its flying partner and every melee
   // approach stay on the near plane so neither disappears behind it.
   if(entrance===null)entrance=time;
   const intro=motion&&!a&&!s.result?1-ramp(time-entrance,0,.49):0;
   c.save();c.translate(-R(78*intro),-R(32*intro));c.globalAlpha*=1-intro*.18;
   let pins;
   const machine=s.arena||(s.boss.name==="Last Watch"?"watchLight":boss?s.id:null);
   if(s.enemies.length===2&&(boss||s.id==='grove'||mine)){
     const lead=opponents.draw(s.enemies[0],a,motion,machine);
     const partner=opponents.draw(s.enemies[1],a,motion);
     pins=a?.foe===1?partner:lead
   }else if(s.enemies.length===2){
     const bird=opponents.draw(s.enemies[1],a,motion);
     const lead=opponents.draw(s.enemies[0],a,motion);
     pins=a?.foe===1?bird:lead
   }else pins=opponents.draw(s.boss,a,motion,machine);
   c.restore();
   if(motion&&a?.actor>=0&&a.foe!=null&&(a.link||a.ultimate||a.key==='attack'&&!active.hp)){
     const u=(a.age-a.impact)/.39;
     if(u>=0&&u<1){
       const [x,y]=contact,k=['#ffad55','#51dcff','#ffd657','#9cef65','#ff7039','#c19aff','#72f0d4','#f378f1'];
       c.save();c.globalAlpha=1-u;
       for(let j=0;j<24;j++){
         const angle=j*PI/12+a.hero*.37+u*(a.hero%2?1:-1),r=22+u*(77+j%4*21);
         const col=k[j%2&&a.link?s.team[a.link.with].hero:a.hero];
         const px=R(x+r*cos(angle)),py=R(y+.75*r*sin(angle));
         if(j%3===0)star(px,py,7,col);else rhomb(px,py,4,col)
       }
       c.restore()
     }
   }
   for(const i of [1,0,2])if(s.team[i])heroPose(f,s.team[i],z,t,contact);
   double(s,t,motion);crab(s,t,motion);
   if(motion){
     if(s.result==='win'&&s.ending<2.8)fx.victory(s);
     if(a&&a.key!=='summon'){
       if(a.actor===-1&&s.id!=='bridge')creatures(a,z,t,pins,a.intent.support?anchors[s.enemies[a.intent.ally].id]:null);
       if(a.link&&a.age<a.impact+.14){
         // Both couriers' arcs arrive on the resolver's impact frame.
         const [tx,ty]=anchors[s.enemies[a.foe].id]||anchors.keeper;
         const progress=a.age/a.impact;
         for(const [i,side,col] of [[a.actor,-1,gold],[a.link.with,1,aqua]]){
           const [x,y]=slots[i];
           for(let j=0;j<18;j++){
             const u=progress-j*.011;
             if(u<0||u>1)continue;
             const arc=sin(u*PI),px=R(mix(x,tx,u)),py=R(mix(y-70,ty,u)+(side*62-47)*arc);
             if(!j){light(px,py,27,col,.5);star(px,py,7,cream)}
             else rhomb(px,py,1+R((18-j)*.19),j<5?cream:col)
           }
         }
       }
       fx.foreground(s,a,z,t,contact,pins)
     }
     debris(t)
   }
   if(s.trial&&s.boss.phase===2){
     const [cx,cy]=anchors[s.boss.id];
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<12;j++){
       const theta=j*PI/6+t*.7;
       const xx=R(cx+cos(theta)*107),yy=R(cy+sin(theta)*82);
       rhomb(xx,yy,7,'#cc3c49');star(xx,yy,5,gold)
     }
     c.restore()
   }
   if(a?.ultimate){
     const color=['#ffbf52','#77eaff','#fff391','#9bff7b','#ffa076','#aa86ff','#8eefff','#f595ef'][a.hero];
     const u=motion?clamp(z/a.impact):1;
     if(motion&&u<1){
       c.save();c.globalAlpha=hold(z,0,.14,1,1.31);
       box(0,69,960,238,'#100c2aec');box(0,68,960,3,color);box(0,304,960,3,color);
       const face=im[s.team[a.actor].id+'P'];
       c.beginPath();c.rect(0,70,960,234);c.clip();
       for(let j=0;j<70;j++)box(R((j*389+u*920)%1150)-140,72+j*23%231,25+j%7*15,1,j%5?'#493759':color);
       if(face)c.drawImage(face,0,0,320,320,R(548-90*u),13,422,422);
       centered(a.title,274,175,color,1.7);c.restore()
     }
     if(motion&&z>a.impact-.24){
       const v=ramp(z,a.impact-.24,a.impact+.18);
       for(let j=0;j<38;j++){
         const r=R(abs(1-2*v)*260),theta=j*2.4+v*4;
         rhomb(R(contact[0]+cos(theta)*r),R(contact[1]+sin(theta)*r*.6),5,color)
       }
     }
   }
   if(s.crown&&motion&&a?.link)for(let j=0;j<9;j++)star(480+R(cos(j+z*5)*130),200+R(sin(j+z*5)*84),6,gold);
   if(a?.key==='summon')visit(s,a,motion);
   if(foe!=null&&s.enemies[foe]?.hp&&!a&&!s.result){
     const p=anchors[s.enemies[foe].id];
     const x=R(p[0]+p[7]*.5+21),y=p[1];
     light(x,y,36,'#ff7843',.36);arrow(x,y,t,'#ffad48',true)
   }
   c.restore();
   // Lay out combat text on unscaled whole pixels so impact zoom cannot
   // change the shape or spacing of the digits, even on a bright flash.
   for(const n of floats){
     const y=max(boss&&n.x<300?39:110,n.y-(motion?R(23*ramp(n.t,0,.39)+sin(n.t*9)*3):8));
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

// Stage widths are measured across the full native cel, including alpha.
// Key by encounter so roaming versions of these creatures keep their scale.
// Reach is the distance from the creature's pivot to the hero on a charge.
window.BellScene.bosses={
 stoker:{width:360,anchors:{stoker:[212,242,333,237,211,127,367,297]}},
 bridge:{width:383,anchors:{keeper:[248,216,337,212,252,131,377,360]}},
 mine:{width:491,reach:222,anchors:{
   slag:[249,230,391,232,274,141,373,403],
   whistle:[96,127,136,128,88,84,316,153]}},
 warden:{width:495,anchors:{warden:[216,211,381,212,261,124,371,429]}},
 tidebell:{width:505,anchors:{
   ray:[238,216,390,210,271,126,357,419],
   lacewing:[90,120,131,105,89,74,319,148]}},
 chorus:{width:461,anchors:{
   choir:[247,219,400,225,279,136,371,397],
   lacewing:[91,125,131,109,89,73,315,148]}},
 winch:{width:523,reach:235,anchors:{breaker:[222,222,377,227,237,130,370,429]}},
 clerk:{width:469,reach:198,anchors:{inspector:[220,206,305,202,253,124,374,307]}},
 postmaster:{width:438,reach:199,anchors:{postmaster:[218,226,368,220,249,121,374,386]}},
 leviathan:{width:431,reach:201,anchors:{leviathan:[211,228,350,217,228,131,372,347]}},
 briar:{width:443,reach:208,anchors:{briar:[216,225,352,213,237,114,374,340]}},
 diver:{width:445,reach:195,anchors:{diver:[212,215,363,214,242,117,374,351]}},
 conductor:{width:458,reach:214,anchors:{conductor:[220,226,369,213,242,121,373,385]}},
 bailiff:{width:421,anchors:{bailiff:[204,219,345,216,229,133,373,346]}},
 sentinel:{width:426,reach:192,anchors:{sentinel:[215,212,348,225,238,117,373,376]}},
 archive:{width:426,anchors:{archive:[216,215,355,210,244,135,373,379]}},
 vow0:{width:513,reach:221,anchors:{vow0:[225,225,375,230,249,125,372,419]}},
 vow1:{width:436,reach:201,anchors:{vow1:[211,228,350,217,228,131,372,347]}},
 vow2:{width:438,reach:199,anchors:{vow2:[218,226,368,220,249,121,374,386]}},
 vow3:{width:443,reach:208,anchors:{vow3:[216,225,352,213,237,114,374,340]}},
 vow4:{width:445,reach:195,anchors:{vow4:[212,215,363,214,242,117,374,351]}},
 vow5:{width:492,reach:219,anchors:{vow5:[216,211,381,212,261,124,371,429]}},
 vow6:{width:456,reach:192,anchors:{vow6:[226,235,357,240,233,123,374,366]}},
 vow7:{width:421,anchors:{vow7:[204,219,345,216,229,133,373,346]}},
 governor:{width:507,anchors:{regent:[216,205,388,207,252,117,373,436]}}
};
