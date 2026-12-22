// Two passengers on the landing, south-facing on the 64 x 96 field grid.
// Teo pulls the towel close. Bryn turns a flower between her fingers.
'use strict';
const {sin,cos,R,ink,wool,gold,sea,plum,red,blue,leather,pale,umber,brass,
  box,dot,oval,line,pin,lock,hand,sleeve,boots,face,bake}=require('./townsfolk.cjs');
function teo(i,t){
 const wind=R(.72*sin(t)),bob=R(.74*sin(2*t)),tuck=R(1.2*cos(t*2));
 const x=32+wind,y=46+bob;
 for(const d of [-1,1]){
   const px=32+5*d;
   box(px-4,67,9,15,blue[0]);box(px-3,68,7,12,blue[2]);box(px-2,68,3,11,blue[3]);
   box(px-4,77,9,4,blue[1]);box(px-3,77,7,2,blue[4]);box(px-3,78,4,1,blue[5])
 }
 boots(32,leather,true);
 box(22,57,21,15,blue[0]);box(23,57,18,14,blue[3]);
 for(let j=0;j<3;j++){box(24,61+4*j,16,2,wool[4]);box(27,61+4*j,7,1,wool[6])}
 // Tansy's towel is long enough to cover his elbows. Each end slips an
 // extra pixel as he tugs it closed, while his boots stay put.
 for(const d of [-1,1]){
   for(let j=0;j<19;j++){
     const a=32+d*(7+R(3*sin(j*.17))+tuck)+R(d*j*.13),b=j+y+7;
     box(a-5,b,11,1,wool[0]);box(a-4,b,9,1,wool[2]);
     box(a-3,b,6,1,wool[4]);box(a-3,b,3,1,wool[5]);
     if(j>13&&j<17)box(a-4,b,8,1,sea[j===15?5:3]);
     if(j===18)for(let k=-3;k<5;k+=2)box(a+k,b,1,2,wool[5])
   }
   line(32+d*8,y+7,30+d*4,y+16,4,wool[3]);
   line(32+d*7,y+7,30+d*4,y+14,2,wool[6]);
   line(32+d*12,y+19,30+d*(6+tuck),y+14+tuck,5,wool[2]);
   line(32+d*12,y+18,30+d*(6+tuck),y+14+tuck,4,wool[5]);
   line(32+d*12,y+17,31+d*(6+tuck),y+14+tuck,2,wool[6]);
   hand(32+d*(6+tuck),y+15+tuck,pale,d)
 }
 oval(x,y-2,13,12,leather[1]);
 face(x,y,pale,{blink:i===14,smile:i<9||i>24,look:i>17&&i<21?1:0,freckles:true});
 for(const d of [-1,1]){
   oval(x+d*11,y,1,2,pale[3]);dot(x+d*11,y-1,pale[5]);
   lock(x+10*d,y-5,4,brass)
 }
 // Wet, uneven fringe. Keep the cropped lock off his eyes.
 for(const [u,v,s] of [[-8,-9,5],[-4,-11,5],[2,-10,5],[6,-10,5],[10,-8,4],[4,-8,4],[-5,-9,4],[-1,-9,5]]){
   lock(x+u,y+v,s,brass)
 }
 line(x-6,y-14,x+1,y-8,2,brass[3]);line(x-4,y-14,x+2,y-9,1,brass[5]);
 line(x+1,y-11,x+4,y-5,1,brass[4]);line(x+5,y-10,x+4,y-6,1,brass[3]);
 dot(x-10,y+4,blue[5]);dot(x-10,y+3,wool[5])
}
function bryn(i,t){
 const swing=R(.83*cos(t)),breath=R(.7*sin(2*t)),f=R(2*sin(t+.5)),x=32+swing,y=28+breath;
 boots(32,leather);
 for(let j=0;j<39;j++){
   const w=9+R(6*j/38),v=39+j;
   box(32-w,v,2*w+1,1,plum[0]);box(33-w,v,2*w-1,1,plum[2]);
   box(34-w,v,w+4,1,plum[3]);box(36-w,v,2,1,plum[4]);
   box(30,v,2,1,plum[2]);box(39+R(j/12),v,2,1,plum[1]);
   if(j===33||j===36)box(33-w,v,w*2-1,1,gold[j===33?3:5])
 }
 // Paper apron in the same family red as Tansy's scarf.
 for(let j=0;j<27;j++){
   const w=7+R(3*j/26);
   box(32-w,44+j,2*w+1,1,red[0]);box(33-w,44+j,2*w-1,1,red[2]);
   box(33-w,44+j,w,1,red[3]);box(36-w,44+j,2,1,red[4])
 }
 for(let j=0;j<3;j++){
   const a=27+5*j,b=67;
   box(a-1,b-1,3,1,gold[5]);dot(a,b-2,gold[4]);dot(a,b,gold[5])
 }
 // Her mother's scissors sit in a loop of leather on the sash.
 line(40,58,42,67,1,wool[0]);line(44,58,42,66,1,wool[4]);line(41,59,43,66,1,wool[5]);
 for(const a of [40,44]){
   oval(a,58,2,2,gold[1]);oval(a,58,1,1,gold[4]);dot(a,58,plum[1])
 }
 box(39,61,6,1,leather[1]);box(39,62,6,1,leather[4]);
 box(23,55,19,4,leather[1]);box(24,55,17,1,leather[4]);pin(32,56);
 for(const d of [-1,1]){
   const a=32+d*8;
   line(a,y+10,a-d*10,y+16,4,wool[1]);line(a,y+10,a-d*10,y+16,2,wool[5]);
   sleeve(32+d*11,y+14,32+d*14,53,32+d*6,51+breath,plum)
 }
 oval(x,y-2,15,14,leather[1]);
 for(let j=0;j<6;j++){
   lock(x+12+R(sin(j*1.2+t)*1.7),y+j*4,4,leather);
   lock(x+14+R(sin(j*1.2+t)*1.7),y+2+j*4,3,leather)
 }
 box(x+12,y+20,6,2,red[3]);pin(x+14,y+21);
 face(x,y,umber,{blink:i===21,smile:i<11||i>24,lashes:true,freckles:true,look:i<7?-1:0});
 for(const d of [-1,1]){
   const a=x+d*11;
   lock(a,y-5,4,leather);lock(a+d*2,y,3,leather);
   line(a,y+1,a,y+5,1,gold[4]);pin(a,y+6);
   for(let j=0;j<4;j++)lock(x+d*(1+3*j),y-12+R(j*j*.47),5,leather)
 }
 for(let j=-13;j<=13;j++){
   const v=y-16+R(j*j*.037);
   box(x+j,v,1,3,red[1]);dot(x+j,v,red[4]);dot(x+j,v+1,red[3]);
   if(j%4===0)dot(x+j,v+1,gold[5])
 }
 pin(x+10,y-11);pin(x+13,y-9);
 // One white flower, creased paper petals opening around a brass stamper.
 const fx=24+f,fy=43+R(1.7*cos(t));
 line(fx,fy,33+f,55,2,sea[1]);line(fx,fy,32+f,53,1,sea[5]);
 for(let j=0;j<5;j++){
   const r=j*1.2566+.08*f,a=fx+R(4*sin(r)),b=fy-R(4*cos(r));
   oval(a,b,3,3,wool[0]);oval(a,b,2,2,wool[4]);line(fx,fy,a,b,2,wool[6]);
   line(a,b,a-1,b-1,1,wool[6])
 }
 pin(fx,fy);
 hand(28+f,52+breath,umber);hand(36+f,53+breath,umber,-1)
}
bake('landing',[teo,bryn]);
