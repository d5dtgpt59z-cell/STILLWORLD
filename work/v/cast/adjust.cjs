const fs=require("fs"),p='animation/hush.cjs';
let s=fs.readFileSync(p,'utf8')
.replace('tail:[82,91,93,78,106,74,132,107,126,131,102,126,89,126]','tail:[77,88,87,78,102,75,132,107,127,115,111,116,102,112,97,112,96,125,87,125,80,109]')
.replace('echo:[64,10,153,11,153,108,129,104,115,99,104,98,104,91,110,91,108,86,94,84,89,81,94,77,95,74,90,69,79,66,71,61,72,58,82,55,81,51,67,45]', 'echo:[67,10,153,11,153,108,130,104,118,98,110,97,102,91,102,89,111,88,106,83,95,81,88,76,94,72,92,69,83,66,76,64,71,60,80,56,82,53,72,47,66,45]')
.replace('   // Preserve','   // Preserve')
.replace(' // Preserve the narrow',` // Keep the cold rim of the apparition on the layer that trails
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
 // Preserve the narrow`)
.replace('hingeLeg(83,88,94,107,15);','hingeLeg(83,88,94,107,15);patch(1,99,113,13,16);')
.replace('hingeLeg(88,96,111,114,14);','hingeLeg(88,96,111,114,14);')
.replace('       line(78,70,91,77,8,ink);',`       cel(thrown.hand,74,60,174+flutter*.42,30,28);
       hingeLeg(87,77,103,84,7);
       line(78,70,91,77,8,ink);`)
.replace("       cel(cast.body);cel(cast.cape,87,95,flutter);",`       line(99,81,98,86,3,'#ea9d65');
       box(91,92,17,6,lining);
       cel(cast.body);
       cel(cast.cape,87,95,flutter);`)
.replace("       cel(cast.hat,54,63,nod);","       patch(5,68,61,8,6);cel(cast.hat,54,63,nod);")
.replace("       box(52,71,10,16,'#080613');","       box(58,69,13,16,'#080613');box(52,71,10,16,'#080613');")
.replace('       box(66,34,11,14,\'#080613\');',`       box(66,34,11,14,'#080613');box(72,84,13,17,lining);`)
.replace('cel(brim.hand);','cel(brim.hand,0,0,0,clip===\'win\'&&i>5?2:0,0);')
.replace('gold=\'#ffc978\',pale=\'#ffebad\';','gold=\'#ffc978\',pale=\'#ffebad\';')
fs.writeFileSync(p,s)
