// Vesper. Pluck reaches forward on a single string. Attune opens all four
// wings as the body drops to one knee. The feathers always follow the head.
'use strict';
module.exports=function vesper(art){
 const {cut,paint}=require('./hinges.cjs')(art);
 const {sin,cos,round:R,PI}=Math;
 const ink='#1d1427',silk='#32213c',gilt='#ad6231';
 const idle=cut(0,{
   plumes:[54,8,120,8,121,35,96,29,87,31,79,36,75,35],
   head:[60,13,116,16,113,53,97,54,90,50,82,53,72,54,68,50],
   wing:[99,48,124,57,121,123,110,119,108,98,100,90,99,80,104,76,102,68,99,63],
   lute:[50,51,64,53,72,62,79,68,90,69,99,71,101,77,98,84,93,88,82,89,77,83,75,75,65,69,49,62],
   hem:[76,82,69,96,61,115,51,109,59,88,71,79],
   legs:[44,111,71,87,79,85,95,92,112,105,125,140,47,140]
 });
 const guard=cut(1,{
   plumes:[45,27,105,25,102,49,85,46,75,52,66,61,57,55],
   head:[56,46,89,44,96,55,93,67,83,70,79,72,73,74,66,75,53,71],
   shield:[20,53,60,54,56,67,57,80,65,87,71,94,62,95,57,97,56,105,57,129,27,125],
   wing:[93,60,117,64,126,115,121,131,105,119,99,103,94,99,93,95,100,90,95,82],
   legs:[48,91,69,97,81,101,108,116,116,140,47,140]
 });
 const hurt=cut(2,{
   plumes:[76,13,134,12,135,54,114,42,102,39,94,37,88,32,80,33],
   head:[79,34,119,33,121,60,104,60,99,55,85,51,75,49],
   hand:[46,24,76,22,78,55,80,61,76,66,56,51],
   wing:[98,55,126,60,113,125,93,120,88,86,89,80,99,75],
   leg:[26,64,60,67,69,73,71,85,60,91,48,112,26,110],
   foot:[50,86,70,81,78,103,88,136,63,141,55,106]
 });
 const prone=cut(3,{
   plumes:[16,76,52,79,48,93,38,94,36,103,38,117,32,125,13,124],
   wing:[63,87,142,86,142,125,118,119,109,125,98,121,91,112,79,109,68,110,65,111]
 });
 const strum=cut(4,{
   plumes:[70,13,126,14,121,49,103,41,92,38,87,34,79,32],
   head:[69,42,77,25,113,24,109,59,96,61,86,56,79,49,72,49],
   stem:[49,13,69,18,69,42,65,49,70,52,67,59,62,60,49,45],
   lute:[32,41,55,43,72,67,86,70,86,77,71,85,60,82,54,70,50,60,30,54],
   wing:[82,63,92,55,135,50,134,121,111,123,96,117,93,99,82,84,87,78],
   legs:[20,123,56,94,61,84,74,84,88,107,102,138,21,142]
 });
 const pluck=cut(5,{
   ripple:[29,52,75,57,70,75,71,85,76,93,49,104,30,95],
   plumes:[65,29,106,27,114,49,95,45,88,50,85,56,78,59,63,56],
   head:[71,47,102,42,115,47,110,60,103,62,98,63,89,69,81,72,73,69],
   fin:[103,65,107,46,107,16,127,15,132,42,119,57,112,65],
   wing:[106,66,141,16,155,29,153,118,140,106,132,97,121,94,108,86,104,83,112,77],
   lute:[69,78,81,73,89,80,98,80,115,70,122,75,108,82,99,86,97,94,93,98,83,99,70,90],
   legs:[54,92,80,94,96,97,112,99,128,105,157,114,157,141,55,141]
 });
 const kneel=cut(6,{
   plumes:[34,34,89,36,72,66,61,77,56,81,40,77],
   head:[53,62,84,53,84,71,82,80,75,85,64,93,56,88],
   fin:[83,79,82,68,85,51,97,31,128,18,113,40,101,54,88,80],
   wing:[86,80,126,33,146,34,134,138,114,134,103,114,91,104,95,96,99,90],
   lute:[44,95,61,89,72,94,95,84,99,91,80,99,77,106,72,111,61,113,52,103],
   legs:[42,94,53,96,67,113,82,104,104,123,121,143,41,142]
 });
 const win=cut(7,{
   plumes:[74,11,115,10,115,42,92,33,79,31,74,29],
   head:[65,18,111,23,100,53,83,52,76,50,69,46,62,41],
   lute:[22,13,69,9,68,26,57,33,55,39,61,48,64,54,59,59,47,48,44,43,32,42],
   left:[24,40,60,56,60,67,52,76,35,110,23,90],
   arm:[73,58,84,62,93,66,112,66,111,77,98,78,83,72,75,67],
   wing:[78,53,140,39,139,115,88,118,77,81],
   toe:[39,125,57,88,69,90,80,107,73,139,56,141]
 });
 // Tiny flecks on a crossing contour stay on the hidden side of the
 // joint instead of moving apart from their source when the limb opens.
 for(const bits of [idle,guard,hurt,prone,strum,pluck,kneel,win]){
   for(const [name,layer] of Object.entries(bits)){
     if(name==='ripple')continue;
     const g=layer.getContext('2d'),d=g.getImageData(0,0,160,144);
     const seen=new Uint8Array(160*144);
     for(let k=0;k<seen.length;k++){
       if(seen[k]||!d.data[k*4+3])continue;
       const group=[k];seen[k]=1;
       for(let j=0;j<group.length;j++){
         const a=group[j];
         for(const b of [a-161,a-160,a-159,a-1,a+1,a+159,a+160,a+161]){
           if(!seen[b]&&d.data[4*b+3]){group.push(b);seen[b]=1}
         }
       }
       if(group.length<40)for(const j of group)d.data[j*4+3]=0
     }
     g.putImageData(d,0,0)
   }
 }
 return function draw(c,clip,i,n){
   const {hinge,cel,box,line,spark}=paint(c),t=2*PI*i/n;
   // Small bridges at the seams reveal the hidden fabric instead of air.
   function patch(f,x,y,w,h){
     c.drawImage(art.sheet,f%4*160+x,(f>>2)*144+y,w,h,x,y,w,h)
   }
   function face(parts,x,y,plx,ply,nod,feather){
     hinge(x,y,nod,()=>{
       box(plx-3,ply-2,6,5,silk);
       cel(parts.plumes,plx,ply,feather);cel(parts.head)
     })
   }
   function pose(lean=0,nod=0,lute=0,wing=0,feather=0,drop=0){
     patch(0,74,79,18,13);cel(idle.legs);
     hinge(82,87,lean,()=>{
       box(78,49,15,14,ink);box(78,65,21,19,silk);
       box(70,65,9,7,silk);box(94,59,7,15,ink);
       cel(idle.wing,99,64,wing);cel(idle.hem,75,84,wing*.6);cel(idle.body);
       face(idle,86,53,81,32,nod,feather);
       cel(idle.lute,90,74,lute);
       if(clip==='idle'&&i>14&&i<19)spark(80+(i-14)*2,82-i%3,i===16?3:1)
     },0,drop)
   }
   function shield(lean,nod,wing,feather,drop=0){
     patch(1,69,92,19,16);cel(guard.legs);
     hinge(83,100,lean,()=>{
       box(70,64,14,17,silk);box(91,73,7,17,ink);
       cel(guard.wing,95,78,wing*.65);cel(guard.shield,58,74,-wing);
       cel(guard.body);face(guard,75,70,67,54,nod,feather)
     },0,drop)
   }
   function recoil(lean,nod,arm,kick,wing,feather){
     patch(2,65,80,9,19);cel(hurt.foot);
     hinge(71,84,lean,()=>{
       box(69,78,14,10,silk);box(80,51,13,9,ink);box(73,55,12,10,silk);
       cel(hurt.wing,96,67,wing);cel(hurt.hand,77,57,arm);cel(hurt.leg,67,78,kick);
       cel(hurt.body);face(hurt,94,51,96,34,nod,feather)
     })
   }
   function down(wing,feather){
     patch(3,68,103,28,14);cel(prone.wing,70,105,wing);
     cel(prone.body);cel(prone.plumes,37,116,feather)
   }
   function wind(lean,nod,wing,lute,arm,feather,drop=0){
     patch(4,57,80,18,15);cel(strum.legs);
     hinge(66,84,lean,()=>{
       box(76,48,14,11,silk);box(61,64,23,16,silk);
       box(79,62,7,12,ink);box(60,53,11,8,ink);
       cel(strum.wing,86,65,wing*.65);
       cel(strum.stem,66,55,arm);
       cel(strum.body);face(strum,87,53,88,34,nod,feather);
       cel(strum.lute,76,73,lute)
     },0,drop)
   }
   function sound(part,lean,nod,wing,forearm,feather,drop){
     const low=part===kneel;
     const [x,y]=low?[77,106]:[96,95];
     patch(low?6:5,x-10,y-5,19,16);cel(part.legs);
     hinge(x,y,lean,()=>{
       if(low){
         line(85,69,92,84,5,silk);box(68,79,16,27,silk);box(81,85,11,14,ink);box(56,97,16,7,silk);
         cel(part.fin,87,73,wing*.6,-1,2);
         cel(part.wing,90,83,wing);
         cel(part.body);face(part,78,83,63,70,nod,feather);
         cel(part.lute,90,93,forearm)
       }else{
         box(88,62,10,28,silk);box(86,82,14,15,silk);box(97,70,12,13,ink);box(80,74,12,16,silk);
         cel(part.fin,107,61,wing*.7);
         cel(part.wing,110,66,wing);
         cel(part.body);face(part,95,64,84,53,nod,feather);
         cel(part.lute,101,83,forearm)
       }
     },0,drop);
     // A single blue wave for Pluck, two answer each other for Attune.
     if(i>=7&&i<=10){
       const beat=i-7;
       c.save();c.globalAlpha=[.48,1,.73,.35][beat];
       cel(pluck.ripple,72,79,low?7:0,-beat*12-(low?10:0),low?19:0);
       if(low&&beat>0){
         c.globalAlpha*=.42;cel(pluck.ripple,72,79,-5,-beat*9-4,0)
       }
       c.restore()
     }
   }
   function salute(lean,nod,wing,arm,lute,feather,drop=0){
     patch(7,60,88,10,14);cel(win.toe);
     hinge(64,94,lean,()=>{
       box(62,45,20,20,ink);box(75,54,12,10,silk);
       cel(win.left,56,61,-wing);
       cel(win.wing,80,60,wing);cel(win.body);
       face(win,80,49,83,28,nod,feather);
       cel(win.arm,79,63,arm);cel(win.lute,61,54,lute)
     },0,drop)
   }
   const settle=[[0],[1,-2,-2,-5,4,1],[-2,-4,1,-8,7,2],[-5,-8,3,-14,10,3]];
   switch(clip){
     case 'idle':
       pose(1.3*sin(t),2.4*sin(t+.25),2*sin(2*t-.5),5*sin(t+.9)+2*sin(2*t),4*sin(t*2-.1),sin(t-.2));
       break;
     case 'brace':
       if(i<3)pose(...settle[i+1]);
       else shield(...[[-4,-8,-12,7,-4],[-1,-2,3,9],[1,2,6,-5,1],[0,0,0,0]][i-3]);
       break;
     case 'guard':
       shield(sin(t),2.4*sin(t+.25),3.6*sin(t-.4),4.4*sin(2*t),sin(t-.8));
       break;
     case 'block':
       shield(...[[0,-2,-3,1],[4,-6,4,12,1],[7,-8,9,6,2],[5,-4,5,-7,1],[1,2,-1,-4],[0,0,0,0]][i]);
       break;
     case 'attack':
       if(i<2)pose(...settle[2*i]);
       else if(i<6)wind(...[[-5,-4,15,-9,-29,5,1],[-2,-1,8,1,-14,1],[1,2,0,5,0,-5],[3,6,-4,9,12,-9,-1]][i-2]);
       else if(i<12)sound(pluck,...[[-5,0,7,6,7,-2],[-3,-2,4,2,4,-1],[0,0,0,-4,0,1],[1,2,-5,-3,-5,2],[2,4,-8,1,-7,1],[0,1,1,3,3,0]][i-6]);
       else pose(...settle[15-i]);
       break;
     case 'skill':
       if(i<2)pose(...settle[2*i]);
       else if(i<5)wind(...[[-2,-1,6,2,-25,5,1],[1,1,-7,4,3,-2],[3,7,-16,7,12,-5,-1]][i-2]);
       else if(i<8)sound(pluck,...[[-6,-2,13,5,8,-1],[-3,4,8,7,5,-2],[-2,0,3,4,2,1]][i-5]);
       else if(i<13)sound(kneel,...[[-2,-1,-3,-6,-4,1],[-3,-2,-7,-5,-7,2],[-1,1,-2,-2,3,1],[2,4,4,4,6,0],[3,9,8,7,3,-3]][i-8]);
       else pose(...settle[15-i]);
       break;
     case 'tonic':
       if(i<3)pose(...settle[i]);
       else if(i<11){
         const q=i-3;
         wind(...[[-4,1,8,-5,-27,1,2],[-2,2,5,-1,-21,-2,1],[1,3,1,1,-9,-4],[2,5,-4,4,1,-8],[3,7,-8,6,4,-7,-1],[1,3,-4,1,1,-2],[0,-3,1,-3,-8,1],[-2,-5,7,-4,-14,6,1]][q]);
         if(q>0&&q<7)spark(56+q,20-2*q,q===4?5:2,'#a7ffd4')
       }else pose(...settle[13-i]);
       break;
     case 'hurt':
       if(!i)pose(6,-4,-4,14,-7,2);
       else if(i<5)recoil(...[[0,6,2,5,14,-8],[5,9,8,11,3,-10],[3,4,12,5,-3,0],[-4,-2,-4,-5,-8,9]][i-1]);
       else pose(...[[6,-7,-5,-2,9,2],settle[2],settle[1],settle[0]][i-5]);
       break;
     case 'fall':
       if(!i)pose(6,-4,-4,14,-7,2);
       else if(i<3)recoil(...(i===1?[4,8,5,10,4,-10]:[-4,-1,0,-6,-4,9]));
       else if(i<5)sound(kneel,...(i===3?[4,-3,12,-4,-7,0]:[-8,-7,5,-1,6,2]));
       else down(...[[-16,14],[-6,9],[0,0]][i-5]);
       break;
     case 'rise':
       if(i<3)down(...[[0,0],[-3,6],[-11,12]][i]);
       else if(i<5)sound(kneel,...(i===3?[-7,-9,9,-3,7,3]:[2,0,-6,6,-4,-2]));
       else pose(...settle[8-i]);
       break;
     case 'win':
       if(i<2)pose(...settle[i*2]);
       else if(i<4)wind(...(i===2?[-3,-1,15,-2,-25,9,2]:[2,4,-5,7,8,0]));
       else salute(...[[-4,-3,26,20,-26,4,1],[-1,1,7,7,-8,-3],[2,6,-7,-9,7,-5,-2],[3,4,-4,-5,6,-2,-1],[1,2,3,2,1,4],[0,0,0,0,0,0]][i-4]);
       break;
     case 'cheer':
       salute(1.7*sin(t),2*sin(t-.4),6*sin(2*t),6*sin(t-.5),5*sin(t),4*sin(t-.2),sin(t-.35));
       break;
     default:throw Error('Unexpected Vesper clip '+clip)
   }
 }
}
