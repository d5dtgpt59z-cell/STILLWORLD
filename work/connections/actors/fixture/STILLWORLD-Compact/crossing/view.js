// The camera stays on the same native floor as the collision polygons.
// Title cards follow Sable's route. The last cut replaces it with Pip's survey.
window.CrossingView=function(api,p,b,n,rooms){
 const {im,c}=api,{words,box,gem,diamond}=TideUI,{sin,cos,PI}=Math;
 const gold='#ffcf7f',mint='#91f5d8',ivory='#fff2cd';
 const text=(s,x,y,col=ivory,k=1)=>words(c,x,y,s,col,k,.5);
 const [title,number,introKey,path,labels,art,ids]=({
  5:['Lost Property','FIVE','qMap',[[1420,173],[1372,219],[1390,311],[1440,375],[1497,521]],['Skyglass','Pearl Quay'],'quayArena',['trawl','winch']],
  6:['The Night Clerk','SIX','cMap',[[1497,521],[1366,457],[1324,396],[1280,327],[1138,295]],['Pearl Quay','Orison'],'cityArena',['watch','clerk']],
  7:['One Good Evening','SEVEN','tMap',[[1138,295],[992,361],[813,429],[685,481],[605,652],[469,890],[601,944],[801,951]],['Orison','The Spindle'],'millLane',['escort','governor']]
 })[n];
 const page=()=>JourneyCast.beat(api.lineKey);
 function shade(y,h,down=false){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(down?1:0,'#070822fe');g.addColorStop(down?0:1,'#06062400');box(c,0,y,960,h,g)
 }
 function heading(prefix,x,y){
   text(prefix+'CHAPTER '+number,x,y,gold,4);
   c.save();c.translate(x,y+42);c.scale(2,2);text(title,0,0,ivory,2);c.restore()
 }
 let start=0;
 function split(t){
   c.save();c.imageSmoothingEnabled=true;
   box(c,0,0,960,540,'#070622');
   if(!start)start=t;
   const lost=page()==='tLost',dist=lost?1:api.reduced?.6:Math.min(1,.12+(t-start)*.37);
   c.drawImage(im.afterMap,0,-57,960,600);
   if(!lost){
     const x0=467,y0=200;
     for(let j=0;j<16;j++){
       const a=j*PI/8,r=dist*(104+45*cos(4*a))+9;
       c.save();c.translate(cos(a)*r,sin(a)*r);
       c.beginPath();c.moveTo(x0,y0);
       for(let i=0;i<=1;i++){
         const d=a+(i-.5)*PI/8;
         for(const k of (i?[740,303,214,153,110,38]:[38,110,153,214,303,740])){
           const w=d+.052*sin(k*5+d*8);
           c.lineTo(x0+cos(w)*k,y0+sin(w)*k)
         }
       }
       c.closePath();c.clip();c.drawImage(im.map,0,-57,960,600);
       c.restore()
     }
   }
   shade(0,152);shade(262,189,true);
   text(lost?'REDPOST':'PILGRIM SOUND',480,45,gold,4);
   if(lost)gem(c,342,286,mint);
   c.restore();return true
 }
 function intro(t){
   if(['tCrack','tLost'].includes(page()))return split(t);
   if(page()!==introKey)return false;
   c.save();c.imageSmoothingEnabled=true;
   const z=n===7?.425:.69,x=n===7?271:-380,y=n===7?-49:-85;
   c.drawImage(im.map,0,0,960,601);
   box(c,0,0,960,540,'#08091e');c.drawImage(im.map,x,y,1586*z,992*z);
   const g=c.createLinearGradient(0,0,960,0);
   g.addColorStop(0,'#08091efe');g.addColorStop(.284,'#08091eff');g.addColorStop(.545,'#08091e55');g.addColorStop(.70,'#08091e66');g.addColorStop(n===7?.981:.743,'#08091eff');
   box(c,0,0,960,540,g);shade(0,133);shade(313,116,true);
   c.lineCap='round';c.lineJoin='round';c.beginPath();
   for(const [a,b] of path)c.lineTo(x+a*z,y+b*z);
   c.lineWidth=7;c.strokeStyle='#100b1c';c.stroke();
   c.setLineDash([2,8]);c.lineWidth=3;c.lineDashOffset=-t*12;c.strokeStyle=gold;c.stroke();c.setLineDash([]);
   for(let j=0;j<2;j++){
     const [u,v]=j?path.at(-1):path[0],a=x+u*z,h=y+v*z;
     gem(c,a,h,mint);
     const lx=n!==7&&a>630?a-91:a,ly=h>256?h-30:h+16;
     text(labels[j],lx+2,ly+2,'#06071d',2);text(labels[j],lx,ly,mint,2)
   }
   heading('',227,127);c.restore();return true
 }
 function face(x,y,r,hour,minute){
   c.save();c.translate(x,y);c.scale(r/40,r/40);
   c.fillStyle='#ffe198';c.beginPath();c.arc(0,0,40,0,2*PI);c.fill();
   for(let j=0;j<12;j++){
     box(c,-2,-39,4,j%3?6:10,'#603521');c.rotate(PI/6)
   }
   for(const [angle,w,h] of [[(hour+minute/60)*PI/6,6,24],[minute*PI/30,4,33]]){
     c.save();c.rotate(angle);box(c,-w/2,-h,w,h+6,'#331e2b');c.restore()
   }
   diamond(c,0,0,5,'#b44a21');c.restore()
 }
 function light(room,t,shine,lamp){
   if(room==='lane')face(273,92,40,b.ate?6:5,b.ate?0:53);
   if(room==='walk'){face(324,137,32,b.rang?12:10,0);face(1341,137,32,b.rang?12:1,0)}
   if(room==='quay'||room==='pier'){
     for(let i=0;i<60;i++){
       const x=room==='quay'?843+i*107%365:i%2?1582+i*13%63:26+i*17%79;
       if(sin(i+t*2)>.3)box(c,x+sin(t+i)*4,428+i*17%205,3+i%9,3,'#bfffee9c')
     }
   }
   if(room==='pier')shine(852,139,104,gold);
   if(room==='dock')shine(827,226,115,mint);
   if(room==='wreck'){
     for(let i=0;i<59;i++){
       const x=122+i*239%1409+6*cos(i+t),y=212-(i*31+t*21)%214;
       c.strokeStyle='#c5fbff70';c.lineWidth=1.6;c.beginPath();c.arc(x,y,1+i%4,0,2*PI);c.stroke()
     }
     if(b.spliced)shine(835,313,153,mint)
   }
   if(room==='city'||room==='walk'||room==='lane'){
     for(let j=0;j<47;j++){
       const x=(j*193+t*22)%1671,y=(j*193+t*10+7*sin(j+t))%932;
       box(c,x,y,3+j%4,2+j%3,room==='lane'?'#ffae52bc':'#ffeab1ad')
     }
   }
   if(room==='hall')shine(835,397,138,b.stamped?mint:gold);
   if(room==='bridge'||room==='engine'){
     for(let j=0;j<122;j++){
       const x=(j*371+19*cos(t+j))%1650,y=823-(j*53+t*(23+j%28))%888;
       box(c,x,y,3,4+j%3,'#ffc769ba')
     }
     if(room==='engine')shine(838,171,202+13*sin(t*4),'#ff6b31')
   }
   if(room==='lane')for(const [x,y] of [[205,287],[764,123],[1007,136],[1439,163]])shine(x,y,92,gold);
   if(room==='home')shine(338,320,171+7*sin(t*8),'#ff9747');
   if(room==='red')shine(1179,409,93,'#8ad3fe')
 }
 function camera(room,hero){
   // The homecoming has its own blocking regardless of the battle lineup.
   // The feet, faces and both sides of the workbench must clear the text.
   if(room==='quay'&&['qNoll','qRule'].includes(page()))return JourneyCast.frame(1083,900,1.3);
   if(room==='city'&&['cFound','cMark','cAsk'].includes(page()))return JourneyCast.frame(824,484,1);
   if(room==='home'&&page()&&page()!=='townLamp'){
     const x=page()==='tSoup'?1231:page()==='tKettle'?423:834;
     const z=.83;
     return {z,x:Math.min(1672*z-960,Math.max(0,x*z-480)),y:141}
   }
   if(room==='lane'&&page()==='tTower')return {x:0,y:0,z:.83};
 }
 function people(room,cast,t,near){
   const npc=(x,y,resident,sheet,scale=1)=>cast.push({x,y,resident,sheet,scale});
   const member=(hero,x,y,dir='S')=>cast.push(JourneyCast.actor(hero,x,y,dir,t));
   if(room==='quay'){
     if(!b.joined){
       if(['qNoll','qRule'].includes(page())){
         JourneyCast.set(cast,t,[6,1196,739,'W'],[0,1047,735,'E'],[2,1076,788,'N'],[1,970,774,'E'],[4,1158,788,'N'],[3,895,736,'E'])
       }else member(6,1196,739,'W')
     }
     npc(290,553,2);npc(999,269,4);npc(859,243,0);
   }
   if(room==='city'){
     if(!b.joined){
       if(['cFound','cMark','cAsk'].includes(page())){
         JourneyCast.set(cast,t,[7,833,353],[6,745,454,'N'],[2,887,464,'N'],[0,970,490,'W'],[5,681,500,'E'],[1,819,555,'N'],[3,1010,591,'W'],[4,632,608,'E'])
       }else member(7,833,353)
     }
     npc(1239,624,2);npc(616,463,3);npc(1389,370,4);npc(400,464,1);
   }
   if(room==='home'){
     const atTable=page()==='tSoup'||b.ate;
     if(page()&&page()!=='townLamp'){
       cast.length=0;
       if(page()==='tSoup'){
         member(0,1197,483,'E');npc(1435,453,2,'merchants')
       }else if(page()==='tAlarm'){
         member(1,713,564,'E');member(0,837,552,'W');member(2,957,610,'N');npc(999,445,2,'merchants')
       }else if(page()==='tKettle'){
         member(0,428,524,'W');member(5,244,525,'E');npc(606,461,2,'merchants')
       }else{
         member(0,781,548,'N');member(2,1041,564,'N');npc(872,418,2,'merchants')
       }
     }else{
       cast.splice(2);cast[0].hero=0;cast[1].hero=2;
       npc(atTable?1435:872,atTable?453:418,2,'merchants')
     }
   }
   if(room==='lane'){
     if(page()==='tTower'){
       cast.length=0;member(0,330,385,'W');member(1,518,398,'W');member(2,423,430,'N');
       member(4,185,426,'N');member(5,587,454,'W');npc(283,322,2,'merchants');return
     }
     if(page()==='tFenn'){
       cast[0].hero=0;cast[1].hero=1;cast[2].hero=2
     }
     npc(1344,422,3,'merchants');npc(1134,401,0);npc(542,360,1);npc(635,657,3);
     npc(1366,706,4);npc(1207,648,0,'landing');npc(1161,682,1,'landing');
     if(b.ate)npc(401,348,2,'merchants');
     const group=cast.filter(v=>v.hero!==undefined).map(v=>v.hero);
     const others=[0,1,2,3,4,5,6,7].filter(v=>!group.includes(v));
     for(const [j,[x,y]] of [[372,469],[495,466],[528,527],[280,692],[356,716]].entries())member(others[j],x,y,j===2?'W':'S')
   }
   if(room==='red'){
     cast.splice(1);cast[0].hero=2
   }
 }
 function overlay(room,t){
    if(room==='pier'&&!api.reduced){
      for(let j=0;j<81;j++){
        const x=(j*359+960-(t*174)%960)%960,y=(j*177+560*t)%540;
        box(c,x,y,1,6,'#c2eeff66')
      }
    }
 }
 function finish(t){
   c.save();c.imageSmoothingEnabled=true;
   const pic=n===7?im.redAfter:im[art];
   c.drawImage(pic,(960-540*pic.width/pic.height)/2,0,540*pic.width/pic.height,540);
   shade(0,308);shade(273,267,true);heading('END OF ',480,49);
   text(n===5?(b.owner?'A hundred things to give back':'A warning for Orison'):n===6?(b.name?'Signed by Hush':'Signed by eight hands'):'Seven letters left to deliver',480,156,mint,2);
   const cleared=ids.concat(['voyageWild'+(2*n-6),'voyageWild'+(2*n-5)]).filter(k=>p.clears[k]).length;
   text(TrailGrowth.summary(p,cleared),480,443);
   text(n===7?'E   Chapter Eight      R   Revisit      X   Title':'E   Chapter '+(n===5?'Six':'Seven')+'      R   Revisit      X   Title',480,488,gold);c.restore()
 }
 return {rooms,intro,light,people,camera,overlay,finish}
};
