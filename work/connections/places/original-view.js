// The atlas and the field share their orientation and native coordinates.
window.FieldView=function(api,p,map,n,s){
 const {im,c}=api,{sin,cos,abs,hypot,round:R,min,max,PI}=Math;
 const id='path'+n,native=window.StillTiles?.frame(im,id)??im[id],{nodes}=map;
 const pic=LocalSurvey.build(api,id,{field:map,name:map.name,unit:2},native.width,native.height);
 const {box,diamond}=TideUI;
 const {gradient,type,hint,ink,gold,paper,mint}=MenuInk(c,im);
 const props=CopperProps(),G=TrailGrowth;
 const rooms={[id]:{art:id,survey:pic,name:map.name,scale:.63,stops:[]}};
 let frame,cam;
 const terrain=['','forge','wood','water','wood','water','city','forge','snow','water','wood','water','forge','city','water','city','wood'][n];
 function camera(room,h){
   const z=[.98,1.42,1.85][api.zoom],look=frame.hidden?305:285;
   cam={z,x:R(min(max(h.x*z-480,0),pic.width*z-960)),y:R(min(max(h.y*z-look,0),pic.height*z-540))};
   return cam
 }
 function shimmer(t,x,y,w,h){
   for(let j=0;j<21;j++){
     const a=(j*.724+t*.32)%1;
     c.globalAlpha=.33*sin(a*PI);
     const u=x+w*(j*17%29)/29,v=y+a*h;
     box(c,R(u+sin(t*2+j)*2),R(v),j%3===1?3:1,4+j%5,'#efffff')
   }
   c.globalAlpha=1
 }
 function light(room,t,shine,lamp){
   if(n===2){
     for(const [x,y] of [[514,77],[715,105],[872,106],[200,169],[621,913],[766,897],[1051,298],[1423,341],[1471,351],[92,715],[1400,93]]){
       shine(x,y,37+6*sin(t*3+x),'#ffbd3c')
     }
     for(const a of [[466,130,47,47],[501,248,45,43],[1371,556,56,73],[878,651,70,25],[1011,620,53,56]])shimmer(t,...a);
     for(let i=0;i<7;i++){const a=i*.898+t*.27;lamp(202+54*cos(a),818+24*sin(a),t+i,.69)}
     if(frame.ride||s.link){
       const {x,y}=frame.ride?frame.hero:s.moored?{x:1039,y:754}:{x:1204,y:752};
       GroveFerry.draw(c,x,y,t)
     }
   }
   for(const q of frame.pts){
     const {x,y}=q;
     if(q.id==='chest'||q.id==='coins'){
       if(!q.used)shine(x,y-9,28+4*sin(t*3),'#ffae39');
       props.chest(c,x,y,35,q.used)
     }
     if(q.slot||q.used||q.id==='start'||n===2&&q.id==='find'&&!frame.hero.under)continue;
     const lit=q.id==='lever'||q.id==='landing'?s.link:q.id==='exit'?s.solved||n===1||n===16:q.id==='device';
     const hue=lit?'#84ffde':'#ffd67b';
     const yy=y-31+sin(t*2+x)*3;
     shine(x,yy,19+2*cos(t*4),hue);
     diamond(c,x,yy,6,'#12091f');diamond(c,x,yy,4,hue);diamond(c,x,yy,2,'#fffbcd')
   }
   const snow=terrain==='snow',hot=terrain==='forge',wet=terrain==='water';
   c.save();
   for(let i=0;i<(snow?285:144);i++){
     const w=pic.width,h=pic.height,dt=snow?-34:hot?33:7;
     const x=(i*271.741+sin(t+i)*7+(snow?t*12:0))%w,y=(i*384.117+h-t*dt%h)%h;
     c.globalAlpha=.42+.36*sin(t*1.9+i*1.31);
     box(c,R(x),R(y),i%5?2:3,hot?4:2,snow?'#fbffff':wet?'#8cffff':hot?'#ff9e38':'#ffec76')
   }
   c.restore()
 }
 function overlay(room,t){
   c.save();c.translate(-cam.x,-cam.y);c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;
   for(const {feet:[x,y,w,h],rect} of map.overlays||[]){
     if(frame.party.some(a=>a.x>=x&&a.x<=x+w&&a.y>=y&&a.y<=y+h)){
       c.globalAlpha=.76;c.drawImage(pic,...rect,...rect);c.globalAlpha=1
     }
   }
   if(n===2){
     const under=frame.party.some(v=>v.under&&v.y<607);
     if(under){
        c.globalAlpha=frame.hero.under&&frame.hero.y<550?.66:1;
        c.drawImage(pic,537,407,280,126,537,407,280,126);
        c.globalAlpha=1
     }else{
       c.beginPath();c.moveTo(350,471);
       for(let j=0;j<8;j++){
         const u=354+j*104;
         c.lineTo(u,469);c.lineTo(u+5,469);c.lineTo(u+8,484);
         c.quadraticCurveTo(u+51,508,u+99,484)
       }
       c.lineTo(1196,484);c.lineTo(1196,536);c.lineTo(350,536);c.closePath();c.clip();
       c.drawImage(pic,0,0)
     }
   }
   c.restore()
 }
 const scene=GroveScene(api,p,s,{rooms,light,overlay,camera,people(){},intro:()=>false,drawPet:ReturnView(api,p,s,n,rooms).drawPet});
 function render(data){
   frame=data;let {hero,party,ride,near,hidden,age,pts,time:t}=data;
   const mob=pts.find(q=>q.slot);
   if(ride){
     const u=ride.t/ride.duration,d=(1-cos(PI*u))/2;
     if(n===2){
       const x=ride.a[0]*(1-d)+ride.b[0]*d,y=ride.a[1]*(1-d)+ride.b[1]*d;
       frame.hero=hero={...hero,x,y};party=party.map((a,i)=>({...a,x:x+[-10,-30,31,11][i],y:y+[-6,7,0,11][i],dir:ride.b[0]>x?'E':'W'}))
     }else if(d>.5){hero={...hero,x:ride.b[0],y:ride.b[1]};party=party.map((a,i)=>({...a,x:hero.x-15*i,y:hero.y}))}
   }
   scene.render({room:id,hero,party,near:near?.slot&&!hidden?near:null,targets:[],monsters:mob?[mob]:[],
     time:t,age:10,hidden:hidden||!!ride});
   if(hidden)return;
   if(ride){
     if(n!==2)box(c,0,0,960,540,'rgba(5,4,18,'+sin(PI*ride.t/ride.duration)+')');
     return
   }
   if(!near?.slot&&age<5){
     gradient(0,0,960,72,[[0,'#0a0817ec'],[1,'#0a081700']]);
     type(map.name,25,23,gold,0,564,2);hint(hint(702,21,'Y','Map'),21,'J','Journal')
   }
   if(near&&!near.slot&&(near.id!=='start'||age>2||hero.distance>10)){
     const y=hero.y*cam.z-cam.y>411?93:465;
     TideUI.banner(c,near.label,480,y)
   }
   if(data.fade)box(c,0,0,960,540,'rgba(6,4,16,'+min(1,data.fade*3)+')')
 }
 function atlas(hero,pts,goal){
   const points=[];
   for(const key of ['start','exit','device','lever','landing','find','chest','coins','monster']){
     const q=pts.find(v=>key==='monster'?v.slot:v.id===key);
     if(!q||!['start','exit','device'].includes(key)&&!s.seen?.[q.id])continue;
     const label={start:FieldPassages[n][2],exit:FieldPassages[n][3],device:DeepMechanism.titles[n],lever:map.shortcut,landing:'Near landing',
       find:s.found?DeepLetters[n].name:'Discovery',chest:'Strongbox',coins:'Purse',monster:'Patrol'}[key];
     points.push({...q,label})
   }
   api.chart({plan:rooms[id],hero,points,link:s.link?[nodes.lever,nodes.landing]:null},goal)
 }
 return {render,atlas}
};

