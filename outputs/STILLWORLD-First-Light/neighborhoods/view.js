// Blue enamel signs mark the local routes. A matching face on the far side
// lets the party follow a route without having to remember the street name.
window.TownView=function(api,p){
 const {c,im}=api,{round:R,sin,min,max,hypot}=Math;
 const {gradient,type,mint,paper,gold}=MenuInk(c,im);
 const {banner,box,diamond}=TideUI;
 const actor=GroveScene(api,p,{}).person;
 const pet=ReturnView(api,p,{},0,{}).drawPet;
 const clamp=(x,a,b)=>min(max(a,x),b);
 let screen,opening,focus,cam;
 function halo(x,y,r,col){
   const glow=c.createRadialGradient(x,y,1,x,y,r);
   glow.addColorStop(0,col+'ac');glow.addColorStop(.35,col+'52');glow.addColorStop(1,col+'00');
   box(c,x-r,y-r,r*2,r*2,glow)
 }
 function lamp(x,y,t,lit,door){
   const col=lit?'#ffcc59':'#83e7ee';
   c.save();c.translate(R(x),R(y));
   halo(0,0,(lit?72:32)+sin(3*t)*3,col);
   const fill=(x,y,w,h,k)=>box(c,x,y,w,h,k);
   fill(-2,-15,4,8,'#382039');fill(-7,-10,14,20,'#241631');
   fill(-9,-8,18,3,'#734535');fill(-7,-9,14,2,'#ffdb89');
   fill(-6,-5,12,12,lit?'#ce6532':'#17506a');
   fill(-4,-4,8,9,col);fill(-2,-3,4,6,'#ffffd7');
   fill(-8,7,16,3,'#311730');fill(-6,7,12,1,'#ffa947');
   if(door){diamond(c,0,14,5,'#20142e');diamond(c,0,14,3,col)}
   c.restore()
 }
 // Relief cloth uses the ink chosen by each local post office. Tying a
 // second tail marks a reopened waybill. Both are sewn onto the gatepost.
 function ribbon(id,t,sign){
   const color=Wayside.towns[id]?.[1];
   if(!color)return;
   const home=api.flag('lanes_'+id+'_home'),fixed=api.flag('lanes_'+id+'_fixed');
   const phase=api.reduced?0:t*3.6;
   c.save();c.scale(sign,1);
   box(c,3,-42,13,4,'#32182c');box(c,4,-42,11,2,color);
   if(home){
     box(c,-2,-87,4,22,'#342234');box(c,-1,-88,2,23,'#fbd58f');
     diamond(c,0,-88,4,'#6d392d');diamond(c,0,-89,3,'#ffe9a2');
     for(let j=0;j<17;j++){
       const y=-85+R(j/8+sin(phase-j*.52));
       const h=13-(j<12?0:5-Math.abs(j-14)*2);
       box(c,2+j*2,y,2,h+2,'#301c37');box(c,2+j*2,y+1,2,h,color);
       if(j>1&&j<12)box(c,2+j*2,y+4,2,3,'#fff5cb');
       if(fixed&&j<13)box(c,2+j*2,y+16,2,3,j<3?'#653246':'#ffdd92')
     }
   }
   c.restore()
 }
 function approach(h,t,links,near,scale=1){
   const m=c.getTransform();
   focus=[R(h.x*m.a+m.e),R((h.y-55)*m.d+m.f)];
   if(near)near.screen=[focus[0],R((h.y-108*scale)*m.d+m.f)-36];
   for(const q of links){
     const {ax:x,ay:y,inside,dir,lit}=q;
     if(x*m.a+m.e< -100||x*m.a+m.e>1060)continue;
     c.save();c.translate(x,y);
     if(inside){
       // A timber arch in the side wall with a strip of light on the boards.
       const k=clamp(scale*.79,1,1.85);
       c.scale((dir==='W'?-1:1)*Math.sqrt(k),k);
       box(c,-44,-116,76,121,'#201523');
       box(c,-39,-109,65,114,'#744336');
       box(c,-34,-103,54,106,'#160f23');
       for(let i=0;i<6;i++)box(c,-34+i*9,-96,7,94,'#342033');
       for(const u of [-43,23]){
         box(c,u,-101,9,104,'#733f32');box(c,u,-101,3,104,'#d58a4f');
         box(c,u-2,-16,13,16,'#392338')
       }
       // The latch and the glass take the same light as the threshold.
       box(c,-35,-69,55,4,'#775038');box(c,-35,-29,55,3,'#774038');
       box(c,-23,-63,32,30,'#201224');box(c,-20,-61,26,25,lit?'#ffb552':'#8fced7');
       box(c,-20,-61,26,4,lit?'#dd7338':'#397084');
       box(c,-8,-61,3,27,'#4f2c2b');box(c,-21,-51,29,3,'#4f2c2b');
       box(c,11,-28,5,10,'#a85936');box(c,11,-27,5,3,'#fed575');
       box(c,-34,-11,53,10,'#efaa58');box(c,-37,-4,60,5,'#ffda86');
       for(let i=0;i<5;i++)box(c,-33+i*5,i*4,55+i*2,4,'#ffd47730');
       lamp(-6,-92,t,lit,true)
     }else{
       box(c,-10,-4,21,5,'#21132bb0');box(c,-4,-49,8,48,'#2c1c29');
       box(c,-2,-47,3,44,'#bd7945');
       box(c,-19,-42,38,20,'#27152b');box(c,-17,-40,34,16,'#dc9953');
       box(c,-15,-38,30,12,'#18394a');
       c.save();c.translate(0,-32);
       c.rotate(({N:Math.PI/2,S:-Math.PI/2,W:0,E:Math.PI})[dir]);
       for(let i=-4;i<=4;i++)box(c,4-Math.abs(i),i,3,1,'#c0f7ee');
       box(c,-6,-1,10,3,'#c0f7ee');c.restore();
       lamp(0,-56,t,lit,false);
       ribbon(q.route.id,t,q.end==='west'?1:-1)
     }
     c.restore()
   }
 }
 function caption(near){
   if(near?.screen)banner(c,near.label,near.screen[0],clamp(near.screen[1],94,455))
 }
 function remember(){
   if(api.reduced)return;
   if(!screen)screen=Object.assign(document.createElement('canvas'),{width:960,height:540});
   screen.getContext('2d').drawImage(c.canvas,0,0,960,540);
   opening={age:0,from:focus||[480,270]}
 }
 function advance(dt){
   if(opening&&(opening.age+=dt)>=.29)opening=null
 }
 function reveal(){
   if(!opening||api.reduced)return;
   const f=opening.age/.29,k=f*f*(3-2*f),[a,b]=opening.from;
   const u=clamp(a,38,922),v=clamp(b,76,500);
   // Look through a widening doorway centred on the feet. No black loading frame.
   const x=u*(1-k)+480*k,y=v*(1-k)+270*k,w=28+512*k,h=56+340*k;
   c.save();c.beginPath();c.rect(0,0,960,540);
   c.moveTo(x-w,y+h);c.lineTo(x-w,y-h/2);c.quadraticCurveTo(x-w,y-h,x,y-h);
   c.quadraticCurveTo(x+w,y-h,x+w,y-h/2);c.lineTo(x+w,y+h);c.closePath();c.clip('evenodd');
   c.translate(u,v);c.scale(1+k*.11,1+k*.11);c.globalAlpha=1-k*k;c.drawImage(screen,-u,-v);c.restore()
 }
 function draw(s,walk,points,near,dt,hidden,lit){
   const {plan,name,picture,age}=s,h=walk.hero;
   const t=api.reduced?0:s.time;
   const z=max(960/plan.width,540/plan.height,plan.zoom[api.zoom]);
   const target={x:clamp(h.x*z-480,0,plan.width*z-960),y:clamp(h.y*z-320,0,plan.height*z-540),z};
   if(!cam||cam.scene!==s||api.reduced)cam={...target,scene:s};
   const ease=1-Math.exp(-dt*14);
   for(const axis of ['x','y','z'])cam[axis]+=(target[axis]-cam[axis])*ease;
   const ox=R(cam.x),oy=R(cam.y),zoom=cam.z;
   const project=(x,y)=>[R(x*zoom)-ox,R(y*zoom)-oy];
   focus=project(h.x,h.y-44);
   c.save();c.translate(-ox,-oy);c.scale(zoom,zoom);
   c.imageSmoothingEnabled=zoom<1;c.drawImage(picture,0,0);c.imageSmoothingEnabled=false;
   const home=((api.age||0)+78)%180>138||((api.age||0)+78)%180<32;
   const pace=api.reduced?0:R(31*sin(t*.53));
   TownCast.follow(h);plan.animate?.(c,t,{lit,home,pace});
   if(api.flag('broken')){
     const q=points.find(q=>q.id==='look'),saved=api.flag('lanes_'+s.route.id+'_home');
     if(q){
       c.save();c.translate(q.ax,q.ay);
       const plank=(x,y,w,h,col)=>box(c,x,y,w,h,col);
       if(saved){
         // Sailcloth awning, striped valance, counter and crates.
         for(const x of [-47,41])plank(x,-78,6,99,'#432033');
         const [sheet,row]=({works:['keepers',0],wood:['residents',1],lane:['residents',3],rill:['residents',0],
           quay:['residents',4],abbey:['keepers',1],bay:['residents',2],sky:['keepers',2],city:['residents',4],pilgrim:['merchants',0]})[s.route.id];
         TownCast.draw(c,im,sheet,row,-32,-80,64,96,q.ax,q.ay);
         for(let j=0;j<9;j++){
           const x=j*13-58;
           plank(x,-79,13,19,j%2?'#f9d998':Wayside.towns[s.route.id][1]);
           plank(x+1,-60,11,6,j%2?'#dc9962':'#245455')
         }
         plank(-56,-9,112,32,'#432033');plank(-54,-7,108,5,'#efb368');
         for(let j=0;j<3;j++)plank(-53,7*j,106,5,'#975034');
         for(const x of [-35,16,30]){plank(x,-22,10,13,'#378881');plank(x+2,-26,6,5,'#f0ba55')}
         halo(0,-48,66,'#fca543')
       }else{
         plank(-4,-27,8,54,'#402335');plank(-38,-47,76,48,'#382039');
         plank(-35,-44,70,42,'#985034');plank(-40,-50,80,5,'#e5a054');
         for(let j=0;j<3;j++){
           const x=-30+21*j,y=-34-j%2*6;
           plank(x,y,17,22,'#f5d9ad');plank(x+6,y-1,5,4,'#ab3347');
           for(let k=0;k<3;k++)plank(x+3,y+6+k*4,10-k,2,'#83534e')
         }
       }
       c.restore()
     }
   }
   if(home&&s.part==='room'){
     const point=points.find(q=>q.id==='local');
     if(point)TownCast.draw(c,im,'residents',0,point.x-102,point.y-99,64,96)
   }
   for(const q of points){
     if(q.id==='find'&&!q.used){
       const r=4+R(2*sin(t*5));halo(q.ax,q.ay,26,'#ffbc3e');
       diamond(c,q.ax,q.ay,r,'#fffacd');box(c,q.ax-1,q.ay-r-4,2,r*2+8,'#fffcd4');
       box(c,q.ax-r-4,q.ay-1,r*2+8,2,'#fffcd4')
     }else if(q.exit)lamp(q.ax,q.ay,t,lit,true);
     else if(!q.used&&q.id!=='find'&&near!==q){
       diamond(c,q.ax,q.ay,5,'#231628');diamond(c,q.ax,q.ay,3,q.id==='look'?gold:mint)
     }
   }
   Wayside.street(c,s,t,h,api);
   const group=walk.party().filter(q=>api.flag('joined')||q.hero!==2||p.chapter2);
   for(const q of group.sort((a,b)=>a.y-b.y)){
     c.save();c.translate(R(q.x),R(q.y));c.scale(plan.scale,plan.scale);
     if(q.animal)pet(q,t);else {Wayside.idle(c,q,t);actor(q,t,hidden)}c.restore()
   }
   plan.front?.(c,h.x,h.y);c.restore();if(s.part==='street')PostalWeather(api,true);
   if(hidden)return;
   if(age<3.4){
     c.save();c.globalAlpha=clamp((3.4-age)*2,0,1);
     gradient(0,0,960,85,[[0,'#0b0919ee'],[1,'#110a1a00']]);
     type(name,26,22,gold,0,500,2);type('Y   Map',932,22,paper,1);c.restore()
   }
   if(near){
     const top=near.id==='local'?min(h.y-116*plan.scale,near.ay-38):h.y-99*plan.scale;
     const [x,y]=project(h.x,top);
     banner(c,near.label,x,clamp(y-28,age<3.4?94:50,477))
   }
 }
 return {draw,approach,caption,remember,advance,reveal,leave(){cam=null}}
};
