const fs=require('fs'),p='animation/vesper.cjs';
let s=fs.readFileSync(p,'utf8');
s=s.replace('155,29,149,126,137,129,117,98,103,84,112,77','155,29,153,118,140,106,132,97,121,94,108,86,104,83,112,77')
.replace('54,92,80,94,98,100,128,113,155,126,155,138,55,138','54,92,80,94,96,97,112,99,128,105,157,114,157,141,55,141')
.replace('83,79,83,30,128,18,113,40,101,54,88,80','83,79,82,68,85,51,97,31,128,18,113,40,101,54,88,80')
.replace('53,62,89,52,91,76,82,80,75,85,64,93,56,88','53,62,84,53,84,71,82,80,75,85,64,93,56,88')
.replace('86,80,126,33,146,34,132,136,106,128,91,104,95,96,99,90','86,80,126,33,146,34,134,138,114,134,103,114,91,104,95,96,99,90')
.replace('78,53,140,39,139,115,99,118,77,81','78,53,140,39,139,115,88,118,77,81')
.replace('98,55,126,60,113,125,94,101,88,86,89,80,99,75','98,55,126,60,113,125,93,120,88,86,89,80,99,75')
.replace('62,60,49,45','62,60,49,45')
.replace('box(68,79,16,27,silk);','line(85,69,92,84,5,silk);box(68,79,16,27,silk);')
.replace('cel(part.fin,87,73,wing*.6);','cel(part.fin,87,73,wing*.6,-1,2);')
.replace('box(88,62,10,28,silk);','box(88,62,10,28,silk);box(86,82,14,15,silk);')
.replace('box(69,78,14,10,silk);','box(69,78,14,10,silk);')
.replace('cel(strum.wing,86,65,wing);','cel(strum.wing,86,65,wing*.65);')
.replace('if(i>=7&&i<=10){','if(i>=7&&i<=10){')
.replace('if(low&&beat>0)','if(low&&beat>0)')
.replace('const guard=cut(1,{',`const guard=cut(1,{`)
.replace('return function draw(c,clip,i,n){',`// Tiny flecks on a crossing contour stay on the hidden side of the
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
 return function draw(c,clip,i,n){`);
fs.writeFileSync(p,s)
