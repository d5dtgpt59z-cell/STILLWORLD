const fs=require('fs');
const p='animation/orrik.cjs';
let s=fs.readFileSync(p,'utf8').replace('22,108,41,102,48,99,51,95,57,99,55,109,36,122','35,113,38,108,45,104,49,99,50,96,57,99,55,109,36,122')
.replace('63,21,85,20,86,45,76,51,64,48','63,21,85,20,86,43,78,49,73,50,63,48')
.replace('77,53,88,42,110,22,120,42,94,45,83,52','78,51,88,42,108,25,113,44,97,44,91,45,85,50')
.replace('102,29,134,29','103,48,111,33,134,29')
.replace('58,19,106,16,111,62','58,19,112,16,112,56')
.replace('box(71,94,24,11,plum);','box(71,94,28,12,plum);')
.replace('cel(ready.feet);','box(92,100,17,14,ink);box(93,101,14,12,plum);box(95,104,11,9,\'#512138\');\n     cel(ready.feet);')
.replace('box(65,88,29,15,plum);box(75,64,17,17,ink);',`box(70,87,19,13,plum);box(75,64,17,17,ink);
       for(let j=0;j<4;j++){
         const x=66+j*6;
         box(x,80,7,14,ink);box(x+1,80,5,13,j%2?'#562730':'#6a3024');
         box(x+2,82,1,9,'#aa5327');box(x+1,92,5,1,'#cd8139')
       }`)
.replace('box(80,104,11,9,plum);','box(82,106,8,7,plum);')
.replace('cel(raise.beetle,48,72,bug);',`if(clip==='tonic'){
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
         }else cel(raise.beetle,48,72,bug);`)
.replace('a clockwork beetle','a clockwork crab').replaceAll('beetle','crab');
fs.writeFileSync(p,s);
