// Noll. A curl holds the key aloft, and a second pair of hands
// moves the salvaged objects independently of the weight on the ground.
'use strict';
module.exports=function noll(art){
 const {cut,paint}=require('./hinges.cjs')(art);
 const {PI,sin,cos,round:R}=Math,ink='#291c4e',iris='#47397c',plum='#382964',ice='#a4e7fc',light='#ffe79b';
 const home=cut(0,{
   key:[62,80,69,73,69,61,87,58,90,65,86,73,80,72,73,84,66,85],
   eyes:[61,85,87,84,87,100,62,100],
   crown:[43,44,104,44,119,84,106,84,90,80,72,84,61,84,42,79],
   hands:[52,136,51,120,64,117,75,121,87,114,94,121,108,121,114,142],
   button:[60,110,65,108,75,108,77,115,69,122,64,119],
   sole:[22,120,58,120,75,123,101,118,136,115,144,143,27,143]
 });
 const shell=cut(1,{
   face:[45,38,112,38,120,95,101,109,87,101,74,98,62,93,53,86,43,87],
   shield:[33,80,54,86,69,96,90,102,101,113,99,114,88,116,80,123,71,130,55,129,44,119],
   sole:[33,112,48,116,67,128,83,119,99,117,121,115,136,141,34,141]
 });
 const pain=cut(2,{
   tears:[34,53,59,61,62,68,59,81,54,87,35,84],
   crown:[56,45,131,39,118,89,98,85,84,76,72,75,63,78],
   sole:[26,110,59,119,73,116,96,118,114,137,34,141]
 });
 const puddle=cut(3,{
   face:[35,86,121,87,123,109,102,114,92,119,80,122,54,119,36,114]
 });
 const wind=cut(4,{
   face:[40,49,109,46,123,109,106,111,94,107,90,109,85,113,76,109,67,110,54,101,35,103],
   paw:[85,113,86,108,91,107,101,110,103,123,100,134,90,135,83,127,82,119],
   sole:[24,115,49,120,69,119,89,119,123,117,133,139,22,144]
 });
 const lash=cut(5,{
   flecks:[28,78,56,83,55,92,52,97,51,111,34,108],
   cuff:[51,95,67,92,70,98,70,110,51,111],
   arm:[54,91,72,92,81,97,90,101,101,110,97,111,79,110,70,115,56,111],
   face:[61,49,127,44,142,112,117,111,104,111,95,105,62,94],
   sole:[51,117,73,115,90,118,102,118,134,117,144,143,57,143]
 });
 const gather=cut(6,{
   flecks:[31,117,47,111,50,118,51,135,39,138],
   arm:[48,134,57,120,64,115,76,112,86,117,79,122,67,123,65,136],
   face:[31,70,136,66,141,102,109,107,96,117,81,117,74,114,62,116,50,112,36,112],
   sole:[49,120,89,121,110,116,148,117,154,139,58,142]
 });
 const joy=cut(7,{
   light:[28,59,52,55,50,72,47,78,34,78],
   stars:[109,54,130,58,134,82,116,79,110,72],
   left:[39,74,49,76,59,90,58,101,56,111,47,106,41,90],
   right:[86,101,92,88,109,76,119,75,120,92,93,112,87,111],
   face:[53,41,117,42,118,79,92,103,84,109,54,101,56,83,49,75],
   sole:[24,118,58,117,81,120,102,116,131,118,135,140,32,140]
 });
 // Ignore individual flecks from the unused cast of the thimble
 // and the three droplets blown back on a hit.
 lash.body.getContext('2d').clearRect(0,0,76,116);
 pain.body.getContext('2d').clearRect(0,40,52,47);
 return (c,clip,i,n)=>{
   const {hinge,cel,box,line,spark}=paint(c),t=i*2*PI/n;
   // Paint submerged material beneath the silhouettes of moving objects.
   function under(frame,x,y,w,h){
     c.drawImage(art.sheet,(frame%4)*160+x,(frame>>2)*144+y,w,h,x,y,w,h)
   }
   function seam(x,y,width=40){
     box(x,y,width,9,plum);box(x+1,y+2,5,6,iris);box(x+width-3,y,5,8,iris)
   }
   function bubble(x,y,d=2){
     const l=2*d+1;
     box(x-d,y-d+1,l,l-2,'#655499');box(x-d+1,y-d,l-2,l,'#7368b3');
     box(x-d+1,y-d+1,l-2,l-2,iris);box(x-d+1,y-d+1,d,1,ice);
     if(d>2)box(x+1,y+1,2,1,'#eea0ef')
   }
   function ready(lean=0,dip=0,tip=0,key=0,toe=0,blink=false){
     seam(56,114,46);
     cel(home.sole);
     hinge(81,115,lean,()=>{
       seam(63,77,42);under(0,91,76,21,12);
       box(62,84,28,18,ink);box(59,89,23,10,plum);
       box(64,108,14,13,ink);
       cel(home.body);
       hinge(76,83,tip,()=>{
         box(66,66,18,18,ink);box(72,61,11,12,plum);
         cel(home.crown);cel(home.key,77,69,key)
       });
       if(blink){
         line(64,94,68,96,2,light);line(67,96,70,94,2,light);
         line(77,94,81,96,2,light);line(81,96,85,94,2,light)
       }else cel(home.eyes,76,91,.25*tip,0,-.2*dip);
       cel(home.button,69,114,key*.8,0,-.32*dip)
     },0,dip);
     cel(home.hands,79,125,toe);
   }
   function guard(lean=0,curl=0,dip=0){
     seam(58,115,48);cel(shell.sole);
     hinge(80,118,lean,()=>{
       seam(62,97,33);box(55,103,39,18,plum);box(62,91,20,14,ink);
       under(1,71,98,39,14);cel(shell.body);cel(shell.face,82,99,.3*lean,0,dip);
       cel(shell.shield,90,110,curl)
     })
   }
   function windup(lean=0,dip=0,paw=0){
     seam(59,115,46);cel(wind.sole);
     box(66,101,31,16,plum);
     under(4,66,100,51,10);cel(wind.body);cel(wind.face,78,109,lean,0,dip);
     cel(wind.paw,93,112,paw,0,-Math.max(0,paw*.35))
   }
   function recoil(lean=0,tip=0,step=0,drop=0){
     seam(51,114,29);cel(pain.sole);
     hinge(70,116,lean,()=>{
       under(2,73,72,38,12);cel(pain.body);cel(pain.crown,88,80,tip)
     },0,drop);
     if(step<4)cel(pain.tears,50,80,-step*12,-4*step,step*(step-4)*2)
   }
   function down(lean,dip){
     under(3,60,108,52,14);cel(puddle.body);cel(puddle.face,78,117,lean,0,dip)
   }
   function toss(lean,dip,thrust,angle){
     seam(81,114,31);cel(lash.sole);box(81,98,44,18,plum);
     under(5,81,103,43,14);under(5,124,107,14,10);line(83,102,84,105,8,plum);box(79,101,4,13,iris);box(78,102,2,11,'#7e99de');
     cel(lash.body);cel(lash.face,96,104,lean,0,dip);
     const x=61-thrust,y=clip==='attack'?101+R(angle*.1-23*sin(Math.max(0,thrust)/28*PI)):102-R(1.5*thrust);
     // The forelimb accelerates from behind, then whips clockwise.
     // A double rim carries the reflections around its underside.
     const bend=thrust>0?10:0;
     for(let j=x+3;j<=103;j++){
       const u=(j-x-3)/(100-x),v=1-u;
       const center=y*v+110*u+(clip==='attack'?12:-13)*u*v;
       const radius=R(8-5*u);
       const y0=R(center-radius);
       box(j,y0,1,2*radius+2,ink);
       box(j,y0+1,1,2*radius,iris);
       box(j,y0+radius,1,Math.max(radius-2,1),plum);
       box(j,y0+radius*2,1,1,'#7664b4');
       box(j,y0+1,1,1,u<.35?'#fcb8a4':'#9c66bb');
       if(u<.23)box(j,y0+2,1,1,'#ba6fad');
       if(u<.42)box(j,y0+radius*2-1,1,1,'#99cfeb')
     }
     if(clip==='skill')cel(lash.arm,82,105,angle*.3,-thrust/2,-thrust/2);
     const px=x;
     if(clip==='tonic'){
       box(px-7,y-9,15,17,ink);box(px-4,y-15,9,8,ink);
       box(px-3,y-14,7,4,'#be5c2c');box(px-2,y-14,5,2,'#ffa94d');
       box(px-2,y-10,5,6,'#7dd4cd');box(px-6,y-8,13,15,'#399f99');
       box(px-5,y-8,9,12,'#97e49e');box(px-4,y-1,10,7,'#67de70');
       box(px-5,y-2,10,2,'#c7ffbd');box(px-4,y-6,2,5,'#ebfffd');
       if(i>5&&i<10)spark(px-5,y-10,5-Math.abs(i-7),'#77ffac')
     }else if(clip==='skill')cel(lash.cuff,62,102,-angle,-thrust,y-102);
     else{
       if(i<=8){
         box(px-6,y-6,13,13,ink);
         box(px-7,y-4,15,9,ink);box(px-4,y-7,9,15,ink);
         box(px-5,y-5,11,11,'#965437');box(px-6,y-3,13,7,'#c8844f');
         box(px-3,y-6,7,13,'#fca645');box(px-5,y-3,9,8,'#ffce58');
         for(const a of [-3,1])for(const b of [-3,1])box(px+a,y+b,3,3,'#71324a');
         spark(px-3,y-5,i===8?5:2,light)
       }else{bubble(px+3,y,5);bubble(px-7,y-bend-2)}
       if(i===8||i===9)cel(lash.flecks,49,101,8,-thrust-2,y-102)
     }
   }
   function recover(lean,dip,arm,reach=0){
     seam(81,111,38);box(72,115,37,10,plum);cel(gather.sole);
     under(6,74,105,65,20);cel(gather.body);
     cel(gather.face,91,114,lean,0,dip);
     line(71-reach,119,77,117,3,iris);
     cel(gather.arm,80,117,arm,-reach);
     if(i<=10&&clip==='skill'){
       cel(gather.flecks,36,121,i*3-25,-reach);
       spark(52-reach,126,7-(i-8)*2,light)
     }
   }
   function happy(lean=0,dip=0,arms=0){
     seam(54,114,45);cel(joy.sole);
     hinge(80,115,lean,()=>{
       seam(60,96,36);box(89,93,10,18,iris);box(53,97,12,12,iris);
       cel(joy.body);cel(joy.left,54,103,-arms);
       cel(joy.face,78,101,lean*.4,0,dip);cel(joy.right,95,103,arms);
       cel(joy.light,50,80,-arms,0,dip);cel(joy.stars,110,81,arms,0,-dip)
     })
   }
   const sink=[[0],[1,1,-4,1,-1],[2,2,-8,7,-2],[-3,3,-12,13,-3]];
   switch(clip){
     case 'idle':
       ready(2*sin(t),1.7*sin(t+.3),3*sin(t-.9),4*cos(t-.4),2*cos(2*t),i===17||i===18);
       if(i<13)bubble(92+sin(2*t)*4,103-1.9*i,i>7?1:2);
       if(i>6&&i<12)spark(77+i-9,64-(i-9),4-Math.abs(9-i),light);
       break;
     case 'brace':
       if(i<3)ready(...sink[i+1]);
       else guard(...[[-5,-11,1],[-2,-4,2],[2,4,-1],[0]][i-3]);
       break;
     case 'guard':guard(1.4*cos(t),3*sin(t),1.1*sin(t-.6));break;
     case 'block':guard(...[[1,-3],[8,-7,2],[12,-9,4],[4,6,2],[-3,3,-1],[0]][i]);break;
     case 'attack':
       if(i<2)ready(...sink[i*2]);
       else if(i<5)windup(...[[4,-2,10],[10,0,15],[13,2,18]][i-2]);
       else if(i<12)toss(...[[6,1,-4,-14],[3,-2,3,-4],[-2,-3,9,13],[-6,-1,16,22],[-7,1,20,25],[-3,2,15,12],[2,3,4,6]][i-5]);
       else if(i===12)windup(-5,2,-7);
       else ready(...sink[15-i]);
       break;
     case 'skill':
       if(i<2)ready(...sink[i*2]);
       else if(i<5)windup(...[[4,0,8],[7,2,14],[5,1,11]][i-2]);
       else if(i<8)toss(...[[4,-1,-3,-2],[2,-3,0,1],[-3,1,3,2]][i-5]);
       else if(i<13)recover(...[[-6,1,-3,4],[-4,3,-1,6],[-1,4,2,4],[2,2,7,2],[3,-1,9,0]][i-8]);
       else ready(...sink[15-i]);
       break;
     case 'tonic':
       if(i<3)ready(...sink[i]);
       else if(i<5)windup(5,i-3,8);
       else if(i<11)toss(...[[5,1,0,-5],[1,-1,4,-8],[-3,-3,9,-11],[-2,-2,10,-14],[1,-1,7,-7],[4,1,3,-3]][i-5]);
       else ready(...sink[13-i]);
       break;
     case 'hurt':
       if(i===0)ready(7,-2,-4,11);
       else if(i<6)recoil(...[[2,-4,0],[8,4,1],[11,11,2],[4,-4,3],[-6,-8,4,2]][i-1]);
       else ready(...sink[8-i]);
       break;
     case 'fall':
       if(i<3)recoil(...[[1,2,0],[9,8,1],[1,12,2]][i]);
       else if(i<5)recover(5-i,2*i-4,i-5);
       else down(...[[-4,4],[2,-2],[0,0]][i-5]);
       break;
     case 'rise':
       if(i<3)down(...[[0,0],[-4,3],[3,-2]][i]);
       else if(i<5)recover(1-i,i-5,2*i);
       else ready(...sink[8-i]);
       break;
     case 'win':
       if(i<3)ready(...sink[i]);
       else if(i===3)windup(4,1,14);
       else happy(...[[-3,4,22],[-1,1,8],[3,-2,-13],[2,-4,-6],[0,-1,4],[0]][i-4]);
       break;
     case 'cheer':
       happy(2*sin(t),2*cos(t),9*sin(2*t-.5));
       if(i<6)spark(82+i,54-2*i,5-Math.abs(i-3),ice);
       break;
     default:throw Error('Unknown Noll clip '+clip)
   }
 }
}
