// Orrik. Two opposing jaws close on contact. Watch the feelers lag behind
// the head, and the clockwork crab gain its footing as he sets it down.
'use strict';
module.exports=function orrik(art){
 const {cut,paint}=require('./hinges.cjs')(art);
 const {sin,cos,PI,round:R}=Math,ink='#201322',plum='#3e2032',rust='#932638';
 const ready=cut(0,{
   whisker:[63,21,85,20,86,43,78,49,73,50,63,48],
   antenna:[75,52,88,39,108,25,113,44,97,44,91,45,85,50],
   head:[52,28,115,28,115,72,104,69,94,73,88,78,83,80,73,76,46,75],
   jaw:[35,113,38,108,45,104,49,99,50,96,57,99,55,109,36,122],
   claw:[12,77,59,86,64,91,62,97,57,100,50,102,44,107,29,115],
   arm:[29,78,59,69,70,75,70,92,60,101,25,110],
   right:[100,71,130,66,135,109,102,116,95,114,98,101,102,96,100,85,95,78],
   feet:[33,102,69,100,88,104,114,99,141,119,142,140,31,140]
 });
 ready.body.getContext('2d').clearRect(0,79,59,23);
 const guard=cut(1,{
   antenna:[39,20,93,22,92,50,72,54,61,65,41,59],
   arms:[31,74,49,74,54,79,60,84,70,83,77,79,85,80,99,86,102,96,92,101,63,101,54,102,31,98],
   head:[45,41,111,45,113,82,98,75,89,78,83,81,74,84,62,87,43,75],
   feet:[26,101,72,102,95,101,129,98,141,141,19,141]
 });
 const hurt=cut(2,{
   antenna:[83,20,144,23,134,52,108,48,97,46,91,44],
   head:[77,44,120,34,146,50,131,88,116,80,107,72,91,71,75,60],
   far:[36,47,70,50,75,64,70,79,44,82],
   arm:[95,74,117,69,142,77,140,115,110,113,94,95,89,87],
   toe:[19,86,46,83,58,87,65,100,59,110,46,126,14,125],
   foot:[57,107,74,119,86,108,96,129,92,142,41,142]
 });
 const prone=cut(3,{
   antenna:[16,68,49,71,44,85,38,105,30,122,13,118],
   head:[14,84,85,69,82,98,72,101,65,105,65,114,52,121,47,128,43,123,18,120]
 });
 const wind=cut(4,{
   head:[39,26,116,25,110,71,95,68,87,78,83,82,80,78,68,72,60,78,40,75],
   wheel:[61,89,64,83,68,79,74,85,71,91,68,103,61,99],
   far:[33,72,56,73,62,76,62,99,38,104],
   arm:[68,93,74,89,82,88,91,85,96,77,122,74,112,102,94,106,72,107],
   feet:[29,102,54,101,69,105,91,107,116,100,129,133,135,141,30,141]
 });
 const raise=cut(5,{
   sparks:[21,38,49,41,61,48,59,55,50,53,36,51,27,57],
   crab:[18,50,37,51,53,52,66,63,62,70,55,70,52,74,43,68,40,77,29,78,21,72],
   arms:[23,56,46,56,63,68,73,74,86,71,95,80,90,90,73,92,59,84,30,86],
   head:[57,22,123,24,122,82,106,76,100,71,87,69,82,72,63,70,52,70],
   feet:[23,96,68,96,85,96,108,94,144,119,146,138,19,141]
 });
 const put=cut(6,{
   crab:[30,109,53,111,62,117,67,128,72,136,24,140],
   left:[26,86,55,81,64,83,68,89,62,96,45,113,27,119],
   arm:[59,121,68,107,84,98,90,90,102,89,109,100,96,110,77,126,66,128],
   head:[45,37,104,40,119,80,97,80,90,86,86,91,75,90,60,86,47,74],
   feet:[51,99,81,98,112,99,132,118,138,140,42,140]
 });
 // The heel of the support claw is carried with his raised arm.
 raise.body.getContext('2d').clearRect(0,71,62,24);
 const cheer=cut(7,{
   left:[31,26,62,25,60,62,61,77,58,81,50,73,38,69],
   right:[103,48,111,33,134,29,133,74,100,86,94,81,90,74,104,57],
   head:[58,19,112,16,112,56,96,58,85,64,75,70,58,66],
   step:[25,83,49,84,60,90,60,101,53,119,23,124],
   foot:[75,102,97,98,107,119,112,140,74,140]
 });
 return function draw(c,clip,i,n){
   const {hinge,cel,box,line,spark}=paint(c),t=2*PI*i/n;
   function patch(f,x,y,w,h){
     c.drawImage(art.sheet,f%4*160+x,(f>>2)*144+y,w,h,x,y,w,h)
   }
   function stance(lean=0,bend=0,elbow=0,jaw=0,other=0,feel=0,drop=0,reach=0){
     patch(0,66,96,32,14);
     // The right knee is hidden behind the curved pincer in the source.
     // Reconstruct the concealed half from the matching left greave.
     c.save();c.translate(160,0);c.scale(-1,1);
     patch(0,50,100,17,17);c.restore();
     line(97,104,106,108,10,ink);line(96,99,104,106,10,ink);line(96,102,106,108,8,plum);
     line(96,99,104,105,6,'#562739');line(96,100,104,106,2,'#8f4644');
     box(93,99,7,14,plum);box(95,101,4,9,'#60293a');
     cel(ready.feet);
     hinge(83,101,lean,()=>{
       box(66,76,9,11,ink);
       box(73,64,22,14,ink);box(96,76,11,15,plum);
       cel(ready.body);
       hinge(67,83,elbow,()=>{
         cel(ready.arm);
         // The plated forearm slides forward with the closing pincer.
         line(58,89,53-reach,94,8,ink);
         line(58,90,54-reach,93,6,rust);
         line(59,91,53-reach,95,2,'#ea542a');
         if(reach>3){
           for(let j=0;j<reach;j+=5){
             const x=56-j,y=90+R(4*j/reach);
             line(x-1,y-1,x+2,y+6,2,plum);line(x-1,y-1,x+1,y+3,1,'#bc4638');
             box(x-1,y-1,1,2,'#f99538')
           }
         }
         hinge(59,94,elbow*.3,()=>{
           box(49,95,8,6,rust);
           cel(ready.claw);cel(ready.jaw,54,98,jaw)
         },-reach,0)
       });
       cel(ready.right,101,79,other);
       hinge(82,73,bend,()=>{
         box(76,48,7,7,rust);
         cel(ready.whisker,76,51,feel);
         cel(ready.antenna,82,51,-feel*.8);
         cel(ready.head)
       });
       if(clip==='idle'&&i>=9&&i<14)spark(75+(i-9)*2,61-(i-9),[1,2,4,2,1][i-9],'#87fff3')
     },0,drop)
   }
   function brace(lean,arms,head,feel,drop=0){
     patch(1,64,98,28,9);cel(guard.feet);
     hinge(82,104,lean,()=>{
       box(59,75,28,23,ink);
       cel(guard.body);
       hinge(73,83,head,()=>{
         cel(guard.antenna,63,61,feel);cel(guard.head)
       });
       cel(guard.arms,78,91,arms)
     },0,drop)
   }
   function recoil(lean,arm,head,kick,feel){
     patch(2,70,104,14,12);cel(hurt.foot);
     hinge(77,111,lean,()=>{
       box(62,87,10,9);box(89,64,14,10);box(87,77,12,14);
       cel(hurt.toe,61,93,kick);cel(hurt.far,72,74,-arm);
       cel(hurt.arm,98,78,arm);cel(hurt.body);
       hinge(98,68,head,()=>{
         cel(hurt.antenna,103,45,feel);cel(hurt.head)
       })
     })
   }
   function down(head,feel){
     box(55,109,16,12,plum);cel(prone.body);
     hinge(65,114,head,()=>{
       cel(prone.antenna,36,111,feel);cel(prone.head)
     })
   }
   function windup(lean,head,arm,spin,drop){
     patch(4,64,97,26,10);cel(wind.feet);
     hinge(81,102,lean,()=>{
       box(70,75,24,22,ink);box(55,80,14,11,plum);
       cel(wind.body);cel(wind.head,75,78,head);
       cel(wind.far,61,85,arm*.4);cel(wind.wheel,67,93,spin);
       cel(wind.arm,97,92,arm)
     },0,drop)
   }
   function lift(lean,head,arm,bug=0,drop=0){
     patch(5,66,92,28,9);cel(raise.feet);
     hinge(79,99,lean,()=>{
       box(70,87,19,6,plum);box(75,64,17,17,ink);
       for(let j=0;j<4;j++){
         const x=66+j*6;
         box(x,80,7,14,ink);box(x+1,80,5,13,j%2?'#562730':'#6a3024');
         box(x+2,82,1,9,'#aa5327');box(x+1,92,5,1,'#cd8139')
       }
       cel(raise.body);cel(raise.head,88,70,head);
       hinge(91,81,arm,()=>{
         box(81,78,12,11,plum);cel(raise.arms);
         if(clip==='tonic'){
           // Show the flask, leaving both hands visible below the rim.
           const rows=[5,6,6,5,4,4,5,7,8,9,10,10,10,10,10,9,8,6,4];
           for(const [r,w] of rows.entries()){
             const y=51+r;
             box(48-w,y,2*w+1,1,ink);
             if(!r||r===18)continue;
             const glass=r>=4;
             box(49-w,y,2*w-1,1,!glass?'#9d522b':r<11?'#4a937e':'#258059');
             box(50-w,y,w+1,1,!glass?'#ea9d49':r<11?'#bffaff':'#72e964');
             box(51-w,y,2,1,r<4?'#ffe177':'#f3ffcf');
             if(r===10)box(40,y,16,1,'#9af868')
           }
           spark(42,59,i===7?5:2,'#a6ffd0')
         }else cel(raise.crab,48,72,bug);
         if(clip==='skill'){
           cel(raise.sparks,46,63,-bug,0,-i%3);spark(45,58,i===6?5:2,'#8afafa')
         }
       })
     },0,drop)
   }
   function install(lean,head,arms,bugx,bugy){
     patch(6,66,98,42,16);cel(put.feet);
     hinge(92,104,lean,()=>{
       box(79,84,16,22,plum);box(65,86,12,7);box(91,92,10,9);
       cel(put.left,63,89,arms);cel(put.body);
       cel(put.head,81,87,head);cel(put.arm,97,93,arms*.7)
     });
     cel(put.crab,56,128,0,bugx,bugy);
     spark(53+bugx,117+bugy,i===8?5:2,'#84fbff')
   }
   function hooray(lean,head,arms,kick,drop=0){
     patch(7,82,97,14,21);cel(cheer.foot);
     hinge(88,110,lean,()=>{
       box(56,92,8,8,plum);box(63,60,24,13,ink);
       box(90,65,11,12);box(55,68,10,6);
       cel(cheer.step,58,94,kick);cel(cheer.left,60,74,-arms);cel(cheer.right,95,75,arms);
       cel(cheer.body);cel(cheer.head,82,62,head)
     },0,drop)
   }
   const tuck=[[0],[1,-3,-4,-8,4,8,1],[-1,-6,-12,-5,8,12,2],[-4,-7,-19,-3,12,14,3]];
   switch(clip){
     case 'idle':
       stance(1.1*sin(t),1.5*sin(t+.7),4*sin(t+.6),-5*sin(t*2),-5*sin(t),6*sin(t*2-.9),sin(t-.4));
       break;
     case 'brace':
       if(i<3)stance(...tuck[i+1]);
       else brace(...[[-4,11,-4,9,-3],[-1,5,-3,3],[1,-3,3,-8,1],[0,0,0,0]][i-3]);
       break;
     case 'guard':
       brace(sin(t),2.6*sin(t-.5),2*sin(t+.3),5*sin(t*2),sin(t));
       break;
     case 'block':
       brace(...[[0,0,-2,5],[4,-3,4,14,1],[7,-5,2,8,2],[4,-2,-1,-6,1],[-1,1,-3,-8,0],[0,0,0,0]][i]);
       break;
     case 'attack':
       // Crouch, wind back, thrust, shut both tips at the impact frame.
       stance(...[[0],[2,-3,-8,-5,-5,4,1],[4,-5,-14,-8,-8,8,2],
         [7,-9,-20,-10,-12,10,3],[9,-10,-22,-12,-13,12,3],
         [6,-6,-10,-13,-11,12,2],[-1,1,10,-14,-8,7,1,4],
         [-7,6,30,-8,-12,2,1,11],[-9,8,35,28,-14,-8,1,13],
         [-8,7,34,28,-11,-9,2,12],[-6,5,32,25,-9,-7,2,9],
         [-4,2,25,20,-5,-2,2,5],[-1,-4,11,14,0,3,1,2],
         [2,-6,-3,6,6,5,1],[1,-1,-6,2,3,4],[0]][i]);
       break;
     case 'skill':
       if(i<2)stance(...tuck[2*i]);
       else if(i<5)windup(...[[-2,-5,-5,0,2],[0,-7,3,45,1],[2,0,6,90,0]][i-2]);
       else if(i<8)lift(...[[0,4,-14,-8,1],[2,4,5,-3,-1],[-4,-3,-10,4,3]][i-5]);
       else if(i<13)install(...[[-2,3,-2,0,0],[-1,0,1,-2,-1],[2,-3,-5,-11,0],[4,-2,-10,-27,-2],[6,0,-15,-45,0]][i-8]);
       else stance(...tuck[15-i]);
       break;
     case 'tonic':
       if(i<3)stance(...tuck[i]);
       else if(i<5)windup(-4+i,0,i-5,10*i,1);
       else if(i<11)lift(...[[-2,-3,-22,-5,2],[0,2,-6,0,0],[2,4,5,3,-1],[3,6,8,-3,-2],[2,4,5,1,0],[1,-1,-9,-3,1]][i-5]);
       else stance(...tuck[13-i]);
       break;
     case 'hurt':
       if(i===0)stance(6,-6,-8,-10,-4,10);
       else if(i<5)recoil(...[[2,-9,6,8,-15],[5,-13,5,16,-10],[2,-7,3,10,-4],[-6,4,-2,-7,9]][i-1]);
       else stance(...[[6,-4,-7,12,9,8,2],tuck[2],tuck[1],tuck[0]][i-5]);
       break;
     case 'fall':
       if(i===0)stance(6,-6,-8,-10,-4,10);
       else if(i<3)recoil(...(i===1?[5,-9,5,12,-12]:[-4,2,-1,-3,10]));
       else if(i<5)brace(...(i===3?[4,2,-4,6,1]:[-9,0,-6,-5,3]));
       else down(...[[15,9],[5,-12],[0,0]][i-5]);
       break;
     case 'rise':
       if(i<3)down(...[[0,0],[3,-11],[14,5]][i]);
       else if(i<5)brace(...(i===3?[-8,0,-8,5,3]:[-2,-2,-6,4]));
       else stance(...tuck[8-i]);
       break;
     case 'win':
       if(i<3)stance(...tuck[i]);
       else if(i===3)brace(0,4,-3,3,1);
       else hooray(...[[-3,0,28,-17,2],[0,3,11,-4],[3,7,-8,8,-2],[2,3,-12,13,-1],[1,1,-3,4],[0,0,0,0]][i-4]);
       break;
     case 'cheer':
       hooray(1.8*sin(t),3*sin(t+.5),7*sin(t*2),9*sin(t-.3),1.5*sin(t));
       break;
     default:throw Error('Unexpected Orrik clip '+clip)
   }
 }
}
