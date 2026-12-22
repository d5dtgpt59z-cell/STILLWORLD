// The luthier at Cantor Abbey. The top 56 rows compose the counter view.
// Both hands are placed by the instrument so they always meet the strings.
'use strict';
const {sin,cos,R,ink,wool,gold,sea,blue,leather,pale,brass,
  box,dot,oval,line,pin,lock,hand,sleeve,boots,face,bake}=require('./townsfolk.cjs');
function curls(x,y,t){
 oval(x,y-3,16,13,leather[0]);
 for(const d of [-1,1]){
   const k=R(.7*sin(2*t+.8*d));
   for(const [u,v,r] of [[8,-9,7],[12,-8,6],[15,-5,5],[16,-1,5],[15,3,6],[14,7,6],[11,10,5]]){
     lock(x+d*u+k,y+v,r,brass)
   }
   lock(x+d*16+k,y+1,4,leather);lock(x+d*15+k,y+6,4,leather);
   lock(x+d*17+k,y+9,4,brass);
 }
}
function band(x,y){
 for(const d of [-1,1]){
   for(const [u,v,s] of [[3,-10,5],[8,-9,5],[11,-6,4],[12,-2,3]])lock(x+u*d,y+v,s,brass);
   oval(x+11*d,y+2,1,2,pale[3]);line(x+11*d,y+3,x+11*d,y+6,1,gold[4]);
   pin(x+11*d,y+7);dot(x+11*d,y+7,sea[5])
 }
 lock(x+2,y-9,4,brass);lock(x-2,y-9,4,brass);
 for(let i=-14;i<=14;i++){
   const b=y-15+R(i*i*.025);
   box(x+i,b,1,4,sea[1]);dot(x+i,b+1,sea[4]);dot(x+i,b+2,sea[3]);
   if(i%3===0)dot(x+i,b+1,sea[6])
 }
 // The double pin is a pair of eighth notes.
 line(x-14,y-14,x-10,y-16,2,gold[1]);line(x-14,y-14,x-10,y-16,1,gold[5]);
 for(const a of [-14,-10]){
   const b=a===-14?y-14:y-16;
   box(x+a,b,1,5,gold[4]);pin(x+a-1,b+5)
 }
}
function apron(y){
 boots(32,leather);
 for(let j=0;j<42;j++){
   const w=9+R(j*.15),v=37+j;
   box(32-w,v,2*w+1,1,blue[0]);box(33-w,v,2*w-1,1,blue[2]);
   box(34-w,v,2,1,blue[3]);box(30+w,v,1,1,blue[3]);
   if(j===38||j===40)box(33-w,v,2*w-1,1,blue[4])
 }
 for(let j=0;j<39;j++){
   const w=7+R(j*.09),v=y+10+j;
   box(32-w,v,2*w+1,1,sea[0]);box(33-w,v,2*w-1,1,sea[2]);
   box(34-w,v,w+5,1,sea[3]);box(35-w,v,6,1,sea[4]);
   box(36-w,v,2,1,sea[5]);box(33,v,2,1,sea[4]);
   if(j===35||j===37)box(33-w,v,2*w-1,1,sea[5])
 }
 box(21,55,22,3,leather[1]);box(22,55,19,1,leather[5]);pin(33,56);
 box(27,62,10,7,sea[1]);box(28,63,8,5,sea[4]);box(27,62,10,1,sea[5]);
 for(const d of [-1,1]){
   line(31+d*9,y+9,31,y+13,4,sea[1]);line(31+d*9,y+9,31,y+13,2,sea[5]);
   pin(32+d*9,y+11)
 }
 pin(32,y+14)
}
function linnet(i,t){
 const x=32+R(.78*sin(t)),y=25+R(.72*sin(2*t));
 const cx=25+R(1.2*cos(t)),cy=47+R(.71*cos(2*t-.6));
 const a=cx+27,b=cy-10+R(1.8*sin(t+.6));
 const reach=R(2*cos(2*t)),pick=R(2*sin(4*t)),bridge=R(1.5*cos(3*t));
 const ex=a-2+reach,ey=b+3+bridge;
 apron(y);curls(x,y,t);
 face(x,y,pale,{smile:i<8||i>28,blink:i===19,look:i>=12&&i<18?1:0,lashes:true,freckles:true});band(x,y);
 sleeve(21,y+15,15,49,cx-5,cy+pick,wool);
 sleeve(43,y+15,49,50,ex,ey,wool);
 // Pearwood body and folded rosewood neck. The upper rim leans into the
 // fingerboard so the two remain visibly joined through a tuning turn.
 oval(cx,cy,10,8,ink);oval(cx,cy-1,9,7,leather[1]);oval(cx,cy-1,8,6,gold[2]);
 oval(cx,cy-2,8,5,gold[4]);oval(cx-2,cy-3,5,3,gold[5]);box(cx-5,cy-6,5,1,gold[6]);
 line(cx+3,cy-5,a-2,b-3,6,ink);line(cx+4,cy-5,a-1,b-3,4,leather[3]);
 for(let k=10;k<=24;k+=3){
   const f=R((b-cy+2)*k/27);line(cx+k,cy-4+f,cx+k+1,cy+f,1,gold[4])
 }
 oval(cx+1,cy-1,4,4,leather[2]);oval(cx+1,cy-1,3,3,ink);
 box(cx-6,cy-4,2,7,leather[2]);box(cx-6,cy-3,1,4,gold[6]);
 // String changes tension as the tuning hand turns the upper peg.
 line(cx-5,cy-3,a,b-2,1,gold[5]);line(cx-5,cy,a,b+1,1,gold[4]);
 line(cx-5,cy-1+R(.55*sin(t*4)),a,b,1,wool[6]);
 line(a-1,b-3,a+3,b-5,4,leather[1]);line(a-1,b-3,a+3,b-5,2,leather[4]);
 for(const [u,v] of [[0,-4],[3,-6],[5,0]])pin(a+u,b+v);
 hand(cx-7+R(1.5*cos(t*4)),cy+pick,pale,-1);
 line(cx-6,cy+pick,cx-3,cy-1+pick,1,wool[6]);
 hand(ex,ey,pale);line(ex+1,ey-1,a+2,b,2,pale[4]);dot(a+2,b,pale[6])
}
bake('linnet',[linnet]);
