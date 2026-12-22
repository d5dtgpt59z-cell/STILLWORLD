// Staging is independent of the active battle formation and never changes
// the walker, followers, quest keys or save data. Extra lines stay in their
// host shot, including the chapter XVI post-quest answers.
window.JourneyCast=(()=>{
 let inserts;
 function beat(key){
   if(!key)return key;
   if(!inserts){
     inserts=new Map();
     for(const host of Object.keys(ChapterLines)){
       for(const page of window.HomeExpand?.(host)||[])
         if(host!==page)inserts.set(page,host)
     }
     for(const story of window.PersonalStories||[]){
       for(const reply of [0,1])inserts.set(story.id+'echo'+reply,story.where)
     }
   }
   return inserts.get(key)||key
 }
 // Standing poses continue breathing and glancing during a long read.
 function actor(hero,x,y,dir,t){
   return {hero,x,y,dir,stride:0,walking:false,run:false,speed:0,idle:1+t+.32*hero}
 }
 function set(cast,t,...positions){
   cast.length=0;
   for(const [hero,x,y,dir='S'] of positions)cast.push(actor(hero,x,y,dir,t))
 }
 // Dialogue uses a 960 x 540 viewport over a 1672 x 941 native floor.
 // Keep the cast above the portraits and the bottom two lines of type.
 function frame(x,y,z=.9){
   return {x:Math.round(Math.max(0,Math.min(1672*z-960,x*z-480))),
           y:Math.round(Math.max(0,Math.min(941*z-540,y*z-240))),z}
 }
 return {beat,actor,set,frame}
})();
window.VoyageView=function(api,p,b,n,rooms){
 const {c,im}=api,{words,box,diamond,gem}=TideUI;
 const {round:R,sin,cos,PI}=Math;
 const gold='#ffd387',mint='#93f9df',ivory='#fff5d4';
 const text=(s,x,y,col=ivory,gap=1)=>words(c,x,y,s,col,gap,.5);
 const third=n===3;
 const page=()=>api.lineKey;
 const title=third?'The Sounding Line':'The Long Rest',number=third?'THREE':'FOUR';
 const returning=()=>b.roll||['sBow','sStern','sCount','sKnocks','sChild'].includes(page());
 function shade(y,h,down){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(down?1:0,'#070822fa');g.addColorStop(down?0:1,'#06062400');
   box(c,0,y,960,h,g)
 }
 function heading(s,x,y){
   text(s+' CHAPTER '+number,x,y,gold,4);
   c.save();c.translate(x,y+42);c.scale(2,2);text(title,0,0,ivory,2);c.restore()
 }
 function intro(t){
   if(!third&&AbbeyView.shot(api,b,t))return true;
   if(page()!==(third?'sMap':'aMap'))return false;
   c.save();c.imageSmoothingEnabled=true;
   const path=third?[[185,820],[257,903],[365,914],[472,886],[362,811],[215,728],[124,602],[90,430],[142,306]]:
   [[184,827],[345,905],[514,750],[554,623],[667,489],[823,453],[956,394],[1134,305],[1052,204]];
   const z=third?.43:.545,x=third?56:0,y=third?-36:-69;
   c.drawImage(im.map,0,0,960,601);box(c,0,0,960,540,'#07071bee');
   c.drawImage(im.map,x,y,1586*z,992*z);
   const wash=c.createLinearGradient(0,0,960,0);
   if(third){
      wash.addColorStop(0,'#080b22');wash.addColorStop(.105,'#080b2250');
      wash.addColorStop(.38,'#080b2280');wash.addColorStop(.76,'#080b22')
   }else{
      wash.addColorStop(0,'#080b2290');wash.addColorStop(.72,'#080b2240');wash.addColorStop(.89,'#080b22')
   }
   box(c,0,0,960,540,wash);shade(0,130,false);shade(284,111,true);box(c,0,395,960,145,'#070822');
   c.beginPath();for(const [u,v] of path)c.lineTo(x+u*z,y+v*z);
   c.lineCap='round';c.lineWidth=5;c.strokeStyle='#09061c';c.stroke();
   c.setLineDash([2,7]);c.lineDashOffset=-t*13;c.lineWidth=3;c.strokeStyle=gold;c.stroke();c.setLineDash([]);
   for(const [i,label,dx,dy] of third?[[0,'Underbough',-17,-35],[3,'Rillport',76,-8],[8,'Lantern Bay',23,-37]]:[[0,'Underbough',0,-38],[5,'Crownspan',5,22],[8,'Cantor Abbey',98,-9]]){
      const [u,v]=path[i],a=x+u*z,h=y+v*z;gem(c,a,h,mint);text(label,a+dx,h+dy,mint,1)
   }
   heading('',third?594:319,85);c.restore();return true
 }
 function drops(x,y,count,t,length,width,color){
   for(let i=0;i<count;i++){
     const u=(i*.618+t*.58)%1;
     box(c,x+(i*37%width)+sin(i+t)*5,y+length*u,2,i%3?7:3,color)
   }
 }
 function light(room,t,shine,lamp){
   if(room==='rill'){
     // The seller stands in the gap beneath the striped market canopy.
     TownCast.draw(c,im,'residents',0,409,246,55,83);
     c.drawImage(im.rill,408,283,58,53,408,283,58,53);
     drops(250,401,23,t,50,71,'#acfbffb0');shine(282,436,74,'#8fedff');
   }
   if(room==='harbor'||room==='rill'){
     for(let i=0;i<69;i++){
       const x=room==='rill'?1453+i*49%211:1250+i*51%407;
       if(sin(t*1.5+i*2.15)>.23)box(c,x+7*sin(t+i),560+i*131%152,i%8+2,2,'#b3f7ffa8')
     }
   }
   if(room==='loft'){
     shine(774,190,186+sin(t)*10,'#ffce72');
     for(const [x,y,r] of [[1453,220,42],[202,174,39]]){
       c.save();c.translate(x,y);c.rotate(2*PI*(t/18-.33));box(c,-1,-r,3,r,'#532345');diamond(c,0,0,4,gold);c.restore()
     }
   }
   if(room==='salt'){
     for(const [x,y,l] of [[179,523,b.sea],[1463,574,b.river]])if(l)shine(x,y,95,mint);
     shine(832,120,160,'#71f5ee')
   }
   if(room==='works3'){
     for(const [x,active] of [[221,b.drain],[1498,b.bait]])if(active)shine(x,447,78,mint);
     for(const x of [523,1122])drops(x,245,18,t,96,39,'#b1fbff99');
     if(b.primed||page()==='sLevel'){
       // The float raises a second pointer. Leave the red flood mark visible.
       c.save();c.translate(840,207);c.rotate(-1.13);box(c,-6,-165,12,166,'#152932');
       box(c,-3,-165,6,166,mint);diamond(c,0,-168,9,ivory);diamond(c,0,0,12,gold);c.restore();
       shine(839,220,156,mint)
     }
   }
   if(room==='landing'){
     for(let i=0;i<43;i++){
       const x=1240+i*53%373,y=652+i*73%216;
       if((y>699||x>1340)&&(!returning()||i<4))lamp(x,y+5*sin(t*2+i),t+i,.77)
     }
   }
   if(!third)AbbeyView.light(c,b,room,t,shine,drops,page());
   for(let i=0;i<38;i++){
      const x=i*239%1650+sin(t*.47+i)*15,y=(2010+i*137-t*8)%946;
      if(cos(i+t)>-.2)box(c,x,y,3,2,'#fff6b69c')
   }
 }
 function people(room,cast,t,near){
   const npc=(x,y,resident,sheet,scale=1)=>cast.push({x,y,resident,sheet,scale});
   if(room==='rill'){
     npc(822,251,4);npc(1270,336,1)
   }
   if(room==='harbor')npc(928,333,3);
   if(room==='loft'&&!b.joined){
     cast.push(JourneyCast.actor(4,828,435,'S',t));
     if(near?.id==='clock'||['sClock','sBench'].includes(page()))for(const [j,q] of cast.slice(0,3).entries())
       Object.assign(q,{x:[829,712,946][j],y:593+32*j,dir:'N'})
   }
   if(room==='landing'){
     npc(returning()?1042:362,returning()?455:480,3,'keepers');
     npc(694,773,1);
     if(returning()){
       npc(982,450,1,'landing');npc(1114,622,0,'landing');
       npc(650,453,3);npc(599,508,0);npc(820,435,4)
     }
   }
   if(!third)AbbeyView.people(b,room,cast,npc,page());
   if(room==='loft'&&['sClock','sBench'].includes(page())){
     JourneyCast.set(cast,t,[4,828,435],[1,662,538,'E'],[0,990,538,'W'],[2,755,596,'N'],[3,884,607,'N'])
   }
 }
 function overlay(room,t){
   if(room==='landing'&&page()==='sCount'){
     for(let i=0;i<43;i++){
       const a=(t*.18+i*.618)%1;
       diamond(c,R(480+(i*53%740-370)*(.45+a)),R(371-400*a),i%4?2:3,gold)
     }
   }
 }
 function finish(t){
    c.save();c.imageSmoothingEnabled=true;
    const art=third?im.tideArena:im.choirArena;
    c.drawImage(art,-128,0,1216,540);
    shade(0,247,false);shade(353,187,true);
    heading('END OF',480,49);
    text(third?'All forty-three are home.':b.stay?'A voice on the wire':'An address in the stars',480,158,mint,2);
    const fights=Object.keys(p.clears).filter(k=>third?/^(tidebell|latch|voyageWild[01])$/.test(k):/^(echo|chorus|voyageWild[23])$/.test(k)).length;
    text(TrailGrowth.summary(p,fights),480,448);
    text(third?'E   Chapter Four      R   Revisit the landing      X   Title':'E   Chapter Five      R   Revisit Skyglass      X   Title',480,489,gold);
    c.restore()
 }
 return {rooms,intro,light,people,overlay,finish}
};
