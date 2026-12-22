// Hush speaks with gloves and the tilt of a hat. Striking and Mimic
// share a lunge. The second coat follows the first with a one-beat delay.
'use strict';
module.exports=function hush(art){
 const {cut,paint}=require('./hinges.cjs')(art);
 const {PI,sin,cos}=Math;
 const ink='#110e1c',mahogany='#4f2f38',lining='#321e37',gold='#ffc978',pale='#ffebad';
 const ready=cut(0,{
   hat:[25,8,113,8,112,47,84,46,69,53,68,65,60,55,54,52,29,56],
   left:[30,76,59,71,65,70,71,74,68,84,50,98,26,92],
   right:[80,84,85,81,94,72,100,68,110,69,109,90,93,90,88,93,82,89],
   tail:[79,85,95,82,118,77,139,118,117,125,108,114,93,110,88,105,85,109,82,100],
   feet:[31,106,53,104,58,103,61,105,73,90,78,89,88,106,125,122,127,141,26,141]
 });
 const folded=cut(1,{
   hat:[21,11,111,15,111,51,88,48,80,53,67,60,68,68,56,60,42,62,19,64],
   arms:[36,67,50,54,65,64,71,71,76,71,87,64,98,74,90,80,84,85,64,81,48,88,32,80],
   tail:[77,88,87,78,102,75,132,107,127,115,111,116,102,112,97,112,96,125,87,125,80,109],
   feet:[25,103,53,106,60,104,70,90,86,87,124,118,137,140,22,140]
 });
 const thrown=cut(2,{
   hat:[76,4,144,13,149,65,120,49,102,46,97,59,95,53,77,44],
   arm:[94,67,137,66,144,107,117,110,108,84,100,76],
   hand:[40,41,78,49,82,52,78,67,68,77,47,67],
   step:[17,93,47,81,61,80,59,96,38,124,13,119],
   foot:[37,121,69,109,78,110,77,142,36,142]
 });
 const flat=cut(3,{
   hat:[20,36,85,39,87,80,65,101,65,109,59,107,43,109,18,118]
 });
 const hold=cut(4,{
   hat:[26,26,105,22,106,58,86,56,71,70,72,80,60,73,33,75],
   hands:[35,81,55,77,63,80,71,86,78,86,84,79,94,83,93,94,82,101,42,102],
   coat:[91,93,98,87,111,85,145,106,142,138,113,136,101,104],
   legs:[43,112,61,105,68,98,80,98,90,93,98,97,115,123,129,139,42,140]
 });
 const cast=cut(5,{
   echo:[67,10,153,11,153,108,130,104,118,98,110,97,102,91,102,89,111,88,106,83,95,81,88,76,94,72,92,69,83,66,76,64,71,60,80,56,82,53,72,47,66,45],
   hat:[22,31,63,28,91,44,91,55,77,55,68,59,54,65,58,73,40,62,24,62],
   arm:[0,43,23,53,42,68,54,81,47,88,18,86,1,86],
   cape:[77,90,95,88,135,95,142,117,123,112,125,118,114,113,113,120,106,116,102,122,84,115,77,108],
   feet:[6,103,37,94,48,97,57,108,69,98,87,103,114,114,138,115,151,141,3,142]
 });
 const recover=cut(6,{
   hat:[20,40,87,42,74,61,66,71,63,87,50,84,45,85,27,88],
   hand:[18,127,30,122,42,109,55,104,59,117,55,140,15,142],
   arm:[79,57,134,54,134,96,106,86,89,78],
   tail:[78,95,92,85,121,90,148,97,146,131,110,132,98,123,91,109],
   foot:[53,123,75,116,88,115,98,139,46,139]
 });
 const brim=cut(7,{
   hand:[30,18,54,19,58,30,55,36,58,37,56,49,56,52,62,55,65,63,48,71,29,53],
   hat:[49,3,126,4,125,42,98,40,91,39,75,44,75,50,67,45,58,44,51,43],
   arm:[87,63,103,59,108,89,100,98,94,98,88,94],
   tails:[74,81,87,74,104,87,124,99,124,122,80,118],
   boots:[39,102,67,106,75,100,85,108,117,120,115,141,33,141]
 });
 // Keep the cold rim of the apparition on the layer that trails
 // behind the warm one, including the scattered shoulder highlights.
 for(const [id,part] of Object.entries(cast)){
   const g=part.getContext('2d'),img=g.getImageData(0,0,160,144),d=img.data;
   for(let k=0;k<160*144;k++){
     const off=k*4,r=d[off],green=d[off+1],blue=d[off+2];
     if(id==='echo'){
       if(r>blue-12 || blue<51)d[off+3]=0
     }else if(blue>75&&blue>r+32&&green>r+4)d[off+3]=0
   }
   g.putImageData(img,0,0)
 }
 // Preserve the narrow tips of the coat while removing specks on a seam.
 for(const pose of [ready,folded,thrown,flat,hold,cast,recover,brim]){
   for(const part of Object.values(pose)){
     const g=part.getContext('2d'),img=g.getImageData(0,0,160,144),d=img.data;
     const seen=new Uint8Array(160*144);
     for(let k=0;k<seen.length;k++){
       if(seen[k]||d[k*4+3]<38)continue;
       const cluster=[k];seen[k]=1;
       for(let j=0;j<cluster.length;j++){
         const pos=cluster[j];
         for(const m of [pos-161,pos-160,pos-159,pos-1,pos+1,pos+159,pos+160,pos+161]){
           if(!seen[m]&&d[4*m+3]>37){cluster.push(m);seen[m]=1}
         }
       }
       if(cluster.length<25)for(const m of cluster)d[4*m+3]=0
     }
     g.putImageData(img,0,0)
   }
 }
 return (c,clip,i,n)=>{
   const {hinge,cel,box,line,spark}=paint(c),t=2*PI*i/n;
   const patch=(f,x,y,w,h)=>c.drawImage(art.sheet,(f%4)*160+x,(f>>2)*144+y,w,h,x,y,w,h);
   function hingeLeg(x,y,X,Y,d){
     line(x,y,X,Y,d,ink);line(x+1,y+1,X+1,Y+1,d-2,lining);line(x+2,y+2,X+2,Y+2,3,mahogany)
   }
   function stance(lean=0,nod=0,left=0,right=0,flare=0,bend=0){
     hingeLeg(80,89,94,105,13);
     patch(0,65,84,22,15);cel(ready.feet);
     hinge(76,90,lean,()=>{
       box(70,73,20,15,lining);box(83,83,15,13,ink);
       box(62,47,7,13,'#080613');box(63,71,6,7,ink);
       cel(ready.tail,85,88,flare);cel(ready.body);
       cel(ready.left,66,74,left);cel(ready.right,96,73,right);cel(ready.hat,66,56,nod);
       if(clip==='idle'&&i>6&&i<11)spark(60+i-8,35-i+8,4-Math.abs(i-8),gold)
     },0,bend)
   }
   function guard(lean=0,nod=0,cross=0,flutter=0,dip=0){
     hingeLeg(83,88,94,107,15);patch(1,99,113,13,16);patch(1,68,88,18,15);cel(folded.feet);
     hinge(74,94,lean,()=>{
       box(63,52,9,16,'#080613');box(59,68,29,12,lining);
       box(79,78,15,19,ink);box(87,79,8,17,mahogany);
       cel(folded.tail,88,88,flutter);
       cel(folded.body);cel(folded.hat,66,60,nod);cel(folded.arms,77,73,cross)
     },0,dip)
   }
   function recoil(back,nod,wave,kick){
     patch(2,70,106,12,13);cel(thrown.foot);
     hinge(73,110,back,()=>{
       box(95,40,15,14,'#080613');box(99,67,11,12,lining);box(70,59,12,10,lining);
       box(52,87,11,9,mahogany);
       cel(thrown.body);cel(thrown.hat,99,52,nod);cel(thrown.hand,76,60,-wave);
       cel(thrown.arm,108,73,wave);cel(thrown.step,50,91,kick)
     })
   }
   function lie(nod){
     box(58,92,9,16,'#080613');
     cel(flat.body);cel(flat.hat,63,103,nod)
   }
   function crouch(lean,nod,fists,tail,dip=0){
     patch(4,71,94,18,12);cel(hold.legs);
     hinge(82,99,lean,()=>{
       box(64,66,11,13,'#080613');box(68,82,20,15,lining);
       box(89,84,10,13,lining);
       cel(hold.coat,96,91,tail);cel(hold.body);cel(hold.hat,69,71,nod);
       cel(hold.hands,86,88,fists)
     },0,dip)
   }
   function drawEcho(dx,dy,turn,strength){
     c.save();c.globalAlpha=strength;
     cel(cast.echo,90,63,turn,dx,dy);
     if(strength>.55)spark(83+dx,40+dy,3,'#b2e7ff');
     c.restore()
   }
   function strike(lean=0,nod=0,reach=0,flutter=0,advance=0){
     if(clip==='skill'){
       drawEcho(...[[ -22,8,-7,.25],[-13,5,-4,.58],[ -5,1,1,.92],
         [0,0,0,1],[3,-2,-2,.98],[7,-4,-5,.78],[10,-6,-7,.45],[12,-9,-9,.2]][i-5])
     }
     patch(5,48,94,34,15);
     hingeLeg(88,96,111,114,14);cel(cast.feet);
     hinge(64,97,lean,()=>{
       box(49,59,12,14,'#080613');
       box(43,73,14,14,lining);box(76,84,18,16,lining);
       // Shoulder and cuff underneath the trailing apparition.
       cel(thrown.hand,74,60,174+flutter*.42,30,28);
       hingeLeg(87,77,103,84,7);
       line(78,70,91,77,8,ink);line(80,70,91,77,5,'#854854');
       line(86,79,100,85,6,ink);line(85,79,100,84,4,'#b06842');
       line(86,79,99,83,2,'#ffce84');
       line(99,81,98,86,3,'#ea9d65');
       box(91,92,17,6,lining);
       cel(cast.body);
       cel(cast.cape,87,95,flutter);
       cel(cast.hat,54,63,nod);cel(cast.arm,47,79,reach,advance);
       if(clip==='skill')spark(13+advance,70,[1,3,4,7,5,4,2,1][i-5],'#96ebff')
     })
   }
   function kneel(lean,nod,hand,arm,tail){
     patch(6,70,109,14,12);cel(recover.foot);
     hinge(81,115,lean,()=>{
       box(58,69,13,16,'#080613');box(52,71,10,16,'#080613');box(85,65,14,14,lining);
       box(78,91,14,11,lining);box(46,105,11,12,ink);
       cel(recover.arm,91,67,arm);cel(recover.tail,89,94,tail);
       cel(recover.body);cel(recover.hat,57,79,nod);
       cel(recover.hand,47,114,hand)
     })
   }
   function flask(x,y){
     const rows=[3,4,4,4,3,3,4,6,7,8,8,8,8,8,8,7,6,5];
     for(const [r,w] of rows.entries()){
       box(x-w,y+r,2*w+1,1,ink);
       if(r===0||r===17)continue;
       box(x-w+1,y+r,2*w-1,1,r<4?'#a75529':r<11?'#3a8786':'#18854b');
       box(x-w+2,y+r,w,1,r<4?'#ffbe54':r<11?'#a6eae6':'#77ea75');
       if(r===10)box(x-6,y+r,13,1,'#bbffb6');
       if(r>7&&r<14)box(x-5,y+r,2,1,'#f3ffe1')
     }
   }
   function salute(lean=0,nod=0,lift=0,arm=0,tail=0,dip=0){
     hingeLeg(80,96,89,111,12);patch(7,62,92,20,15);
     cel(brim.boots);
     hinge(74,99,lean,()=>{
       box(66,34,11,14,'#080613');box(72,84,13,17,lining);box(65,76,28,21,lining);
       box(86,60,11,18,ink);box(59,54,9,8,lining);
       cel(brim.body);cel(brim.tails,85,80,tail);
       cel(brim.arm,97,67,arm);
       hinge(76,43,nod,()=>{
         cel(brim.hat);
         if(clip==='win'&&i>4&&i<9)spark(67,28,5-Math.abs(7-i),pale)
       });
       hinge(61,57,lift,()=>{
         cel(brim.hand,0,0,0,clip==='win'&&i>5?2:0,0);
         if(clip==='tonic'){
           flask(49,18);
           if(i>=6&&i<=9)spark(42,24,6-Math.abs(i-7),'#90fada')
         }
       })
     },0,dip)
   }
   const fold=[[0],[1,-3,-7,4,-4,1],[0,-6,-13,11,-8,2],[-2,-8,-21,17,-10,3]];
   switch(clip){
     case 'idle':
       stance(1.4*sin(t),2*sin(t-.9),4.5*sin(t+.35),-4*sin(t),4*cos(t+.2),1.2*sin(t+.3));
       break;
     case 'brace':
       if(i<3)stance(...fold[i+1]);
       else guard(...[[-4,-8,8,-7,2],[-3,-5,4,-4,1],[2,4,-2,3],[0]][i-3]);
       break;
     case 'guard':
       guard(.7*sin(t),2*cos(t),2*sin(t+.35),2*cos(t-.4),sin(t));
       break;
     case 'block':
       guard(...[[0,-3,-2,4],[5,4,-6,10,2],[8,7,-8,12,3],[4,0,-3,8,1],[-2,-4,3,-4],[0]][i]);break;
     case 'attack':
       if(i<3)stance(...fold[i]);
       else if(i<6)crouch(...[[4,-4,-5,-7,0],[8,-7,-7,-9,1],[3,-7,1,-13,2]][i-3]);
       else if(i<12)strike(...[[7,-5,-14,8,5],[3,-2,-6,2,2],[0,0,0,-8,0],[-2,2,3,-13,0],[0,4,5,-7,2],[3,1,2,4,5]][i-6]);
       else if(i===12)crouch(-2,4,-5,6,1);
       else stance(...fold[15-i]);
       break;
     case 'skill':
       if(i<2)stance(...fold[2*i]);
       else if(i<5)crouch(...[[-1,5,7,-6],[4,-4,-2,-4],[9,-9,-6,-9,2]][i-2]);
       else if(i<13)strike(...[[8,-6,-19,7,4],[6,-4,-11,3,4],[3,-2,-5,-3,2],[0,0,0,-6,0],
         [-1,3,2,-11,0],[-2,6,3,-8,1],[1,5,1,-3,3],[4,-4,-4,7,5]][i-5]);
       else if(i===13)crouch(-1,4,-7,-2,1);
       else stance(...fold[15-i]);
       break;
     case 'tonic':
       if(i<3)stance(...fold[i]);
       else if(i<5)guard(-2,i-8,i-3,-5,1);
       else if(i<11)salute(...[[-4,-6,-38,6,-9,3],[-1,-4,-23,1,-6,1],[2,1,-15,-4,-2,-1],
          [1,3,-12,-5,3,-1],[0,1,-19,-2,4],[0,-1,-31,4,2,2]][i-5]);
       else stance(...fold[13-i]);
       break;
     case 'hurt':
       if(!i)stance(6,5,-9,7,9,-1);
       else if(i<5)recoil(...[[3,7,-6,4],[8,13,-14,10],[4,8,-11,5],[-4,-2,6,-3]][i-1]);
       else if(i===5)crouch(3,-7,6,10,1);
       else stance(...fold[8-i]);
       break;
     case 'fall':
       if(!i)stance(5,3,-9,5,11,-1);
       else if(i<3)recoil(...(i===1?[6,10,-14,9]:[-2,-1,5,-4]));
       else if(i<5)kneel(...(i===3?[3,4,0,-11,-7]:[-4,-8,3,10,6]));
       else lie([12,-5,0][i-5]);
       break;
     case 'rise':
       if(i<3)lie([0,5,12][i]);
       else if(i<5)kneel(...(i===3?[-5,-6,0,9,6]:[2,3,3,-9,-6]));
       else if(i===5)crouch(-3,4,-5,1,1);
       else stance(...fold[8-i]);
       break;
     case 'win':
       if(i<2)stance(...fold[i]);
       else if(i<4)crouch(i-3,-3,1,-4,1);
       else salute(...[[-4,-6,-22,5,-10,3],[-1,-2,-9,2,-8,1],[3,3,3,-4,-5,-1],
          [2,6,7,-6,3,-2],[1,3,4,-3,2,-1],[0]][i-4]);
       break;
     case 'cheer':
       salute(sin(t),4*cos(t),4*cos(t),-4*sin(t+.4),3*sin(t-.9),sin(t));
       break;
     default:throw Error('Unknown Hush clip '+clip)
   }
 }
}
