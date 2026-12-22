// The two shop counters cover the lower forty rows. Keep fingers and
// moving tools above that edge. The two neighbors use the full cell.
'use strict';
const {sin,cos,R,colors,ink,wool,gold,sea,plum,red,blue,leather,pale,umber,brass,
  box,dot,oval,line,pin,lock,hand,sleeve,boots,face,bake}=require('./townsfolk.cjs');
const {abs}=Math;
const steel=colors('281e3a 393152 5c5877 8f8b9c c3baba eadcce fff4dc');
const copper=colors('2d132a 5f1d2b 91292a ba4529 e56732 fc9141 ffc371');
const indigo=colors('1c102f 27143e 412754 593961 845c80 b37e8d e2b3a0');
const bottle=colors('14252c 1c3b3d 1d5b4c 34805e 62a96d a8d385 f6e696');
const cream=colors('683740 945e54 b6835e d79f6c eec78b ffedb9 fff6dd');
const blackberry=colors('25122c 491a3a 6e2046 9a3357 c94d5b f48673 ffd3a2');
function coat(y,base,w,p,flare=0){
 for(let j=y;j<=base;j++){
   const r=w+R(flare*(j-y)/(base-y)),q=32-r;
   box(q,j,2*r+1,1,p[0]);
   if(j===base)continue;
   box(q+1,j,2*r-1,1,p[1]);box(q+2,j,2*r-4,1,p[2]);box(q+3,j,r+2,1,p[3]);
   box(q+4,j,3,1,p[4]);box(31+r-4,j,1,1,p[3]);
   if(j===base-2)box(q+2,j,2*r-3,1,p[4]);
 }
}
function trousers(p){
 for(const d of [-1,1]){
   const x=32+6*d;
   box(x-5,57,11,22,p[0]);box(x-4,58,9,18,p[2]);box(x-3,58,4,17,p[3]);
   line(x-4,69,x,71,1,p[1]);line(x-2,66,x+2,67,1,p[4]);
 }
 boots(32,leather)
}
function belt(y,n=11){
 box(32-n,y,2*n+1,5,leather[0]);box(33-n,y+1,2*n-1,2,leather[2]);
 box(33-n,y+1,n,1,leather[4]);
 box(28,y-1,8,6,gold[0]);box(29,y,6,4,gold[3]);box(30,y+1,4,2,leather[0]);
 box(29,y,5,1,gold[5]);box(32,y+1,2,1,gold[4]);dot(29,y,gold[6])
}
function glint(x,y,t,p=wool){
 if(t<0||t>4)return;
 const r=3-abs(2-t);
 box(x-r,y,2*r+1,1,p[5]);box(x,y-r,1,2*r+1,p[5]);dot(x,y,p[6])
}
function kitHead(x,y,t,i){
 // Hair swept up under a faded head wrap and salt stained brass goggles.
 const swing=R(1.6*sin(t*2));
 oval(x,y-4,14,14,copper[0]);
 for(const d of [-1,1]){
   for(const [u,v,r] of [[10,-9,6],[14,-6,5],[14,0,4],[13,3,4],[12,7,4]]){
     lock(x+u*d,y+v,r,copper)
   }
 }
 for(let j=0;j<5;j++)lock(x+15+R(j*.8)+R(1.4*sin(t+j*.7)),y+4+j*4,4,copper);
 box(x+16+swing,y+21,6,2,red[4]);pin(x+19+swing,y+21);
 face(x,y,umber,{freckles:true,lashes:true,blink:i===18,smile:i<6||i>28,look:i<12?0:1});
 for(const d of [-1,1]){
   lock(x+10*d,y-6,4,copper);
   line(x+d*10,y-6,x+d*11,y+1,2,copper[1]);
   line(x+d*9,y-6,x+d*10,y,1,copper[4]);
   oval(x+11*d,y+2,1,2,umber[4]);
   oval(x+12*d,y+5,2,3,gold[2]);oval(x+12*d,y+5,1,2,copper[1]);
   line(x+10*d,y+4,x+11*d,y+7,1,gold[5]);dot(x+10*d,y+5,gold[6])
 }
 // Asymmetric loose ends and a white stitched edge.
 line(x-10,y-10,x-21,y-14+swing,4,red[1]);line(x-10,y-10,x-21,y-14+swing,2,red[4]);
 line(x-13,y-8,x-21,y-6-swing,3,red[1]);line(x-13,y-8,x-21,y-6-swing,1,red[5]);
 for(let u=-14;u<=14;u++){
   const v=y-16+R(u*u*.032);
   box(x+u,v,1,6,red[1]);box(x+u,v+1,1,3,red[3]);dot(x+u,v+2,red[4]);
   if(u%3===0)dot(x+u,v+4,wool[5])
 }
 for(const [u,v,r] of [[-6,-9,4],[0,-10,5],[4,-10,4]])lock(x+u,y+v,r,copper);
 line(x+7,y-10,x+4,y-5,2,copper[2]);line(x+6,y-10,x+4,y-6,1,copper[5]);
 box(x-15,y-15,30,4,leather[0]);box(x-14,y-14,29,1,gold[4]);
 for(const d of [-1,1]){
   const a=x+6*d,b=y-14;
   oval(a,b,6,5,ink);oval(a,b,5,4,gold[3]);oval(a,b-1,4,3,gold[5]);oval(a,b,4,3,sea[1]);
   oval(a,b,3,2,sea[3]);line(a-3,b,a-1,b-2,1,sea[5]);dot(a-2,b-1,sea[6]);dot(a+2,b+1,sea[4])
 }
 pin(x,y-14);glint(x+3,y-17,i-4)
}
function kit(i,t){
 const x=32+R(1.3*sin(t)),y=26+R(1.2*sin(t*2-.7)),cx=30+R(1.4*sin(t)),cy=47+R(.75*sin(2*t));
 trousers(blue);coat(34,63,11,blue);belt(57,12);
 for(const d of [-1,1]){
   line(32+9*d,33,32+3*d,56,4,leather[1]);line(32+9*d,33,32+3*d,56,2,leather[4]);
   pin(32+9*d,37)
 }
 // A looped rope and diver's knife on the belt.
 for(let j=0;j<3;j++){
   oval(40+j,66+j,4,7,brass[1]);oval(40+j,66+j,3,6,brass[4]);oval(40+j,66+j,2,5,blue[1])
 }
 box(39,60,5,4,leather[2]);pin(41,61);
 line(23,60,20,70,3,steel[1]);line(23,60,20,69,1,steel[4]);box(21,60,6,3,leather[1]);
 kitHead(x,y,t,i);
 // The clamp stays in her left hand. The screwdriver rotates around the
 // same single screw, then lifts clear as the needle swings back north.
 const lift=i<7||i>25?R(2.4+2.2*cos(t)):0;
 const dx=cx+6,dy=cy-3-lift;
 const hx=dx+12+R(1.2*cos(t*4)),hy=dy-1+R(2*sin(t*3));
 sleeve(20,y+14,14,49,cx-8,cy+2,blue);sleeve(45,y+14,52,49,hx,hy,blue);
 oval(cx,cy,9,8,ink);oval(cx,cy,8,7,gold[2]);oval(cx,cy-1,7,6,gold[5]);
 oval(cx,cy-1,6,5,sea[1]);oval(cx,cy-1,5,4,sea[3]);oval(cx-1,cy-2,3,2,sea[4]);
 for(const [u,v] of [[0,-5],[5,-1],[0,3],[-5,-1]])dot(cx+u,cy+v,wool[6]);
 const a=R(3*sin(t*3)*.7+1),b=R(3*cos(t*3));
 line(cx-a,cy-1-b,cx,cy-1,1,wool[6]);line(cx,cy-1,cx+a,cy-1+b,2,red[3]);
 dot(cx,cy-1,gold[6]);hand(cx-8,cy+2,umber,-1);
 line(dx,dy,hx,hy,2,ink);line(dx,dy,hx,hy,1,steel[5]);
 line(hx-5,hy,hx+4,hy-2,3,gold[1]);line(hx-5,hy,hx+4,hy-2,1,gold[4]);
 hand(hx,hy,umber);glint(cx+5,cy-4,i-23,gold)
}
function ivoHead(x,y,i,t){
 oval(x,y-4,13,11,steel[1]);oval(x,y-3,12,11,pale[3]);oval(x-1,y-4,10,9,pale[5]);
 for(const d of [-1,1]){
   for(let j=0;j<=4;j++)lock(x+(11+R(2*sin(j*.83)))*d,y-9+j*3,j===2?4:3,steel);
   line(x+11*d,y-2,x+10*d,y+3,2,steel[2]);line(x+11*d,y-1,x+10*d,y+2,1,steel[4])
 }
 face(x,y,pale,{blink:i===10,smile:i>22&&i<30,look:i>11&&i<19?-1:0});
 for(let j=0;j<4;j++){
   line(x-10+j,y-9-j,x+2+j,y-11-j,1,steel[2+j]);
   line(x+1+j,y-11-j,x+6+j,y-9-j,1,steel[2+j])
 }
 for(const d of [-1,1]){
   const a=x+5*d,b=y+2;
   line(a-3,y-4,a+2,y-5,2,steel[2]);line(a-3,y-5,a+2,y-5,1,steel[5]);
   // Half moon glasses sit below the eyes. He reads over the rims.
   box(a-4,b,9,1,gold[1]);
   box(a-3,b+1,7,1,steel[3]);box(a-2,b+2,5,1,steel[5]);
   dot(a-3,b+1,gold[1]);dot(a+3,b+1,gold[1]);box(a-2,b+3,5,1,gold[1]);
   dot(a-2,b+1,wool[6]);dot(a-1,b+2,wool[6]);
   line(x+9*d,y+2,x+12*d,y-1,1,gold[2]);
 }
 box(x-1,y+1,3,1,gold[2]);dot(x,y+2,pale[6]);
 const end=x+13+R(.95*cos(t));
 line(x+12,y,end,y+7,1,gold[4]);line(end,y+7,x+9,y+13,1,gold[5]);pin(end,y+7);
 glint(x-7,y+3,i-20);
}
function ivo(i,t){
 const x=32+R(.8*sin(t)),y=23+R(1.1*cos(t*2));
 trousers(indigo);coat(31,68,11,plum,1);
 for(const d of [-1,1]){
   line(30+10*d,31,30,44,4,cream[2]);line(30+10*d,31,30,44,2,cream[5]);
   line(32+10*d,34,32+2*d,45,1,gold[4]);
   line(32+10*d,61,32+3*d,66,1,gold[4]);
   oval(32+3*d,y+11,4,2,bottle[1]);box(31+3*d,y+10,2,2,bottle[4])
 }
 pin(32,y+11);
 for(let j=0;j<4;j++)pin(32,45+j*6,brass);
 for(let u=0;u<10;u++)dot(33+u,58+R(3*sin(.35*u)),gold[5]);pin(41,58);
 ivoHead(x,y,i,t);
 const page=R(1.1*cos(t)),turn=i>=22?R(4*sin((i-22)*.314)):0;
 const px=26+page,py=43-turn;
 const fx=px+6+R(4*sin(t)),fy=46+R(1.5*cos(t*2));
 const hx=fx+8+R(.96*cos(t*3)),hy=fy-2-turn;
 sleeve(20,39,15,49,px-4,py+5,wool);sleeve(44,38,49,49,hx,hy,wool);
 for(let j=0;j<15;j++){
   const u=px-2+j,v=py+R((14-j)*turn*.07);
   box(u,v,1,12,cream[1]);box(u,v+1,1,10,cream[5]);
   if(j>1&&j<12){
     dot(u,v+3,indigo[2]);if(j!==7)dot(u,v+6,indigo[4])
   }
 }
 hand(px-3,py+6,pale,-1);
 const qx=hx+10+R(2*sin(2*t)),qy=hy-14+R(1.8*sin(3*t));
 line(fx,fy,hx,hy,1,ink);line(fx+1,fy-1,hx,hy,1,gold[3]);
 for(let j=0;j<13;j++){
   const u=hx+R((qx-hx)*j/12),v=hy+R((qy-hy)*j/12);
   const w=R(3.5*sin(j*.26));
   line(u-w,v-1,u+w,v+1,2,blue[1]);line(u-w,v-1,u+w,v+1,1,wool[j===8?2:5])
 }
 line(hx,hy,qx,qy,1,cream[3]);line(qx-3,qy+3,qx,qy,1,wool[6]);
 hand(hx,hy,pale);
}
function cobblerHead(x,y,i,t){
 // The same swept fringe as Venn. Gray strands catch on the highest curls.
 oval(x,y-1,14,12,indigo[0]);
 for(const d of [-1,1]){
   for(let j=0;j<4;j++){
     const u=x+d*(10+R(2*sin(j*.9))),v=y-7+j*4;
     lock(u,v,4,j>1?steel:indigo);
     line(u+d*2,v-2,u+d*3,v+2,1,steel[3])
   }
 }
 face(x,y,pale,{smile:i<6||i>28,blink:i===21,look:i>12&&i<19?1:0});
 for(const d of [-1,1]){
   const e=x+d*5;
   line(x+d*2,y-3,x+d*7,y-5,2,indigo[0]);
   line(x+d*3,y-4,x+d*7,y-5,1,steel[3]);
   dot(x+d*8,y,leather[2]);dot(x+d*9,y-1,pale[1]);dot(x+d*8,y+1,pale[3]);
   for(let j=0;j<4;j++){
     dot(e+d*(4-j),y+4+j,pale[2]);dot(e+d*(3-j),y+5+j,indigo[3]);
     dot(e+d*(4-j),y+5+j,steel[4])
   }
   oval(x+d*11,y+2,1,2,pale[3]);dot(x+d*11,y+1,pale[5])
 }
 for(const [u,v,r] of [[-10,-10,5],[-5,-13,5],[0,-14,5],[6,-12,5],[10,-9,5]])lock(x+u,y+v,r,indigo);
 for(let j=0;j<4;j++){
   const u=x+6-4*j,v=y-17+j;
   const a=u+7+R(sin(t+.8*j)),b=v+9;
   line(u-3,v+3,u,v,3,indigo[1]);line(u,v,a,b,3,indigo[1]);
   line(u-4,v+3,u,v,1,steel[3]);line(u,v,a,b-1,1,indigo[4]);
   line(u+2,v+2,a-1,b-2,1,steel[4-j%2])
 }
 line(x-8,y-10,x-15,y-6,2,indigo[2]);line(x-11,y-9,x-15,y-7,1,steel[4]);
 line(x+8,y-12,x+5,y-6,2,indigo[2]);line(x+9,y-11,x+6,y-7,1,steel[3]);
 for(let u=-2;u<=2;u++){dot(x+u,y+7,indigo[3]);dot(x+u,y+8,u%2?steel[4]:steel[2])}
}
function cobbler(i,t){
 const x=32+R(.9*cos(t)),y=25+R(1.25*sin(t*2));
 trousers(blue);coat(34,62,12,blue);coat(38,73,9,leather,3);
 belt(60,11);
 for(const d of [-1,1]){
   line(31+d*10,34,31+d*6,44,4,leather[0]);line(31+d*10,34,31+d*6,44,2,leather[4]);
   pin(32+d*7,42);
   for(let j=0;j<5;j++)dot(32+d*10,64+j*2,cream[3])
 }
 // Waxed awls tucked in the apron.
 for(const [k,b] of [[23,54],[27,57]]){
   line(k+1,66,k,b,1,steel[4]);box(k-1,b-2,3,6,leather[1]);box(k-1,b-1,2,4,leather[4]);box(k-1,b+3,3,1,gold[5])
 }
 box(22,64,9,5,leather[1]);box(23,64,7,1,leather[5]);
 for(let j=0;j<22;j++){
   const u=21+R(1.2*sin(.32*j+t))-(j>>2),v=y+6+j;
   box(u-3,v,7,1,red[1]);box(u-2,v,5,1,red[3]);dot(u-1,v,red[4])
 }
 // Folds in the same family red as Venn's cloak.
 for(let u=-12;u<=12;u++){
   const v=y+5+R(.25*(12-abs(u)));
   box(x+u,v,1,7,red[0]);box(x+u,v+1,1,5,red[2]);dot(x+u,v+2,red[4]);dot(x+u,v+4,red[3]);
   if(u<3)dot(x+u,v+1,red[5])
 }
 pin(x+10,y+9,gold);
 cobblerHead(x,y,i,t);
 // One stitch, pull the waxed thread taut and return the needle to the toe.
 const lift=(1-cos(t*2))*.5,bob=R(cos(t)),bx=30+bob,by=54+R(.9*sin(t*2));
 const hx=40+R(11*lift),hy=by+3-R(10*lift),tx=bx+5,ty=by+2;
 sleeve(20,43,14,59,bx-7,by+2,blue);sleeve(45,43,50,60,hx,hy,blue);
 const sole=[3,3,3,2,2,2,2,5,8,10,11,11,11,11,11];
 // The shaft is narrower than the lasting board.
 for(const [j,b] of sole.entries()){
   const yy=by-8+j;
   const lo=bx+(j>=3&&j<10?-8:-9),hi=bx+b;
   box(lo,yy,hi-lo+1,1,ink);
   if(j===0||j===14)continue;
   box(lo+1,yy,hi-lo-1,1,leather[1]);
   if(j===12){box(lo+1,yy,hi-lo-1,1,brass[4]);continue}
   if(j===13)continue;
   box(lo+2,yy,hi-lo-4,1,leather[3]);box(lo+2,yy,4,1,leather[4]);
   if(j<3)box(lo+1,yy,hi-lo-2,1,brass[4])
 }
 for(let j=0;j<3;j++){
   box(bx-3,by-4+j*2,4,1,brass[5]);dot(bx-4,by-4+j*2,leather[0])
 }
 line(bx+4,by+1,bx+8,by+2,1,leather[5]);box(bx+6,by+2,3,1,gold[5]);
 hand(bx-8,by+1,pale,-1);
 for(let j=0;j<=hx-tx;j++){
   const u=j/(hx-tx);
   dot(tx+j,ty+R((hy-ty)*u+(1-lift)*17*u*(1-u)),cream[5])
 }
 line(hx-4,hy+2,hx+2,hy-5,1,steel[5]);hand(hx,hy,pale);glint(hx+2,hy-5,i-7)
}
function neighborHead(x,y,t,i){
 const swing=R(sin(t*2)),lean=R(1.3*cos(t));
 // Low bun, quilted ribbon and two curls in front.
 lock(x+6+lean,y-14,7,steel);lock(x+12+lean,y-12,5,steel);
 box(x+1,y-13,13,3,bottle[2]);box(x+1,y-12,12,1,bottle[4]);pin(x+8,y-12);
 oval(x,y-1,15,14,steel[1]);
 for(const d of [-1,1]){
   for(let j=0;j<5;j++)lock(x+d*(10+R(3*sin(.85*j))),y-9+j*4,4,steel);
 }
 oval(x,y+3,12,8,pale[3]);oval(x,y+3,11,7,pale[4]);
 face(x,y,pale,{lashes:true,smile:i<14||i>26,blink:i===21,look:i>22?-1:0});
 for(const d of [-1,1]){
   for(let j=0;j<4;j++)lock(x+d*(2+j*3),y-11+R(.5*j*j),j===3?4:5,steel);
   line(x+2*d,y-11,x+d*9,y-7,2,steel[3]);line(x+3*d,y-12,x+d*8,y-9,1,steel[5]);
   lock(x+12*d,y-3,3,steel);
   line(x+12*d,y-1,x+13*d,y+3,1,steel[4]);
   oval(x+11*d,y+2,1,2,pale[3]);pin(x+12*d+swing,y+5);
   box(x+d*8-1,y+4,3,1,red[5]);dot(x+d*7,y+3,pale[5])
 }
 dot(x-2,y+8,pale[3]);box(x-1,y+9,3,1,pale[5])
}
function loaf(cx,cy,len,d){
 for(let j=0;j<len;j++){
   const x=cx+d*R(.29*j),y=cy-j;
   const w=Math.min(4,len-j+1,2+j);
   box(x-w,y,2*w+1,1,gold[0]);box(x-w+1,y,2*w-1,1,gold[2]);
   box(x-w+1,y,w,1,gold[3]);box(x-w+2,y,2,1,gold[4]);
   if(j%4===0&&w>3)line(x-2,y+1,x+1,y-1,1,cream[5]);
   if(j===len-2)box(x-1,y,3,1,cream[4])
 }
}
function fenn(i,t){
 const x=32+R(sin(t)),y=27+R(.8*cos(t*2)),hip=R(1.1*sin(t));
 boots(32,leather);coat(36,79,12,bottle,7);
 coat(38,73,8,cream,5);
 for(const d of [-1,1]){
   for(let j=0;j<11;j++){
     const a=32+d*(10+R(.6*j)),b=41+3*j;
     oval(a,b,2,2,cream[2]);oval(a,b-1,2,1,cream[5]);dot(a,b,cream[6])
   }
   for(let j=0;j<3;j++){
     const a=32+j*5*d;
     box(a-1,68,3,1,blackberry[3]);box(a,67,1,3,blackberry[4]);dot(a,68,gold[4])
   }
   line(31+d*12,y+7,31,y+14,4,blackberry[1]);line(31+d*12,y+7,31,y+14,2,blackberry[4]);
   oval(32+d*4,y+15,4,3,blackberry[2]);line(32+d*3,y+14,32+d*6,y+13,1,blackberry[5])
 }
 pin(32,y+15);neighborHead(x,y,t,i);
 const a=32+hip,b=55+R(cos(2*t));
 sleeve(19,43,11,55,a-12,b+1,bottle);sleeve(45,43,53,55,a+12,b+1,bottle);
 // Braided handle, gingham lining and an armful of fresh rolls.
 for(let u=-13;u<=13;u++){
   const v=b-12+R(u*u*.06);
   box(a+u,v,1,4,brass[1]);dot(a+u,v+1,brass[4]);dot(a+u,v+2,u%2?brass[5]:brass[3])
 }
 loaf(a-7,b,12,-1);loaf(a+6,b,11,1);loaf(a+1,b,8,0);
 for(let j=0;j<11;j++){
   const w=14-R(.29*j);
   box(a-w,b-3+j,2*w+1,1,leather[0]);
   if(j===10)continue;
   box(a-w+1,b-3+j,2*w-1,1,j%3===1?leather[2]:leather[3]);
   for(let u=-w+2;u<w-1;u++)if((u+(j%3===0?0:2))%4===0)dot(a+u,b-3+j,gold[j>6?2:4])
 }
 box(a-13,b-3,26,1,cream[5]);
 for(let u=-12;u<=12;u+=3)box(a+u,b-3,2,1,red[4]);
 for(let j=0;j<4;j++)box(a-9+j,b-2+j,8-j*2,1,j%2?wool[5]:red[4]);
 hand(a-12,b+1,pale,-1);hand(a+12,b+1,pale)
}
bake('merchants',[kit,ivo,cobbler,fenn]);
