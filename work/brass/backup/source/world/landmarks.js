// A settlement stands on its southern approach at (24,45). The atlas and
// the flight view share these small paintings, including their ground shadow.
window.WorldMarks=function(broken){
 'use strict';
 const cache=new Map(),{round:R,cos,sin,PI,sqrt}=Math;
 // Sun, half-tone, dusk and reflected light. The same sun hits every roof.
 const ink='#211934',night='#30274e',cream='#fff0ac',ice='#e1fbff',lamp='#ffb041';
 const stone=['#fff2cd','#d1b099','#946c66','#57435b'];
 const slate=['#cedaff','#919bc0','#5a618d','#373557'];
 const wood=['#ffc87d','#c97a4f','#894346','#512b3e'];
 const copper=['#ffdc8e','#f59346','#c25033','#792c39'];
 const red=['#ffae77','#ed5347','#ad2641','#5d213b'];
 const blue=['#95efff','#4596ee','#3454ae','#2a306c'];
 const green=['#c2f586','#65b970','#28806d','#1e4555'];
 const teal=['#bafbf4','#43c5c3','#26869b','#1c466e'];
 const violet=['#fca6ec','#b55cd0','#6c44a8','#362960'];
 const gold=['#fffdb6','#ffcc59','#d78128','#804336'];
 const snow=[ice,'#b9e7ff','#769fdf','#4c589b'];
 const dark=['#a89adc','#66518f','#413864','#28213f'];
 return function mark(id){
   if(cache.has(id))return cache.get(id);
   const art=document.createElement('canvas');art.width=art.height=48;
   const c=art.getContext('2d');
   function box(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h))}
   const dot=(x,y,k)=>box(x,y,1,1,k);
   function line(x,y,u,v,k=ink){
     const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
     for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,k)
   }
   function oval(x,y,a,b,k=ink){
     for(let j=-b;j<=b;j++){
       const w=R(a*sqrt(1-j*j/((b+.25)*(b+.25))));
       box(x-w,y+j,2*w+1,1,k)
     }
   }
   function star(x,y,k=cream){
     box(x-2,y,5,1,k);box(x,y-3,1,7,k);dot(x,y,ice)
   }
   function band(x,y,r,p){
     box(x-r,y,2*r+1,3);box(x-r+1,y,2*r-1,1,p[1]);box(x-r+1,y+1,2*r-1,1,p[3]);
     box(x-r+1,y,r,1,p[0]);dot(x+1,y+1,p[2])
   }
   // A short run of masonry with a dark return on the right-hand face.
   function wall(x,b,r,h,p=stone){
     const y=b-h;
     box(x-r,y,2*r+1,h+1);box(x-r+1,y+1,2*r-1,h-1,p[1]);
     box(x-r+1,y+1,1,h-1,p[0]);box(x+1,y+1,r-1,h-1,p[2]);box(x+r-1,y+1,1,h-1,p[3]);
     for(let j=y+3;j<b-1;j+=4){
       if(r>3)box(x-r+2,j,2,1,p[2]);if(r>4)box(x+2,j+1,2,1,p[3]);
       if(r>5){dot(x-2,j+1,p[0]);dot(x-r+1,j-1,p[1]);dot(x+r-2,j-1,p[1])}
     }
     box(x-r+1,b-1,2*r-1,1,p[3])
   }
   function slit(x,y,warm=true){
     box(x-1,y,3,4);box(x,y-1,1,5);box(x,y,1,2,warm?cream:ice);dot(x,y+2,warm?lamp:blue[1]);dot(x-1,y+3,wood[2])
   }
   function door(x,y){
     box(x-2,y-5,5,6);box(x-1,y-6,3,7);box(x-1,y-4,3,4,night);
     dot(x+1,y-2,lamp);box(x-3,y,7,1,stone[1]);box(x-2,y,3,1,cream)
   }
   function roof(x,y,r,h,p){
     for(let j=0;j<=h;j++){
       const w=R(j*r/h),u=x-w,v=y-h+j;
       box(u-1,v,2*w+3,1);box(u,v,2*w+1,1,p[2]);
       box(u,v,w+1,1,j%3===0?p[2]:p[1]);dot(u,v,p[0]);
       if(w>2){dot(x-1,v,p[1]);box(x+w-1,v,2,1,p[3]);if(j%3===1)dot(x-2,v,p[0])}
     }
     box(x-r-1,y+1,r*2+3,1);dot(x,y-h-1)
   }
   function house(x,b,r,p=blue,q=stone){
     wall(x,b,r,8,q);roof(x,b-8,r+1,r,p);
     slit(x-r+3,b-5);box(x+1,b-5,3,5);box(x+2,b-4,1,4,wood[2]);dot(x+2,b-3,lamp);
     if(r>5)slit(x,b-10)
   }
   function dome(x,y,r,p){
     for(let j=0;j<=r;j++){
       const w=R(sqrt(r*r-(r-j)**2)),v=y-r+j;
       box(x-w-1,v,w*2+3,1);box(x-w,v,w*2+1,1,p[2]);
       box(x-w,v,w,1,p[1]);dot(x-w,v,p[0]);box(x+R(w*.62),v,1+R(w*.38),1,p[3]);
       if(j>1&&w>2){dot(x,v,p[1]);dot(x-R(w*.55),v,p[0])}
     }
     band(x,y,r+1,p)
   }
   function pin(x,y,p=gold){
     box(x,y-5,1,6);box(x+1,y-4,1,4,p[2]);box(x-1,y-5,3,2,p[1]);dot(x-1,y-5,p[0])
   }
   function flag(x,y,p=red){
     box(x,y-8,1,9);box(x+1,y-7,6,3,p[3]);box(x+1,y-7,4,2,p[1]);box(x+1,y-7,3,1,p[0]);dot(x+6,y-4,p[1]);dot(x,y-8,cream)
   }
   function fir(x,y,h=10,p=green){
     box(x,y-4,2,5,wood[3]);
     for(let j=0;j<3;j++){
       const t=y-h+j*3,w=2+j;
       for(let i=0;i<4;i++){
         const u=R(w*i/3);box(x-u,t+i,2*u+1,2,p[3]);box(x-u,t+i,u+1,1,p[1]);dot(x-u,t+i,p[0])
       }
     }
   }
   function arch(x,b,r,h,p=stone){
     const y=b-h;
     for(const a of [-1,1]){wall(x+a*(r+2),b,2,h-r+2,p);band(x+a*(r+2),b-2,3,p)}
     for(let i=-r-3;i<=r+3;i++){
       const j=R(sqrt(Math.max(0,r*r-i*i))),u=x+i;
       box(u,y,1,r+3-j,p[2]);box(u,y+r+2-j,1,2);box(u,y+r-j,1,2,i%3?p[1]:p[3]);
       if(i<=0&&i%3)dot(u,y+r-j,p[0])
     }
     band(x,y-1,r+5,p);box(x-1,y+1,3,3,p[2]);dot(x,y+1,p[0])
   }
   function clock(x,y,r,p=gold){
     for(const [a,k] of [[r+1,ink],[r,p[2]],[r-1,night],[r-2,cream]])oval(x,y,a,a,k);
     for(const i of [-1,1]){dot(x+(r-2)*i,y,p[2]);dot(x,y+(r-2)*i,p[2])}
     line(x,y,x,y-r+3);line(x,y,x+2,y+1);dot(x,y,red[2]);dot(x-r+2,y-2,p[0])
   }
   function water(x,y,r){
     oval(x,y,r,4,teal[3]);oval(x-1,y-1,r-2,3,teal[2]);
     for(let i=0;i<4;i++)box(x-r+4+i*R(r/3),y-2+i%3*2,4,1,teal[i%2])
   }
   function boat(x,y,r,p,high){
     const h=high?20:12;
     box(x,y-h,1,h);line(x,y-h+2,x-r+2,y-6);
     for(let j=0;j<h-6;j++){
       const w=Math.max(1,R((r-2)*j/(h-6)));
       box(x-w,y-h+2+j,w,1,j%4===3?p[1]:p[0]);dot(x-w,y-h+2+j,p[2]);
       if(j>1)box(x+1,y-h+2+j,Math.max(1,w-1),1,j%3?p[1]:p[2])
     }
     box(x+1,y-h,5,1,red[1]);box(x+1,y-h+1,3,1,red[2]);
     for(let i=0;i<5;i++)box(x-r+i,y-5+i,2*(r-i)+1,1,[ink,wood[0],wood[2],wood[3],ink][i]);
     box(x-r+2,y,2*r-4,1,teal[0]);dot(x-r,y-6,cream)
   }
   function mill(x,y){
     for(let i=0;i<4;i++){
       const a=1.57*i-.56,dx=cos(a),dy=sin(a);
       const at=(len,w,k)=>dot(x+len*dx-w*dy,y+len*dy+w*dx,k);
       for(let d=0;d<=16;d+=.5){
         at(d,-1,ink);at(d,0,wood[1]);
         if(d>4)for(let u=1;u<=4;u++)at(d,u,u===4||d>=15?ink:d%4<1?wood[1]:u===1?cream:stone[1])
       }
     }
     oval(x,y,3,3);oval(x,y,2,2,copper[2]);dot(x-1,y-1,cream)
   }
   function steps(x,y,r,n){
     for(let i=0;i<n;i++){const w=r+R(i/2);box(x-w,y+2*i,2*w+1,2,slate[3]);box(x-w+1,y+2*i,2*w-1,1,stone[0]);dot(x+w-1,y+2*i,slate[1])}
   }
   function palm(x,y,side){
     const u=x+side*4;
     for(let i=0;i<3;i++)line(x+i,y,u+i,y-16,[ink,wood[0],wood[2]][i]);
     for(const s of [1,-1])for(const h of [-4,0,4]){
       const w=h===4?5:7;
       for(let i=0;i<w;i++){
         const a=u+1+i*s,b=y-16+R(h*i/w-2*sin(i*PI/w));
         box(a,b,1,3,green[3]);dot(a,b,green[h===4?1:0]);dot(a,b+1,green[2])
       }
     }
     dot(u+2,y-14,copper[1])
   }
   if(id.startsWith('local-')){
     const [,kind,tone]=id.split('-'),p=({red,blue,copper,slate,teal,green,violet,gold,snow})[tone]||red;
     const x=24,y=45;
     // The fixture is a reusable 48px transparent stamp, registered at its feet.
     // Each ramp goes from the sunward highlight to the shaded side.
     function pillar(x,y,w,h,q=wood){
       box(x,y,w,h);box(x+1,y+1,w-2,h-2,q[2]);box(x+1,y+1,w-2,1,q[0]);box(x+1,y+2,1,h-3,q[1]);box(x+w-2,y+2,1,h-3,q[3])
     }
     function disk(x,y,r,q=p){
       for(const [s,k] of [[0,ink],[1,q[3]],[2,q[1]],[4,q[3]],[5,night]])if(r>=s)oval(x,y,r-s,r-s,k);
       line(x-3,y-r+2,x+2,y-r+2,q[0])
     }
     function pinion(x,y,r,q){
       disk(x,y,r,q);
       for(let i=0;i<8;i++){
         const a=PI*i/4,u=R((r-1)*cos(a)),v=R((r-1)*sin(a));
         line(x,y,x+u,y+v,q[1]);dot(x+u,y+v,q[0])
       }
       oval(x,y,4,4);oval(x,y,3,3,copper[1]);oval(x,y,2,2,gold[2]);dot(x-1,y-1,cream)
     }
     function base(r=16,q=stone){pillar(24-r,39,2*r+1,7,q);box(26,42,r-3,2,q[3]);box(26-r,43,6,1,q[1])}
     function chart(a,b){
       box(a,b,24,16);box(a+1,b+1,22,14,stone[1]);box(a+2,b+1,20,13,cream);
       for(let j=0;j<3;j++){
         line(a+5+j*6,b+1,a+5+j*6,b+13,stone[1]);line(a+2,b+3+j*4,a+21,b+3+j*4,stone[1])
       }
       for(let j=0;j<12;j++){let u=a+3+j,v=b+10-R(3*sin(j*.48));box(u,v-3,1,4,teal[2]);dot(u,v,blue[2])}
       box(a+17,b+3,1,7,red[2]);box(a+15,b+6,5,1,red[2]);dot(a+17,b+6,cream)
     }
     function bell(x,y,q){
       oval(x,y+3,9,5);oval(x,y+4,7,4,q[1]);
       for(let i=0;i<13;i++){const r=6+floor(i*i/30);box(x-r-1,y+4+i,2*r+3,1);box(x-r,y+4+i,2*r+1,1,q[2]);box(x-r,y+4+i,r,1,q[1]);box(x-r+2,y+4+i,2,1,q[0])}
       band(x,y+15,13,q);oval(x,y+19,3,3);oval(x,y+19,2,2,gold[2])
     }
     const {floor,abs}=Math;
     if(kind==='capstan'||kind==='spool'){
       base(18,slate);
       oval(24,38,16,5);oval(24,37,14,4,copper[1]);pillar(14,19,21,20,copper);
       for(let j=0;j<5;j++){const v=23+j*3;oval(24,v,11,3,wood[3]);oval(24,v-1,11,2,kind==='spool'?p[1]:wood[1]);line(15,v-2,21,v-1,cream)}
       oval(24,19,15,5);oval(24,18,13,4,copper[1]);oval(24,18,9,3,copper[3]);
       if(kind==='capstan')for(const d of [-1,1]){
         for(let j=-1;j<=1;j++)line(5,17-8*d+j,43,17+8*d+j,j===0?gold[1]:ink);
         for(const u of [-1,1])pillar(22+18*d,14+u*8,5,6,wood)
       }
       oval(24,16,6,4);oval(24,15,5,3,gold[2]);box(21,13,5,2,cream)
     }else if(kind==='oven'){
       base(20);pillar(30,6,9,24,copper);band(34,5,6,stone);
       oval(23,27,18,16);oval(23,26,16,14,copper[2]);box(5,25,37,14);box(6,25,35,14,copper[2]);
       for(let j=0;j<6;j++)for(let a=-2;a<=2;a++){
         let u=20+a*7+j%2*3,v=14+4*j;if(abs(u-20)>8+j*2)continue;
         box(u,v,6,3,(j+a)%3?stone[1]:teal[2]);box(u,v,6,1,(j+a)%3?cream:ice)
       }
       oval(23,31,12,10,wood[3]);oval(23,32,9,9);box(14,31,19,8);
       for(let i=0;i<6;i++){box(15+3*i,37-i%3,3,2,red[2]);dot(16+3*i,36-i%3,lamp)}
       band(23,39,19,wood);for(let i=0;i<3;i++)box(7+i*5,42,4,3,teal[1])
     }else if(kind==='survey'||kind==='ledger'||kind==='board'){
       for(let a of [8,35])pillar(a,9,6,36);
       pillar(5,12,38,24,wood);band(24,9,21,copper);
       if(kind==='survey')chart(10,16);
       else for(let i=0;i<3;i++){
         let u=9+i*9,v=16+i%2*3;box(u,v,8,13,cream);
         for(let j=0;j<4;j++)box(u+1,v+2+2*j,5-j%2,1,wood[1]);box(u+3,v-1,2,2,p[2])
       }
       if(kind==='survey'){disk(35,30,7,gold);line(32,34,38,26,red[0]);dot(35,30,cream)}
       else {box(31,29,4,4,red[2]);dot(32,30,cream)}
     }else if(kind==='stair'||kind==='ladder'){
       for(let i=0;i<7;i++){
         const a=kind==='ladder'?10:8+i,b=18+i*4;
         pillar(24-a,b,2*a+1,5,kind==='ladder'?wood:slate);
         for(let d of [-1,1]){box(22+a*d,b-5,4,9);box(23+a*d,b-4,2,7,copper[1]);dot(23+a*d,b-4,cream)}
       }
       for(const d of [-1,1]){pillar(22+d*9,5,5,14);box(23+d*9,6,3,3,gold[1])}
       if(kind==='stair'){box(16,7,17,4);box(17,8,15,1,gold[1])}
     }else if(kind==='quaybell'||kind==='sunbell'||kind==='moonbell'){
       base(18,wood);for(const u of [7,36])pillar(u,11,6,31);
       pillar(4,8,41,6);box(22,13,5,6);bell(24,17,p);
       if(kind!=='quaybell'){oval(24,8,6,6);oval(24,8,5,5,p[0]);if(kind==='moonbell')oval(26,7,4,4,night);else star(24,8,gold[2])}
     }else if(kind==='diver'){
       base(18,wood);disk(24,10,6,copper);bell(24,15,copper);band(24,36,15,copper);
       disk(24,26,7,gold);oval(24,26,4,4,blue[3]);line(21,26,24,23,ice)
     }else if(kind==='organ'){
       base(20);pillar(6,21,37,20);
       for(let j=-3;j<=3;j++){
         const u=22+j*5,v=4+abs(j)*4;
         pillar(u,v,5,31-v,slate);box(u+1,v+2,1,28-v,ice);box(u+1,v+4,3,3);box(u,v+10,5,1,gold[1])
       }
       band(24,30,19,wood);
       for(let j=0;j<11;j++){let u=8+j*3;box(u,34,2,6,cream);if(j%4)box(u+1,34,2,3,night)}
     }else if(kind==='train'){
       base(20,slate);pillar(5,10,16,26,p);band(13,8,11,copper);box(8,14,10,9);box(9,15,4,7,lamp);box(14,15,3,7,cream);
       pillar(28,10,7,14,slate);band(31,9,5,copper);pillar(19,20,20,14,slate);
       for(let i=0;i<3;i++)pillar(20+i*7,20,3,14,copper);
       band(24,33,21,p);for(let j=0;j<3;j++)pinion(11+12*j,39,6,copper);
       line(10,40,35,40,cream);box(39,24,4,5,lamp);dot(41,25,cream)
     }else if(kind==='crane'){
       base();pillar(8,11,8,30);pillar(5,8,39,6);line(14,25,28,12,wood[0]);line(14,26,28,13,ink);
       box(36,12,2,16);disk(37,29,4,gold);box(34,26,2,3,cream);pinion(15,32,9,copper)
     }else if(kind==='valve'||kind==='clockface'||kind==='seal'){
       base(12);pillar(20,22,9,19,copper);
       if(kind==='valve')pinion(24,24,15,p);
       if(kind==='clockface'){disk(24,22,16,p);clock(24,22,11,gold);line(24,22,tone==='blue'?17:31,16,ink)}
       if(kind==='seal'){disk(24,22,15,p);if(tone==='gold')star(24,22);
         else if(tone==='green'){box(23,19,3,11,wood[1]);fir(24,29,14,green)}
         else for(let i=0;i<5;i++)oval(24+R(5*cos(i*1.257)),22+R(5*sin(i*1.257)),3,3,red[0]);
         dot(24,22,cream)}
     }else if(kind==='gauge'||kind==='signal'||kind==='chain'){
       base(11);pillar(20,5,8,36,wood);band(24,5,7,copper);
       if(kind==='chain'){for(let i=0;i<6;i++){oval(24,11+i*5,4,5);oval(24,11+i*5,3,4,p[1]);oval(24,11+i*5,1,2)}}
       else if(kind==='signal'){pillar(16,8,17,22,slate);oval(24,18,6,6);oval(24,18,5,5,p[1]);box(21,15,3,2,cream);}
       else{box(22,10,4,29,cream);for(let i=0;i<9;i++)box(22,12+3*i,i%2?2:4,1,ink);box(15,22,19,4,p[2]);box(16,22,17,1,p[0]);flag(25,3,p)}
     }else if(kind==='lever'||kind==='press'){
       base(16,slate);pillar(12,30,25,11,copper);
       if(kind==='press'){for(let u of [11,33])pillar(u,11,5,26);band(24,10,16,wood);
         pillar(21,6,7,18,slate);band(24,23,10,copper);band(24,6,12,copper);box(15,29,19,2,cream)}
       else{for(let i=-2;i<=2;i++)line(24+i,34,12+i,13,abs(i)===2?ink:slate[1]);
         disk(24,33,7,copper);oval(12,12,6,6);oval(12,12,5,5,p[2]);box(9,9,4,2,p[0])}
     }else if(kind==='scales'||kind==='weight'){
       base(14);if(kind==='weight'){
         disk(24,19,7,gold);
         for(let i=0;i<18;i++){const r=6+floor(i/3);box(23-r,22+i,r*2+3,1);box(24-r,22+i,r*2+1,1,gold[2]);box(26-r,22+i,3,1,gold[0])}
         band(24,37,13,gold)
       }else{
         pillar(21,8,7,33,copper);band(24,12,18,gold);oval(24,9,3,4,gold[0]);
         for(const u of [10,38]){
           line(u,14,u-7,28,wood[1]);line(u,14,u+7,28,wood[1]);
           oval(u,29,8,4);oval(u,29,7,3,gold[2]);box(u-7,27,15,2,cream)
         }
       }
     }else if(kind==='horn'||kind==='cylinder'){
       base(14);pillar(10,31,29,11,wood);band(24,30,16,copper);
       for(let j=0;j<14;j++){let r=2+floor(j*j/24);box(17+j,25-j-r,4,r*2+3);box(18+j,26-j-r,2,r*2,gold[1])}
       oval(33,14,8,12);oval(33,14,7,11,gold[0]);oval(34,14,6,9,copper[2]);oval(35,14,4,7,wood[3]);
       box(16,24,5,7,copper[1]);box(17,24,1,7,cream);if(kind==='cylinder'){pillar(8,24,20,7,slate);for(let u=12;u<27;u+=3)box(u,25,1,5,cream)}
       else box(21,35,6,4,gold[1])
     }else if(kind==='circuit'||kind==='bellows'){
       base(17,slate);pillar(8,16,33,25,copper);
       if(kind==='circuit'){
         box(11,19,27,17,teal[3]);for(let j=0;j<3;j++){let u=15+j*9;box(u,21,2,12,gold[1]);box(u-2,20+4*j,6,4,teal[0]);box(u-2,36,5,2,lamp)}
       }else{
         for(let j=0;j<7;j++){box(12,19+3*j,24,2,wood[3]);box(13,19+3*j,21,1,wood[0])}
         pillar(18,7,11,10,copper);band(23,6,8,gold)
       }
     }else if(kind==='rope'||kind==='shell'||kind==='stone'||kind==='flowers'){
       oval(24,42,18,4,'#15183177');
       if(kind==='rope'){
         for(let j=0;j<4;j++){oval(22,38-j*3,14,5,wood[3]);oval(22,37-j*3,13,4,wood[0]);oval(22,37-j*3,9,2,wood[2])}
         line(30,26,42,40,cream);line(30,27,42,41,wood[2]);box(14,28,4,12,red[2])
       }else if(kind==='shell'){
         oval(24,32,13,12);oval(24,31,12,11,stone[1]);
         for(let j=0;j<70;j++){const a=j*.19,r=j/6;let u=24+cos(a)*r,v=31+sin(a)*r;box(u,v,2,2,wood[2]);dot(u,v-1,cream)}
       }else if(kind==='stone'){
         oval(24,34,14,10);oval(24,33,13,9,slate[2]);oval(21,30,9,6,slate[1]);line(16,28,23,27,ice);
         for(let j=0;j<9;j++)box(16+j*2,35+sin(j)*2,2,2,teal[0])
       }else for(let j=0;j<8;j++){
         const u=10+4*j,v=28+(j*5%9);line(24,42,u,v,green[2]);oval(u,v,3,3,j%2?red[0]:cream);dot(u,v,gold[2])
       }
     }else if(kind==='basket'||kind==='sacks'||kind==='bag'){
       oval(24,42,16,3,wood[3]);
       if(kind==='basket'){
         oval(24,28,12,11);oval(24,28,10,9,wood[0]);oval(24,29,9,8,night);
         pillar(10,28,29,16,wood);band(24,27,16,p);
         for(let i=0;i<4;i++)for(let j=0;j<5;j++)box(12+j*5+i%2,31+i*3,4,2,i%2?p[1]:p[2])
       }else for(let u of kind==='bag'?[24]:[14,32,24]){
         let v=u===24?33:29;oval(u,v,10,12);oval(u,v,9,11,wood[1]);oval(u-3,v,5,10,wood[0]);pillar(u-6,v-18,12,9,wood);
         band(u,v-12,7,p);box(u-5,v-4,10,7,cream);line(u-5,v-4,u,v,wood[2]);line(u,v,u+4,v-4,wood[2]);box(u-1,v,3,2,red[2])
       }
     }else if(kind==='chest'||kind==='postbox'){
       if(kind==='postbox'){
         pillar(20,25,9,20,wood);oval(24,18,12,10);oval(24,18,11,9,p[1]);pillar(12,18,25,16,p);
         box(15,17,18,4);box(16,21,16,1,cream);box(19,25,10,5,cream);band(24,32,14,wood)
       }else{
         oval(24,29,16,9);oval(24,29,15,8,wood[1]);pillar(8,28,33,16,wood);
         for(let u of [12,32])pillar(u,23,5,20,gold);
         band(24,31,16,gold);pillar(21,31,7,8,gold);box(23,34,3,3)
       }
     }else if(kind==='arrow'||kind==='rail'||kind==='wire'){
       if(kind==='arrow'){
         pillar(21,10,7,35);flag(25,10,p);
         for(const d of [-1,1]){
           const v=21+d*5;pillar(10,v,29,9,wood);
           for(let i=0;i<5;i++)box(23+d*(13+i),v+i,4,9-i*2,wood[1]);
           line(16,v+4,30,v+4,cream);line(23+6*d,v+2,23+9*d,v+4,cream)
         }
       }else{
         for(let u of [8,34])pillar(u,kind==='rail'?23:10,6,35-(kind==='rail'?13:0));
         if(kind==='rail'){pillar(4,24,40,6);pillar(6,34,36,4);box(21,28,6,7,p[1])}
         else for(let j=0;j<2;j++)for(let i=0;i<=26;i++)box(11+i,12+7*j+sin(i*.12)*5,1,2,j?ink:copper[1])
       }
     }else if(kind==='runner'){
       for(let i=0;i<22;i++){
         const a=8+floor(i*.28);
         box(23-a,21+i,2*a+3,1);box(24-a,21+i,2*a+1,1,red[2]);
         for(const d of [-1,1])dot(24+d*(a-2),21+i,gold[1])
       }
       for(let j=-6;j<=6;j++)for(const d of [-1,1])dot(24+j,31+d*(6-abs(j)),cream);
       for(let j=11;j<39;j+=2)box(j,43,1,3,gold[1])
     }else if(kind==='tickets'){
       base(17,wood);for(let i=0;i<3;i++){const u=11+i*9,v=23+i%2*3;pillar(u,v,9,17,p);box(u+2,v+2,5,12,cream);box(u+2,v+5,5,1,wood[2]);box(u+3,v+9,3,3,red[2])}
     }else if(kind==='fox'||kind==='owl'){
       const q=kind==='fox'?copper:stone;
       oval(24,42,13,3,night);oval(24,35,9,9);oval(24,35,8,8,q[1]);
       if(kind==='fox'){oval(35,36,7,5,q[1]);oval(40,33,4,4,cream)}
       for(let u of [16,32]){pillar(u-2,15,5,12,q)}
       oval(24,27,12,9);oval(24,27,11,8,q[1]);
       for(let u of [19,29]){oval(u,28,4,4,cream);oval(u,28,2,3,ink);dot(u,27,ice)}
       box(22,31,4,2,ink)
     }else if(kind==='doorway'){
       arch(24,45,14,34,stone);pillar(15,21,19,24,p);band(24,18,10,copper);box(29,32,3,3,gold[0]);box(19,24,10,3,cream)
     }else if(kind==='tree'){
       oval(x,42,11,3,'#15183165');box(21,26,6,18);box(22,26,3,17,wood[2]);
       for(const [u,v,r] of [[0,28,16],[-10,26,9],[8,24,10],[0,16,12],[-5,11,7],[3,10,7]]){
         oval(x+u,v,r,r*.78);oval(x+u,v-1,r-1,r*.76,p[3]);oval(x+u-1,v-3,r-2,r*.65,p[2]);oval(x+u-3,v-5,r-4,r*.42,p[1]);
         for(let i=0;i<r;i+=2){box(x+u-r/2+i,v-r*.49+(i*7%5),2,1,p[0]);box(x+u-r/2+i,v+2+(i*7%6),2,2,p[3])}
       }
     }else if(kind==='spire'){wall(x,y,9,28);band(x,33,10,wood);door(x,45);roof(x,16,11,13,p);clock(x,24,6);flag(x,8,p)}
     // Half-timbered gable, alternating shingles and box planters.
     else if(kind==='hall'){
       wall(x,45,16,10);band(x,35,17,wood);roof(x,34,18,16,p);
       for(let row=0;row<5;row++){
         const v=22+row*3,r=3+row*3;
         for(let j=-r;j<=r;j+=4){
           box(x+j,v,2,1,j<0?p[0]:p[1]);dot(x+j-1,v+1,p[3])
         }
       }
       wall(35,26,2,11);band(35,15,3,wood);
       for(const dx of [-14,-6,6,14])box(x+dx,37,1,8,wood[3]);
       for(const dx of [-10,10]){
         box(x+dx-2,38,5,5,ink);box(x+dx-1,39,3,3,lamp);
         box(x+dx,39,1,3,wood[3]);box(x+dx-1,39,1,2,cream);
         box(x+dx-3,43,7,2,wood[3]);box(x+dx-2,43,5,1,green[1]);
         dot(x+dx-2,42,red[0]);dot(x+dx+1,42,gold[0])
       }
       door(x,45);roof(x,37,5,5,wood);slit(x,27);box(x-2,31,5,1,wood[0])
     }
     else if(kind==='gate'){arch(x,y,14,23);roof(x,22,17,11,p);flag(x,11,p)}
     else if(kind==='fir'){fir(x,y,17,p);fir(x-8,y-2,14,p);fir(x+8,y-4,13,p)}
     else if(kind==='skiff'){boat(24,37,17,p,true)}
     else if(kind==='mill'){wall(24,45,7,20,slate);mill(24,25)}
     else if(kind==='gear'){
       for(let i=0;i<12;i++){const a=i*PI/6;box(x+15*cos(a)-2,25+15*sin(a)-2,5,5,ink);box(x+15*cos(a)-1,25+15*sin(a)-1,3,3,copper[1])}
       for(const [r,col] of [[15,ink],[14,copper[0]],[13,copper[2]],[10,copper[3]],[9,night]])oval(x,25,r,r,col);
       for(let i=0;i<6;i++){const a=i*PI/3;line(x,25,x+10*cos(a),25+10*sin(a),gold[1]);line(x,26,x+10*cos(a),26+10*sin(a),copper[2])}
       oval(x,25,5,5,ink);oval(x,25,4,4,gold[1]);oval(x,25,2,2,slate[3]);dot(x-1,24,cream)
     }
     else if(kind==='lightTower'){
       wall(24,45,8,29);for(let y=21;y<39;y+=10){box(17,y,15,5,red[2]);box(17,y,8,5,red[1])}
       band(24,16,10,slate);wall(24,15,6,9,wood);box(19,7,10,7,lamp);box(20,8,5,5,cream);roof(24,6,8,5,red);door(24,45)
     }
     else if(kind==='chime'){
       arch(24,45,12,30,wood);roof(24,15,16,11,p);box(23,15,3,7,ink);dome(24,30,7,gold);band(24,31,9,gold);oval(24,35,2,2,gold[1])
     }
     else if(kind==='boots'){for(const x of [15,29]){wall(x,41,4,10,wood);box(x-4,38,14,6,ink);box(x-3,38,12,4,wood[1]);box(x-4,31,9,2,copper[0])}}
     else if(kind==='stall'){
       wall(x,y,15,6,wood);for(const u of [10,37])box(u,20,2,20,wood[2]);
       for(let i=0;i<8;i++){box(8+i*4,19,4,11,i%2?stone[1]:p[2]);box(8+i*4,20,4,6,i%2?cream:p[1]);box(8+i*4,29,4,2,ink)}
       for(let i=0;i<6;i++)oval(13+i*4,37,2,2,i%2?red[1]:gold[1])
     }else if(kind==='crate'){
       wall(24,44,12,22,wood);for(let i=0;i<5;i++)box(13+i*5,24,1,19,wood[3]);
       for(let i=0;i<3;i++){line(13,24+i,35,40+i,wood[i]);line(13,40+i,35,24+i,wood[i])}
       band(24,21,13,wood);band(24,42,13,wood)
     }
     else if(kind==='bed'){wall(24,44,13,21,wood);box(12,21,24,19,cream);box(13,27,22,13,p[2]);box(13,28,22,2,p[0]);box(16,22,16,3,stone[1])}
     else if(kind==='shelf'){wall(24,45,15,29,wood);for(let j=0;j<3;j++){box(11,18+8*j,27,7,ink);for(let i=0;i<8;i++)box(12+i*3,19+8*j+(i+j)%2,2,6-(i+j)%2,[copper,slate,p,green][(j*3+i)%4][1])}}
     else if(kind==='beacon'){box(22,22,4,22,wood[3]);box(23,22,1,22,wood[0]);wall(24,29,5,8,wood);box(21,22,6,6,lamp);box(22,22,3,5,cream);roof(24,21,7,6,p)}
     else {wall(x,y,12,12,wood);band(x,36,13,wood);box(16,29,10,6,cream);box(18,31,5,1,wood[3]);box(29,30,3,4,ink);dot(30,29,cream)}
     cache.set(id,art);return art
   }
   // Irregular grass at the base keeps the skyline anchored on any biome.
   oval(24,41,21,4,'#15163381');
   oval(23,40,19,3,broken?'#434466':'#325641');
   box(12,40,24,2,broken?slate[2]:'#808151');
   for(const x of [4,10,15,28,36,40]){
     const y=39+x%4;
     box(x,y,4,2,green[3]);box(x,y-1,2,2,green[2]);dot(x,y-1,green[0])
   }
   switch(id){
    case 'bay':
     fir(38,34,14);house(33,37,8,blue);
     wall(12,39,5,23);box(8,21,8,5,red[2]);box(8,21,5,5,red[1]);box(8,29,8,4,red[2]);box(8,29,5,4,red[1]);
     band(12,16,7,slate);wall(12,15,4,7,wood);box(9,10,6,5,lamp);box(10,10,2,4,cream);dot(10,11,ice);
     roof(12,8,5,5,red);dot(12,1,lamp);door(12,39);slit(12,24,false);
     house(25,42,7,blue);house(38,42,5,blue);break;
    case 'works':
     wall(33,35,3,23,wood);band(33,11,4,copper);oval(34,8,3,2,'#b5a1a6');oval(38,5,4,2,'#d9cbb8');
     house(35,40,7,copper,slate);wall(18,41,8,20,stone);roof(18,20,10,11,copper);door(18,41);
     band(18,31,9,wood);slit(13,35);slit(23,35);mill(18,19);break;
    case 'wood':
     fir(9,31,17);fir(38,31,21);
     for(const [x,b,r,p] of [[21,35,12,violet],[35,41,9,red],[12,43,9,copper]]){
       wall(x,b,4,r+2);door(x,b);
       dome(x,b-r-2,r,p);
       for(const [a,d] of [[-4,-4],[3,-5],[5,-2]])oval(x+a,b-r-2+d,a===-4?2:1,1,stone[0])
     }
     break;
    case 'rill':
     water(24,41,20);box(7,34,33,2,wood[3]);for(let x=9;x<41;x+=6)box(x,35,2,5,wood[2]);
     house(13,34,7,teal,wood);house(27,33,6,red);flag(27,19,teal);boat(35,42,10,stone,true);boat(12,44,8,teal);break;
    case 'abbey':
     for(const x of [10,37]){
       wall(x,39,4,22);slit(x,22);slit(x,29);band(x,18,5,wood);roof(x,17,5,10,violet);pin(x,7)
     }
     wall(23,34,8,15);roof(23,19,10,8,red);oval(23,22,4,4);oval(23,22,3,3,violet[1]);star(23,22);
     for(const x of [14,24,34])arch(x,42,3,12);
     break;
    case 'sky':
     fir(8,36,15,snow);fir(39,38,12,snow);wall(23,39,11,17,slate);dome(23,23,12,blue);
     for(let i=0;i<6;i++)line(22+i,18,36+i,7,[ink,gold[0],gold[1],gold[2],gold[3],ink][i]);
     line(36,5,43,10);line(36,6,43,11,teal[0]);star(14,8,ice);
     for(const x of [15,21,27,31])slit(x,28);
     band(23,35,13,slate);steps(23,38,6,4);break;
    case 'quay':
     water(24,41,21);wall(36,38,4,17,wood);roof(36,21,6,6,teal);slit(36,25);flag(36,15);
     boat(17,39,14,stone,true);boat(33,44,10,red);break;
    case 'city':
     for(const [x,y,r,p] of [[9,27,5,teal],[37,25,5,copper],[23,19,8,gold],[15,31,6,gold],[32,32,6,gold]]){
       wall(x,40,r,42-y,stone);dome(x,y,r,p);pin(x,y-r);slit(x,y+4,false)
     }
     arch(23,42,4,11);steps(23,42,5,2);break;
    case 'lane':
     for(const [x,y,w] of [[5,28,12],[28,27,13],[9,37,15],[29,38,10]]){
       box(x,y,w,6,night);box(x+1,y+1,w-2,4,broken?slate[2]:wood[3]);box(x,y,w-4,1,stone[1]);
       box(x,y+1,2,5,stone[2]);box(x+w-5,y+4,4,2,stone[1]);dot(x+2,y+4,cream)
     }
     wall(22,37,5,20,slate);band(22,30,6,slate);door(22,37);clock(22,17,7);
     line(25,11,22,15);line(22,15,25,17);line(25,17,22,22);
     for(let i=0;i<5;i++)box(17+i*2,10-i%3,2,3,slate[i%4]);
     for(const [x,y] of [[8,25],[32,24],[27,40],[11,35],[35,37],[17,41]]){
       box(x,y,3,3,slate[3]);box(x,y,2,1,stone[1]);dot(x,y+1,stone[2])
     }
     box(31,35,4,6,blue[3]);box(32,35,2,5,blue[1]);dot(33,39,lamp);break;
    case 'pilgrim':
     for(const x of [8,23,38])wall(x,38,2,15,wood);
     for(let i=0;i<6;i++){box(4+i*2,23-i,39-i*4,1,i%2?teal[2]:teal[1])}
     band(23,24,21,wood);clock(23,23,5);flag(23,17);
     for(const x of [10,35])slit(x,28);box(5,36,37,3);box(5,36,36,1,stone[0]);
     box(13,33,6,3,wood[3]);box(13,33,6,1,wood[0]);dot(15,34,wood[1]);
     box(30,31,4,5,red[3]);box(30,31,4,1,red[0]);dot(32,33,red[1]);
     for(let x=4;x<45;x+=5)box(x,39,2,5,wood[2]);
     for(const y of [39,42])box(3,y,42,1,slate[0]);break;
    case 'post':
     for(const x of [10,37]){wall(x,41,5,20,red);roof(x,21,6,8,red);slit(x,26);band(x,36,6,wood)}
     arch(23,43,8,18,wood);roof(23,23,11,7,red);flag(23,16);band(23,24,12,gold);
     for(const x of [15,31]){box(x,26,2,8,red[1]);dot(x,33,lamp)}break;
    case 'bridge':
     water(24,41,19);arch(24,41,13,17,slate);
     for(let x=6;x<=42;x+=6){box(x,19,3,4,slate[3]);box(x,19,3,1,stone[0])}
     for(const x of [7,40]){wall(x,41,4,15);slit(x,30);band(x,37,5,slate);pin(x,19)}
     for(let x=12;x<38;x+=4)box(x,20,4,1,wood[2]);
     break;
    case 'spindle':
     for(const x of [8,39]){wall(x,40,5,18,dark);roof(x,22,5,11,violet);slit(x,26);band(x,33,6,gold)}
     wall(23,41,10,26,slate);roof(23,15,11,13,dark);band(23,15,11,gold);
     clock(23,20,8);for(const x of [16,30])slit(x,30);arch(23,43,3,11,dark);steps(23,42,5,2);break;
    case 'saffra':
     oval(23,39,20,5,gold[2]);oval(23,38,19,4,gold[0]);water(24,39,13);
     wall(23,33,7,10);dome(23,23,8,teal);pin(23,15);door(23,33);
     palm(10,37,-1);palm(35,39,1);break;
    case 'wheel':
     wall(24,42,10,9,wood);band(24,38,14,gold);
     for(let i=0;i<16;i++){
       const a=i*PI/8,dx=cos(a),dy=sin(a);
       box(22+18*dx,21+18*dy,5,5);box(23+18*dx,22+18*dy,3,3,gold[2]);box(23+18*dx,22+18*dy,3,1,gold[0]);
       if(i%2)continue;
       line(25,24,25+15*dx,24+15*dy);line(24,23,24+15*dx,23+15*dy,gold[1])
     }
     for(let i=0;i<220;i++){
       const a=i*PI/110;
       for(let j=13;j<=17;j++)dot(24+j*cos(a),23+j*sin(a),[ink,gold[0],gold[1],gold[2],ink][j-13])
     }
     oval(24,23,6,6);oval(24,23,5,5,gold[1]);oval(24,23,4,4,teal[3]);star(24,23);break;
    case 'line':
     water(24,41,20);
     for(const [x,y,r] of [[15,17,3],[20,13,4],[27,9,5],[35,7,4]])oval(x,y,r,r-1,'#c7d0e5ce');
     wall(34,35,7,14,red);band(34,19,9,slate);slit(31,24);slit(37,24);
     wall(15,30,3,10,dark);band(15,19,4,wood);wall(18,36,10,9,dark);band(18,28,10,teal);
     for(const x of [12,23,34]){oval(x,37,5,5);oval(x,37,4,4,slate[1]);oval(x,37,3,3,night);dot(x,37,cream)}
     line(12,37,34,37,gold[1]);box(5,42,38,1,slate[1]);star(8,31);break;
    case 'ribs':
     for(const [x,h,r] of [[9,20,5],[18,31,6],[30,36,6],[38,24,5],[25,19,7]]){
       for(let j=0;j<=h;j++){
         const w=R(j*r/h),u=x+R(3*cos(j*PI/h)),y=40-h+j;
         box(u-w,y,w*2+1,1,snow[3]);box(u-w,y,w+1,1,snow[j<h*.42?0:1]);dot(u-w,y,ice);
         if(w>1)dot(u+1,y,snow[2])
       }
     }
     fir(9,41,12,snow);fir(39,43,12,snow);break;
    case 'ferry':
     water(24,41,21);arch(21,31,5,14,slate);band(21,14,11,teal);
     for(const x of [12,30]){box(x,10,2,6);star(x,10)}
     steps(21,27,6,8);boat(37,43,8,stone);break;
    case 'cliff':
     for(const x of [8,39]){
       wall(x,40,5,19,slate);band(x,24,6,green);fir(x,22,13)
     }
     for(const x of [11,24,37])arch(x,42,4,17);
     box(2,22,43,2,wood[3]);box(2,22,43,1,gold[0]);
     for(let x=3;x<46;x+=5)box(x,20,2,3,wood[2]);break;
    case 'wick':
    case 'watch':{
     const high=id==='watch',y=high?13:22;
     fir(9,40,14);fir(37,40,19);
     wall(22,41,8,41-y,stone);band(22,39,9,slate);band(22,y,10,gold);
     wall(22,y-1,5,5,high?teal:gold);roof(22,y-6,8,5,high?slate:green);
     star(22,y-4,high?teal[0]:cream);steps(22,41,5,3);break
    }
    case 'archive':
     wall(24,40,15,18,dark);roof(24,21,17,11,slate);band(24,19,18,gold);pin(24,10);
     for(const x of [8,14,34,40]){wall(x,40,2,18,slate);band(x,38,3,gold);band(x,22,3,stone)}
     for(const [r,k] of [[10,ink],[9,gold[1]],[8,gold[3]],[7,dark[2]],[5,teal[1]],[4,night]])oval(24,30,r,r,k);
     for(const s of [-1,1])for(const t of [-1,1])dot(24+6*s,30+6*t,cream);
     star(24,30,teal[0]);steps(24,40,8,3);break
   }
   if(broken){
     c.globalCompositeOperation='source-atop';
     box(0,0,48,48,'#37348224');
     c.globalCompositeOperation='source-over';
     if(['bay','city','rill','quay','line'].includes(id)){
       // Flood line above the old steps. The packet is wedged on a roof.
       for(let j=0;j<6;j++){
         const x=2+(j*7)%5;
         box(x,37+j,44-2*x,1,teal[3-j%2]);box(x+3*j,37+j,6,1,j%2?teal[1]:blue[1])
       }
       if(id!=='city'){
         c.save();c.translate(35,42);c.rotate(.31);boat(0,0,9,stone,false);c.restore()
       }else{
         line(9,17,13,29,ink);line(13,29,8,36,ink);line(13,29,18,31,ink)
       }
     }
     if(['works','lane','bridge','post','sky'].includes(id)){
       // Torn return wall with rafters and bricks strewn over the approach.
       c.clearRect(31,0,17,25);c.clearRect(38,23,10,8);
       line(29,25,34,17,wood[3]);line(32,26,42,22,ink);line(31,27,43,23,wood[1]);
       for(let j=0;j<12;j++){
         const x=25+j*7%18,y=36+j*5%8;
         box(x,y,4,3,ink);box(x,y,3,2,stone[j%3])
       }
       if(id==='post'){box(18,32,10,7,night);line(17,32,28,39,wood[0]);line(17,39,28,32,wood[1])}
     }
     if(['wood','pilgrim','abbey','lane'].includes(id)){
       for(const x of [10,24]){
         for(let j=0;j<10;j++){
           box(x-j,33+j,j*2+1,1,wood[3]);box(x-j+1,34+j,j*2,1,stone[1]);
           box(x-j+1,34+j,j,1,cream);if(j>4)box(x-2,34+j,4,1,ink)
         }
       }
       flag(10,33,teal)
     }
   }
   cache.set(id,art);return art
 }
};
