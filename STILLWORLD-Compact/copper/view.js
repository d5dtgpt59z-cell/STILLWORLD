// Original room plates, camera, light and the ore train. The plates, foreground
// truss, rails, car, riders and sparks run on separate clocks during the ride.
window.CopperView=function(api,p,b,rooms,art,props){
 'use strict';
 const {c}=api,{sin,cos,min,max,round:R,floor,PI}=Math;
 const {gradient,type,sweep,headline,banner,keys,ink,paper,gold,mint,hint}=MenuInk(c,art);
 const {box,diamond}=TideUI,clamp=x=>max(0,min(1,x));
 const local=Object.create(api);local.im=art;
 let frame;
 const scene=GroveScene(local,p,b,{rooms,light,people,camera,overlay(){},intro:()=>false,
   controls:()=> 'Y   Map      J   Journal'});
 function camera(room,h){
   const z=room==='cwFoundry'&&!b.stoker||room==='cwSpan'&&frame.action?1.155:rooms[room].zoom[api.zoom];
   return {z,x:R(max(0,min(h.x*z-480,836*z-960))),y:R(max(0,min(h.y*z-297,470*z-540)))}
 }
 function people(room,cast){
   const foe=frame.beast;
   if(foe){
     const [x,y]=foe.feet;
     if(foe.kind==='stoker'){
       if(frame.near?.slot==='stoker')cast.forEach((a,j)=>{
         if(!j)return;
         const side=cast[0].x>foe.feet[0]?1:-1;
         a.x=cast[0].x+side*61*j;a.y=cast[0].y+(j%2?19:-8);a.dir=side>0?'W':'E'
       });
       cast.push({kind:foe.kind,slot:foe.slot,x,y,giant:{width:272}})
     }else cast.push({kind:foe.kind,slot:foe.slot,x,y,scale:1.05})
   }
 }
 function trestle(t){
   if(!b.down)return;
   const sheet=art.cwSpan,drop=frame.action?.kind==='fall'?frame.action.at:3;
   // Expose the chasm behind the deck, keeping both abutments intact.
   c.save();
   c.beginPath();c.rect(336,230,222,62);c.clip();
   c.drawImage(sheet,337,288,219,72,335,229,225,65);
   c.restore();
   for(let j=0;j<11;j++){
     const x=336+j*20,v=max(0,drop-.05*j-.08);
     if(v>.86)continue;
     c.save();c.translate(x+10,258+v*v*514);c.rotate(v*(j%2?2.9:-2.3));c.globalAlpha=clamp(1.35-1.7*v);
     c.drawImage(sheet,x,231,21,58,-10,-27,21,58);c.restore()
   }
 }
 function jet(x,y,t,shine){
   const h=api.reduced?0:t;
   c.save();c.translate(x,y);
   shine(0,-3,56+5*sin(h*6),'#ff5220');
   // Use the mouth of the matching pour as the glowing iron vent.
   // Heat shows through the slots in the grating. Each tongue of flame
   // rises independently, leaving the crossbars visible at the edges.
   for(let j=-4;j<=4;j++){
     const v=sin(h*8+x*.08+j*4.9),hh=R(15+v*5-1.4*Math.abs(j));
     c.drawImage(art.cwCast,204+j*5,190,6,26,j*7-3,6-hh,5,hh)
   }
   for(let k=0;k<24;k++){
     const u=(k*.637+h*(1.15+k%4*.14))%1;
     c.globalAlpha=1-u;
     box(c,(k*17%55)-27+sin(k+u*4)*5,-7-u*46,2,6+5*u,k%3?'#ffdd7b':'#ff6b29')
   }
   c.restore()
 }
 function light(id,t,shine,lamp){
   const pulse=sin(t*3);
   const fire=['cwFoundry','cwCast'].includes(id);
   const wet=['cwSeam','cwPump','cwValve'].includes(id);
   if(id==='cwHall')for(const [x,y] of [[124,81],[162,95],[196,80],[229,70],[335,103],[525,107]])shine(x,y,34+3*sin(t*3+x));
   if(id==='cwLamp')for(const x of [102,249,362,446])shine(x,62,56+4*sin(t*4+x));
   if(id==='cwPump'||id==='cwValve'){
     const flow=id==='cwPump'?[[113,102,65],[729,102,65]]:[[770,154,83]];
     for(const [x,y,h] of flow){
       shine(x,y+h,h*.86,'#65d4ff');
       for(let j=0;j<20;j++){
         const a=(t*1.36+j*.327)%1;
         box(c,x-14+(j*31)%29,y+a*h,2,4+a*3,'#a1fafa91')
       }
     }
     if(id==='cwValve'){
       for(const [j,x] of [584,440,289].entries())if(j<b.valves)lamp(x,189,t,1.4)
     }else if(b.pump)shine(439,124,50,'#86ffff')
   }
   if(id==='cwSort'){
     props.cart(c,415,236,121);
     if(b.route)shine(144,178,38,b.route==='seam'?'#72ffcd':'#ffa349')
   }
   if(id==='cwSpan'){
     trestle(t);
     props.cart(c,121,386,108);
     if(b.pin)shine(218,98,37,'#8cffce')
   }
   if(id==='cwSeam'){
     for(let j=0;j<28;j++){
       const x=202+j*43%401,y=98+j*17%65;
       box(c,x+sin(t+j)*5,y,4+3*sin(t*2+j),1,'#bdf8ff73')
     }
     for(const [x,y] of [[133,67],[410,52],[714,74],[332,159]])shine(x,y,54+sin(x+t)*9,'#52ffbe')
   }
   if(id==='cwWind'&&b.cage)shine(419,130,115+8*pulse);
   if(id==='cwAssay')shine(263,110,50+5*pulse);
   if(id==='cwCast'&&!b.cooled)for(const [x,y] of [[209,263],[417,324],[625,263]])jet(x,y,t,shine);
   if(fire){
     if(id==='cwFoundry')shine(417,109,123+4*pulse,'#ffc858');
     if(b.cooled){
       c.fillStyle='#1b447039';c.fillRect(0,0,836,470)
     }
     for(let j=0;j<(b.cooled?22:65);j++){
       const u=(t*(.31+.04*(j%7))+j*.418)%1;
       const x=id==='cwCast'?j*181%812+8:(j%2?164:674)+39*sin(j*18);
       const y=id==='cwCast'?(j%3?214:418):212;
       box(c,x+sin(j+u*5)*12,y-99*u,2,3,'#ffdf73c5')
     }
   }
   for(let j=0;j<42;j++){
     const u=(t*(.03+j%4*.012)+j*.762)%1;
     const x=j*247%830+sin(j+t)*8;
     if(sin(t*.9+j)>.23)box(c,x,469*(1-u),2,2,wet?'#9bfff69c':'#ffdfa993')
   }
   if(frame.treasure){
     const [id,x,y]=frame.treasure,open=!!p.copper?.[id];
     if(!open)shine(x,y-20,40+pulse*4);
     props.chest(c,x,y,57,open)
   }
 }
 function ride(a){
   const v=clamp(a.at/a.duration),sign=a.direction,artwork=art.cwLine;
   c.save();c.scale(960/836,540/470);c.imageSmoothingEnabled=false;
   const distance=sign*v*1410,pos=sign>0?v:1-v;
   c.drawImage(artwork,0,0,836,470,-R(pos*223),-87,1060,598);
   // Independently moving truss. Source edges repeat at the posts.
   const drift=R((distance%836+836)%836);
   for(const x of [-drift,836-drift])c.drawImage(artwork,0,317,836,153,x,317,836,153);
   const x=R(-148+pos*1132),y=328+R(sin(distance/8)*1.5);
   const dir=sign===1?'E':'W';
   c.save();c.translate(x,y);
   c.beginPath();c.rect(-130,-198,260,123);c.clip();
   for(const [i,who] of ['sable','venn','pip'].entries()){
     const dx=(i-1)*50*sign;
     const py=R((i===2?-87:-76)+sin(distance/23+i)*2);
     if(i<2)TideActors.draw(c,art,{x:dx,y:py,who,dir,speed:0,stride:0,time:a.at,run:false});
     else c.drawImage(art.pipField,0,dir==='E'?288:96,96,96,dx-50,py-90,96,96)
   }
   c.restore();props.cart(c,x,y,182,distance);
   for(let j=0;j<31;j++){
     const u=(j*.62+a.at*1.5)%1;
     box(c,x-sign*(41+u*124),325-22*sin(PI*u)*sin(j),3,2,'#ffdc79b9')
   }
   gradient(0,0,836,89,[[0,'#07081ddb'],[1,'#08061200']]);
   gradient(0,371,836,99,[[0,'#08061200'],[1,'#040316dc']]);
   c.restore();
   type('ORE LINE',32,28,gold,0,273,3);type(rooms[a.to].name,925,28,paper,1,374,2);
   hint(842,490,'X','Skip');
   const k=max(0,1-12*min(v,1-v));if(k)box(c,0,0,960,540,'rgba(6,5,19,'+k+')')
 }
 function render(data){
   frame=data;
   if(data.action?.kind==='cart')return ride(data.action);
   if(data.action)data.hidden=true;
   scene.render({...data,monsters:[]});
   if(data.flash)box(c,0,0,960,540,'rgba(255,223,156,'+data.flash*.51+')');
   if(data.conceal)box(c,0,0,960,540,'rgba(9,5,20,'+data.conceal*3.7+')')
 }
 function atlas(goal,loot){
   const active=b.room;
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(art.cwLine,0,0,960,540);
   box(c,0,0,960,540,'#09081ae8');
   sweep(1,-77,61,513,85,-.03);
   headline('Copperworks',32,59,345,54,-.044);
   type('CHESTS    '+loot+' / 3',925,36,gold,1,262,2);
   const nodes={
     cwLamp:[126,153],cwHall:[358,153],cwSort:[594,153],cwSeam:[831,153],
     cwAssay:[126,257],cwPump:[358,257],cwSpan:[594,257],cwValve:[831,257],
     cwWind:[358,361],cwCast:[594,361],cwFoundry:[831,361]
   };
   const tracks=[
     ['cwLamp','cwHall'],['cwHall','cwPump'],['cwHall','cwSort',b.pump],
     ['cwSort','cwSeam',b.route==='seam'],['cwSort','cwSpan',b.route==='trestle'&&!b.down],
     ['cwLamp','cwAssay',b.cwTag],['cwPump','cwWind',b.cage],
     ['cwSpan','cwWind',!b.down],['cwAssay','cwWind',b.cwTag&&b.cage],
     ['cwWind','cwCast',b.cage],['cwCast','cwFoundry'],
     ['cwFoundry','cwValve'],['cwValve','cwSeam',b.cooled]
   ];
   for(const link of tracks){
     const [start,end]=link,open=link.length===2||!!link[2];
     const [x,y]=nodes[start],[u,v]=nodes[end];
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
     c.lineWidth=3;c.setLineDash(open?[]:[4,6]);
     c.strokeStyle=!open?'#926958':b.seen[start]&&b.seen[end]?'#f1c578':'#85708e';c.stroke()
   }
   c.setLineDash([]);
   for(const [id,[x,y]] of Object.entries(nodes)){
     const hot=active===id,known=b.seen[id];
     c.fillStyle=hot?mint:known?'#d3ad70':'#6a5162';c.fillRect(x-91,y-40,182,80);
     c.fillStyle=ink;c.fillRect(x-89,y-38,178,76);
     if(known){
       c.drawImage(art[id],0,20,836,319,x-89,y-38,178,60);
       gradient(x-89,y-13,178,47,[[0,'#08051b00'],[.6,'#08051bfd'],[1,'#08051b']])
     }else{
       diamond(c,x,y-15,6,'#b48758')
     }
     const secret=(id==='cwAssay'&&!b.cwTag||id==='cwSeam'&&!b.seen.cwSort)&&!known;
     type(secret?'?':rooms[id].name,x,y+11,hot?mint:known?paper:'#bcadbd',.5,169);
     if(hot){diamond(c,x,y-41,11,ink);diamond(c,x,y-41,8,mint)}
   }
   type('YOU ARE HERE',465,38,mint,0,135,2);type(rooms[active].name,612,38,paper,0,167);
   type('FLOOR   '+rooms[active].floor,926,70,paper,1,144,2);
   type(b.cage?'Cage open':'Cage locked',126,337,b.cage?mint:gold,.5,181,2);
   type(b.down?'Trestle down':'Trestle intact',126,362,b.down?'#ffa991':paper,.5,182);
   if(b.cage)type('Copper Run',476,414,mint,.5,152);
   type('Copper Lift',831,414,b.stoker?mint:gold,.5,204);
   gradient(0,435,960,105,[[0,'#09071700'],[.4,'#090719ff'],[1,'#050410']]);
   type(goal,40,461,paper,0,863,2);
   type('Dotted line   /   Closed route',40,506,gold,0,400);
   hint(519,503,'Tab','World',mint);
   hint(hint(695,503,'X','Back'),503,'H','Resume');
   c.restore()
 }
 return {render,atlas}
};
