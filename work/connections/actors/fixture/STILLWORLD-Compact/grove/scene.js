// Camera, field actors and lights use the room's coordinates. Navigation
// and trigger logic stay in chapter.js, independent of the chosen zoom.
window.GroveScene=function(api,growth,book,extension){
 const rooms=extension?.rooms||GrovePlaces;
 const {c,im}=api,{words,box,diamond,gem,panel,bead,banner}=TideUI;
 const {max,min,sin,cos,floor,round:R,PI,hypot}=Math;
 const gold='#ffd184',cream='#fff2d9',mint='#8bf3db',ink='#120d23';
 const txt=(s,x,y,col=cream,gap=1)=>words(c,x,y,s,col,gap,.5);
 const clamp=(x,a,b)=>min(b,max(a,x)),row={S:0,W:1,N:2,E:3};
 const heroes=['venn','sable','pip','morrow','orrik','vesper','noll','hush'];
 function shade(y,h,up){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(up?1:0,'#06061cd9');g.addColorStop(up?0:1,'#0b082000');box(c,0,y,960,h,g)
 }
 function shine(x,y,r,col='#ffa644'){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,col+'8c');g.addColorStop(.36,col+'37');g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function intro(t){
   c.save();c.imageSmoothingEnabled=true;
   const w=982;c.drawImage(im.map,0,-69,w,w*.625);
   box(c,0,0,960,540,'#100d29a0');
   const path=[[211,74],[188,133],[154,175],[106,185],[71,220],[37,275],[44,318],[87,338],[136,335]];
   c.lineJoin=c.lineCap='round';c.beginPath();path.forEach(([x,y])=>c.lineTo(x,y));
   c.lineWidth=5;c.strokeStyle='#100c28bb';c.stroke();c.lineWidth=3;c.setLineDash([3,9]);c.lineDashOffset=-t*16;c.strokeStyle=gold;c.stroke();c.setLineDash([]);
   for(const [x,y] of [path[0],path.at(-1)]){shine(x,y,46);gem(c,x,y,mint)}
   txt('Cinderwick',214,40,gold,2);txt('Underbough',231,329,mint,2);
   shade(0,220,false);txt('CHAPTER TWO',572,95,gold,4);
   c.translate(572,139);c.scale(2,2);txt('The Lantern Grove',0,0,cream,2);
   c.restore()
 }
 function lamp(x,y,t,k=1){
   c.save();c.translate(R(x),R(y));c.scale(k,k);
   const h=R(3+sin(t*5));
   shine(0,-5,23);box(c,-6,4,15,1,'#24142c');box(c,-9,-1,18,3,'#c85b39');
   box(c,-6,1,12,3,'#f7ac45');box(c,-9,-2,18,2,'#ffe498');diamond(c,0,-h,4,'#ffb639');
   box(c,-1,-6,3,6,'#fffada');box(c,0,-7-h,1,4,'#ffffc4');
   box(c,-3,7,7,2,'#ef8735a6');box(c,-1,12,3,2,'#ffce8775');box(c,-3,18,6,1,'#f571488a');c.restore()
 }
 function living(id,t){
   if(id==='square'){
     // The three moving lamps go against the current, toward the falls.
     for(let i=0;i<3;i++){
       const a=(i/3+t*.051)%1;
       const x=1530-332*a+20*sin(a*6.28),y=883-329*a;
       lamp(x,y,t+i,1.21)
     }
     for(let i=0;i<37;i++){
       const p=(t*.32+i*.618)%1,x=1171+36*sin(i*42)+40*p,y=307+91*p;
       box(c,x,y,3,5,'#a0f6ff88')
     }
   }
   if(id==='grove'){
     for(let i=0;i<9;i++){
       const a=t*.13+i*2*PI/9;
       lamp(417+113*cos(a),461+109*sin(a),t+i,.85+.18*sin(a))
     }
   }
   if(id==='hall'){
     const pts=[[356,'#ff9737','tree'],[835,'#5bffff','star'],[1314,'#ff76d6','flower']];
     for(const [x,col,key] of pts)if(book[key]){
       shine(x,154,135+9*sin(t*2),col);
       for(let j=0;j<18;j++){
         const p=(t*.23+j/18)%1;
         diamond(c,R(x+(833-x)*p),R(320+p*380),2,col)
       }
     }
   }
   if(id==='vault'){
     for(const [x,y,k] of [[261,403,'westLight'],[1410,403,'eastLight']])if(book[k]){
       shine(x,y,99);lamp(x,y,t,2)
     }
     for(const x of [421,1246])for(let i=0;i<26;i++){
       const a=(t*.67+i*.238)%1;
       box(c,x+32*cos(i*29)+sin(t*6+i)*3,159+a*192,3,13,'#a4dcff59')
     }
     if(book.listening)shine(831,179,211,'#8bffeb')
   }
   if(id!=='counter'){
     for(let i=0;i<69;i++){
       const x=(i*411+sin(t*.56+i)*16+78)%1660,y=(2024+i*61-t*(7+i%5))%952;
       if(sin(i+t)>-.25)box(c,x,y,3,3,i%4?'#fff4a18a':'#87ffd9c0')
     }
   }
 }
 function shadow(w){
   c.fillStyle='#0b082675';c.beginPath();c.ellipse(0,0,w,5,0,0,PI*2);c.fill()
 }
 function person(p,t,still){
   const who=heroes[p.hero],a=row[p.dir]||0;
   if(p.hero===0||p.hero===1&&(still||!p.walking)){
     TideActors.draw(c,im,{...p,who,x:0,y:0,time:t,run:!still&&p.run,speed:still?0:p.speed,reduced:api.reduced});return
   }
   shadow(who==='pip'?13:20);
   const walk=p.walking&&!still,phase=p.stride*2;
   const frame=walk?[0,1,0,2][floor(phase)%4]:0;
   const bob=api.reduced?0:R(walk?-Math.abs(sin(phase*PI/2))*3:sin(t*2+2*p.hero));
   c.drawImage(im[who==='sable'?'sableTrail':who+'Field'],frame*96,a*96,96,96,-48,-90+bob,96,96)
 }
 function villager(n,t){
   const shop=n.name==='tansy',i=shop?3:0;
   if(!shop)shadow(20);
   TownCast.draw(c,im,'residents',i,-35,-102,70,106,n.x,n.y);
   if(shop)c.drawImage(im.tansyShop,n.x-45,220,90,54,-45,220-n.y,90,54)
 }
 // Size by encounter. The smaller wild rays and the escort keep their
 // normal field art even though their battle drawings share a species.
 // Width is the size of the full 320px cel, height is its visible extent
 // above the floor, both measured in the painting's native coordinates.
 const giants={
   warden:{width:426,height:337},tidebell:{width:552,height:444},
   chorus:{width:480,height:416},winch:{width:544,height:373},
   clerk:{width:486,height:369},governor:{width:516,height:408},
   postmaster:{width:470,height:390},
   leviathan:{width:504,height:424},briar:{width:488,height:404},
   diver:{width:484,height:404},conductor:{width:519,height:427},
   bailiff:{width:489,height:410},sentinel:{width:504,height:424},
   archive:{width:535,height:445}
 };
 const poses={};
 function beast(n,t,hot){
   if(n.giant){
     const {width}=n.giant;
     c.save();c.scale(1,width/116);shadow(width*.41);c.restore();
     const drawBoss=poses[n.kind]||(poses[n.kind]=FieldBoss(im,n.kind));

     drawBoss(c,t,hot,width);
     return
   }
   const fly=['ray','lacewing','whistle'].includes(n.kind),large=n.kind==='inspector';
   shadow(large?64:32);
   const w=large?192:n.kind==='coffin'?131:111;
   const k=hot?2:floor(t*1.95)%2;
   c.drawImage(im[n.kind+'Field'],128*k,0,128,128,-R(w/2),-R((fly?.5:.9375)*w)-(fly?R(55+6*sin(t*3)):0),w,w)
 }
 function render(input){
   const {room,hero,party,near,targets,monsters,objective,hidden,time,age}=input;
   TownCast.follow(hero);
   const {art,name}=rooms[room],native=window.StillTiles?.frame(im,art)??im[art],combatRoom=input.combatRoom||rooms[room].mobs?.length||rooms[room].boss||monsters.length,
     pic=rooms[room].survey||(combatRoom?LocalSurvey.build(api,room,rooms[room],native.width,native.height):native),t=api.reduced?0:time;
   if(extension?.intro(t))return;
   if(api.lineKey==='gMap'){intro(t);return}
   const plan=rooms[room],indoor=!!plan.desk;
   const cam=indoor?IndoorView.camera(plan,im,hero,api.zoom,hidden):extension?.camera?.(room,hero);
   let z=cam?.z||(plan.zoom||[.75,1,1.25])[api.zoom];
   let cx=hero.x,cy=hero.y;
   if(api.lineKey==='gArrival'){cx=1240;cy=680}
   if(api.lineKey==='gFuneral'||api.lineKey==='gRecruit'){cx=957;cy=509}
   // Fit the crown and the last companion on approach. Ease back to
   // normal framing when the party takes either side route.
   const guardian=monsters.find(n=>giants[n.slot]);
   let feet=hidden?255:306;
   if(guardian&&!cam){
     const follow=clamp((565-Math.abs(hero.x-guardian.x))/300,0,1);
     const weight=follow*follow*(3-2*follow);
     const bottom=max(guardian.y,...party.map(p=>p.y)),top=guardian.y-giants[guardian.slot].height;
     // Leave space for the arrival hint. Moving into the encounter
     // trades that space for a closer view without a camera cut.
     const entry=clamp((hero.y-guardian.y-105)/52,0,1);
     const baseline=[460,482,504][api.zoom]+entry*10,margin=[118,90,84][api.zoom];
     const fit=(baseline-margin-entry*(120-margin))/(bottom-top);
     z+=weight*(max(961/pic.width,541/pic.height,min(z,fit))-z);
     feet+=weight*(baseline-(bottom-hero.y)*z-feet)
   }
   const ox=cam?.x??R(clamp(cx*z-480,0,pic.width*z-960)),oy=cam?.y??R(clamp(cy*z-feet,0,pic.height*z-540));
   const project=(x,y)=>[R(x*z-ox),R(y*z-oy)];
   BrokenBell.focus(c,...project(hero.x,hero.y));
   c.save();c.translate(-ox,-oy);c.scale(z,z);
   window.StillTiles?.reveal(pic,ox,oy,z);
   c.imageSmoothingEnabled=pic===native&&z<1;c.drawImage(pic,0,0);c.imageSmoothingEnabled=false;
   Wayside.field(c,pic,hero,t);
   if(indoor)IndoorView.draw(c,im,plan,t);else if(!extension)living(room,t);
   extension?.light(room,t,shine,lamp);
   // Live equipment sits at the same positions as the room's switches.
   if(room==='bellwalk'||room==='measure'){
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
     const brass='#eeb666',iron='#281932',edge='#ffdf99';
     function post(x,y,on){
       rect(x-14,y-8,28,10,iron);rect(x-7,y-57,14,54,iron);rect(x-4,y-52,4,49,'#ae6042');
       for(let j=0;j<3;j++)rect(x-10,y-15-j*5,20,3,brass);
       rect(x-12,y-66,24,26,iron);rect(x-8,y-62,16,18,on?'#fff4b4':'#976047');
       rect(x-13,y-70,26,5,brass);rect(x-7,y-74,14,4,edge);
       if(on)shine(x,y-55,75+4*Math.sin(4*t+x),'#ffbf55')
     }
     if(room==='bellwalk'){
       for(const [x,y] of [[605,799],[1066,799],[311,749],[1355,774],[171,425],[1445,451]])post(x,y,true);
       for(let i=0;i<2;i++){
         const x=i?1434:237,y=i?465:420,done=i?book.ferry:book.stairs;
         for(let j=0;j<8;j++){
           rect(x-64,y-78+j*10,124,10,iron);rect(x-62,y-78+j*10,120,6,'#996151');rect(x-62,y-78+j*10,120,2,edge)
         }
         post(x-62,y,done);post(x+62,y,done)
       }
       for(let i=0;i<2;i++){
         const x=i?1095:572,y=735;
         c.save();c.translate(x,y);c.rotate((i?-1:1)*(book.bell?0:t*.8));
         for(let j=0;j<8;j++){c.rotate(Math.PI/4);rect(-4,-27,8,18,iron);rect(-2,-26,4,14,brass)}
         for(const [r,k] of [[19,iron],[16,'#ac5f37'],[10,brass],[6,iron]]){c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
         c.restore()
       }
       for(let i=0;i<45;i++){
         const x=(i*139+22*t)%1610,y=838+i*19%109;
         if(x<551||x>1100)rect(x,y,9+i%17,2,'#91d8f490')
       }
     }else{
       for(const [x,k] of [[228,'west'],[1420,'east']]){
         rect(x-55,442,110,55,iron);rect(x-52,437,104,42,'#935333');rect(x-52,439,104,3,brass);
         for(const d of [-1,1]){rect(x+d*14-12,444,24,26,edge);for(let j=0;j<4;j++)rect(x+d*14-9,449+j*5,17,2,'#a96247')}
         post(x-46,471,book[k])
       }
       for(let j=-3;j<=3;j++)shine(pic.width/2+j*52*(plan.unit||3),189+12*Math.abs(j),75+8*Math.sin(3*t+j),'#ffb449')
     }
   }

   api.passage?.paint?.(hero,t,plan.scale);
   const cast=party.slice();
   if(api.lineKey==='gFuneral'||api.lineKey==='gRecruit'){
     for(let j=0;j<cast.length;j++)Object.assign(cast[j],{x:[852,787,737][j],y:[555,547,595][j],dir:'E'})
   }
   if(room==='square'){
     if(!book.recruited||book.news)cast.push({x:928,y:510,hero:3,dir:'S',stride:0,copy:book.news});
     cast.push({x:219,y:520,name:'olin'})
   }
   if(indoor){
     // On the approach the travelers take places beside the leader. The
     // counter stays in view and nobody's silhouette hides a companion.
     const [,x,y]=plan.stops[0],d=hypot(hero.x-x,hero.y-y);
     const u=clamp((310-d)/158,0,1),spread=u*u*(3-2*u);
     if(spread>0){
       for(let j=0;j<cast.length;j++){
         const p=cast[j],bx=hero.x+[0,-126,126,0][j],by=hero.y+(j===3?129:j?37:0);
         p.x+=(bx-p.x)*spread;p.y+=(by-p.y)*spread;
         if(spread>.75&&(!p.walking||hidden))p.dir='N'
       }
     }
   }
   extension?.people(room,cast,t,near);
   for(const n of monsters){
     const giant=giants[n.slot];
     if(giant){
       cast.push({...n,kind:n.enemies?.[0]||n.kind,giant});
       if(n.enemies?.[1])cast.push({...n,kind:n.enemies[1],x:n.x-giant.width*.5,y:n.y-85});
       continue
     }
     if(n.enemies){n.enemies.forEach((kind,j)=>cast.push({...n,kind,x:n.x+(n.enemies.length===1?0:j?63:-56),y:n.y+(j?12:0)}));continue}
     if(n.kind==='grove')cast.push({...n,x:n.x-48,kind:'parasol'},{...n,x:n.x+65,y:n.y+9,kind:'coffin'});
     else cast.push(n)
   }
   // Leave the route around the guardian visible, including companions
   // crossing behind its shoulders on the way to the puzzle.
   for(const p of cast.sort((a,b)=>Number(!!b.giant)-Number(!!a.giant)||a.y-b.y)){
     c.save();c.translate(R(p.x),R(p.y));
     const k=p.giant?1:plan.scale||(room==='square'?1.13:1);
     c.scale(k,k);
     if(p.scale)c.scale(p.scale,p.scale);
     if(p.copy)c.scale(.64,.64);
     if(p.giant){
       // Keep the armor solid at the point of contact. Only reveal the
       // path underneath once the leader has passed behind the feet.
       const d=max(Math.abs(p.x-hero.x)-p.giant.width*.36,hero.y-p.y+74);
       c.globalAlpha=.64+.36*clamp(d/62,0,1)
     }else if(p.kind&&hypot(p.x-hero.x,p.y-hero.y)<58)c.globalAlpha=.68;
     if(p.animal){shadow(14);extension.drawPet(p,t)}
     else if(p.resident!=null){shadow(18);TownCast.draw(c,im,p.sheet||'residents',p.resident,-32,-90,64,96,p.x,p.y)}
     else if(p.name)villager(p,t);
     else if(p.kind)beast(p,t,near?.slot===p.slot);
     else {Wayside.idle(c,p,t);person(p,t,hidden)}
     c.restore()
   }
   Wayside.field(c,pic,hero,t,true);c.restore();
   extension?.overlay(room,t);
   if(hidden)return;
   const target=targets.find(q=>q.id===objective);
   for(const q of targets){
     if(q.id===near?.id||q===target||q.used||indoor&&plan.stops[0][0]===q.id)continue;
     // A glint on a mechanism behind the guardian must not sit on its face.
     if(guardian&&Math.abs(q.ax-guardian.x)<giants[guardian.slot].width*.36&&q.ay<guardian.y&&q.ay>guardian.y-giants[guardian.slot].height)continue;
     const [x,y]=project(q.ax,q.ay);
     if(x>12&&x<948&&y>13&&y<518){diamond(c,x,y,5,ink);diamond(c,x,y,3,gold)}
   }
   if(target&&target.id!==near?.id&&!(indoor&&plan.stops[0][0]===target.id)){
     let [x,y]=project(target.ax,target.ay);
     const dx=x-480,dy=y-270;
     const span=min(1,450/max(1,Math.abs(dx)),202/max(1,Math.abs(dy)));
     x=R(480+span*dx);y=R(clamp(270+span*dy+3*sin(t*3),143,478));
     diamond(c,x,y,10,ink);diamond(c,x,y,8,mint);diamond(c,x,y,5,'#1a474e');diamond(c,x,y,2,cream);
     if(span<1&&hero.idle>4){
       c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
       c.fillStyle=mint;c.beginPath();c.moveTo(12,-6);c.lineTo(20,0);c.lineTo(12,6);c.fill();c.restore()
     }
   }
   if(near?.slot){
     const label=near.alert||near.label+'     ·     B   Study     ·     E   Fight     ·     '+(near.kind==='warden'?'Required':'Dodge');
     const w=RidgeType.width(label)+62;
     panel(c,480-w/2,26,w,43,false);txt(label,480,40);
     const giant=giants[near.slot];
     const [x,y]=project(near.x+(giant?giant.width*.38:0),near.y-(giant?giant.height*.76:133));
     if(giant)FieldBoss.badge(c,x,max(92,y));
     else gem(c,x,max(92,y),'#ff6036')
   }else{
     if(age<3.9){
       shade(0,96,false);words(c,29,23,name,gold,2);
       words(c,929,23,extension?.controls?.()||(room==='red'?'Y   Atlas     ·     H   Pause':'K   Party     ·     H   Pause'),cream,1,1)
     }
     if(near){
       const [x,y]=project(near.x,near.y);
       if(indoor&&plan.stops[0][0]===near.id){banner(c,near.label,480,467);return}
       // An exit immediately behind the party gets its own clear corner.
       if(guardian&&near.y>guardian.y+180)banner(c,near.label,780,467);
       else if(near.low)banner(c,near.label,480,467);
       else banner(c,near.label,x,max(76,min(y,hero.y*z-oy)-131*(plan.scale||1.12)*z))
     }
   }
 }
 function finish(t){
   c.save();c.imageSmoothingEnabled=true;c.drawImage(im.groveArena,-127,0,1215,540);
   for(let i=0;i<43;i++){
     const a=i*2.39996+t*.033,r=50+Math.sqrt(i)*64;
     lamp(480+r*cos(a),384+.229*r*sin(a),t+i,.55+(i%4)*.13)
   }
   shade(0,218,false);shade(421,119,true);
   txt('END OF CHAPTER TWO',480,48,gold,4);
   c.save();c.translate(480,89);c.scale(2,2);txt('The Lantern Grove',0,0,cream,2);c.restore();
   txt(book.north?'Two knocks for home':'One more minute for Bryn',480,152,mint,2);
   const wins=Object.keys(growth.clears).filter(s=>s.startsWith('grove')||s==='warden').length;
   txt(TrailGrowth.summary(growth,wins),480,460,cream);
   txt('E   Chapter Three      R   Revisit Underbough      X   Title',480,498,gold);c.restore()
 }
 return {render,finish,person}
};
