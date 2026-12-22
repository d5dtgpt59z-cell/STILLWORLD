const fs=require('fs'),p='animation/orrik.cjs';
let s=fs.readFileSync(p,'utf8')
.replace("const {hinge,cel,box,line,spark}=paint(c),t=2*PI*i/n;",`const {hinge,cel,box,line,spark}=paint(c),t=2*PI*i/n;
   function patch(f,x,y,w,h){
     c.drawImage(art.sheet,f%4*160+x,(f>>2)*144+y,w,h,x,y,w,h)
   }`)
.replace("box(92,100,17,14,ink);box(93,101,14,12,plum);box(95,104,11,9,'#512138');","patch(0,66,96,32,14);\n     patch(0,101,100,9,12);")
.replace('box(71,94,28,12,plum);','')
.replace('box(64,98,28,9,plum);','')
.replace('cel(guard.feet);','patch(1,64,98,28,9);cel(guard.feet);')
.replace('box(64,97,26,10,plum);','')
.replace('cel(wind.feet);','patch(4,64,97,26,10);cel(wind.feet);')
.replace('cel(raise.feet);','patch(5,66,92,28,9);cel(raise.feet);')
.replace('box(70,87,19,13,plum);','box(70,87,19,6,plum);')
.replace('box(81,78,12,11,plum);cel(raise.arms);','box(81,78,12,11,plum);cel(raise.arms);')
.replace('cel(put.feet);','patch(6,66,98,42,16);cel(put.feet);')
.replace('cel(cheer.foot);','patch(7,82,97,14,21);cel(cheer.foot);')
.replace('box(82,106,8,7,plum);','')
.replace('cel(hurt.foot);box(71,106,12,10,ink);','patch(2,70,104,14,12);cel(hurt.foot);')
.replace("const cheer=cut(7,{",`// The heel of the support claw is carried with his raised arm.
 raise.body.getContext('2d').clearRect(0,71,62,24);
 const cheer=cut(7,{`)
.replace("box(96,76,10,14,plum);","box(96,76,11,15,plum);")
.replace("line(58,89,53-reach,94,8,ink);","line(58,89,53-reach,94,8,ink);")
.replace("line(59,91,53-reach,95,2,'#ea542a');",`line(59,91,53-reach,95,2,'#ea542a');
         if(reach>3){
           for(let j=0;j<reach;j+=5){
             const x=56-j,y=90+R(4*j/reach);
             line(x-1,y-1,x+2,y+6,2,plum);line(x-1,y-1,x+1,y+3,1,'#bc4638');
             box(x-1,y-1,1,2,'#f99538')
           }
         }`)
.replace('[6,-6,-10,-13,-11,12,2]','[6,-6,-10,-13,-11,12,2]')
.replace('[-9,8,35,28,-14,-8,1,15]','[-9,8,35,28,-14,-8,1,13]')
.replace('[-8,7,34,28,-11,-9,2,14]','[-8,7,34,28,-11,-9,2,12]');
fs.writeFileSync(p,s)
