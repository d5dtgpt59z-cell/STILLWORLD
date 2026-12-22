const fs=require('fs');
const path='animation/noll.cjs';
let s=fs.readFileSync(path,'utf8').replace('flecks:[28,78,54,83,54,95,42,114,34,108]','flecks:[28,78,56,83,55,92,52,97,51,111,34,108]')
.replace('cuff:[51,93,68,92,71,98,70,110,52,110]', 'cuff:[51,95,67,92,70,98,70,110,51,111]')
.replace('arm:[54,91,73,92,82,95,91,100,101,107,76,108,70,112,56,111]', 'arm:[54,91,72,92,81,97,90,101,101,110,97,111,79,110,70,115,56,111]')
.replace('face:[61,49,127,44,137,111,115,110,104,110,95,105,62,94]', 'face:[61,49,127,44,142,112,117,111,104,111,95,105,62,94]')
.replace('light:[28,59,66,55,55,73,48,78,36,76]', 'light:[28,59,52,55,50,72,47,78,34,78]')
.replace('stars:[108,54,130,58,134,82,116,79]', 'stars:[109,54,130,58,134,82,116,79,110,72]')
.replace('face:[32,41,117,42,119,100,91,105,84,109,49,101]', 'face:[53,41,117,42,118,79,92,103,84,109,54,101,56,83,49,75]')
.replace('63,79,38','63,77,42')
.replace('seam(62,97,33);box(55,103,39,18,plum);box(66,92,10,7,ink);','seam(62,97,33);box(55,103,39,18,plum);box(62,91,20,14,ink);')
.replace('seam(78,76,22);cel(pain.body);','box(79,74,24,12,plum);cel(pain.body);')
.replace('seam(78,115,30);cel(gather.sole);','seam(81,111,38);box(72,115,37,10,plum);cel(gather.sole);')
.replace('line(71,119,81-reach,118,6,iris);','line(71-reach,119,81,118,6,iris);')
.replace('seam(60,98,31);box(88,92,11,18,iris);box(53,97,12,12,iris);','seam(60,96,36);box(89,93,10,18,iris);box(53,97,12,12,iris);')
.replace('seam(81,114,31);cel(lash.sole);box(86,98,24,22,plum);','seam(81,114,31);cel(lash.sole);box(81,101,44,15,plum);\n     line(114,106,126,110,7,iris);')
.replace('const x=61-thrust,y=102+R((angle*.15)-11*sin(thrust/21*PI));','const x=61-thrust,y=clip===\'attack\'?101+R(angle*.1-23*sin(thrust/28*PI)):102-R(1.5*thrust);')
.replace('const bend=thrust>0?11:0;','const bend=thrust>0?10:0;')
.replace(/     for\(const \[dy,d,col\][\s\S]*?const px=thrust>0\?x\+1:x;/,`     for(let j=x+3;j<=103;j++){
       const u=(j-x-3)/(100-x),v=1-u;
       const center=y*v+108*u-13*u*v;
       const radius=R(8-5*u);
       const y0=R(center-radius);
       box(j,y0,1,2*radius+2,ink);
       box(j,y0+1,1,2*radius,iris);
       box(j,y0+radius,1,Math.max(radius-2,1),plum);
       box(j,y0+radius*2,1,1,'#7664b4');
       box(j,y0+1,1,1,u<.35?'#fcb8a4':'#9c66bb');
       if(u<.2)box(j,y0+2,1,1,'#ba6fad');
       if(u<.42)box(j,y0+radius*2-1,1,1,'#99cfeb')
     }
     if(clip==='skill')cel(lash.arm,82,105,angle*.3,-thrust/2,-thrust/2);
     const px=x;`)
.replace('cel(lash.cuff,62,102,-angle,-thrust,0)','cel(lash.cuff,62,102,-angle,-thrust,y-102)')
.replace('box(px-6,y-6,13,13,ink);','box(px-6,y-6,13,13,ink);')
.replace('const u=i<=8?1:0;\n       if(u){','if(i<=8){')
.replace('}else{bubble(px,y,4);bubble(px-7,y-bend-2)}','}else{bubble(px+3,y,5);bubble(px-7,y-bend-2)}')
.replace('else if(i<5)recover(2,3,-1);','else if(i<5)recover(5-i,2*i-4,i-5);')
.replace('if(i===8||i===9)cel(lash.flecks,49,101,8,-thrust-1,y-102)','if(i===8||i===9)cel(lash.flecks,49,101,8,-thrust-2,y-102)')
.replace('const home=cut(0,{','const home=cut(0,{')
.replace('return (c,clip,i,n)=>{',`// Ignore individual flecks from the unused cast of the thimble
 // and the three droplets blown back on a hit.
 lash.body.getContext('2d').clearRect(0,0,76,116);
 pain.body.getContext('2d').clearRect(0,40,52,47);
 return (c,clip,i,n)=>{`)
fs.writeFileSync(path,s)
