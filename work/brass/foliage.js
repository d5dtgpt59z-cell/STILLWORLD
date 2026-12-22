     const variant=Number(id.split('-')[3])||0;
     let dice=1341+variant*875+(tone||'').length*97;
     const pick=n=>Math.floor(((dice=(Math.imul(1664525,dice)+1013904223)>>>0)/4294967296)*n);
     function canopy(){
       const leaves=({snow:['#263051','#3f5078','#607ba2','#96b5d4','#cee0ec','#fffbf7'],
         copper:['#351e36','#60253a','#a33a29','#d15d29','#f69a38','#ffdb77'],
         gold:['#413138','#744126','#b66625','#eaa83a','#f7d94e','#fff6a4']})[tone]||
         (variant===2?['#142638','#124149','#166454','#3f9057','#88ba59','#d7e685']:['#132437','#1b4140','#296048','#558c42','#9abc41','#e6ef83']);
       oval(25,43,14,3,'#17132d82');
       for(const j of [-1,1]){
         for(let i=0;i<5;i++)line(22+i,30,22+i+9*j,43+i%2,i===1?wood[1]:wood[3]);
         line(23,34,23+12*j,21,ink)
       }
       pillar(20,19,9,24,wood);line(23,42,25,31,wood[3]);
       if(kind==='fir'){
         for(let layer=0;layer<5;layer++){
           const h=36-6*layer,r=18-layer*3-(variant%2)*2;
           for(let j=-r;j<=r;j++){
             const len=R(10-abs(j)*8/r)+pick(3),b=h+R(abs(j)*.28)-pick(3);
             box(x+j,b-len,1,len+2,leaves[0]);
             box(x+j,b-len,1,len,leaves[1+pick(2)]);
             box(x+j,b-len,1,Math.ceil(len*.54),leaves[(j<0?3:2)+pick(2)]);
             if(!pick(3))dot(x+j,b-len,leaves[5])
           }
         }
         return
       }
       // Paint overlapping leaf masses from back to front, lit from upper left.
       const lobe=(u,v,r,light)=>{
         const clusters=[[u,v,r]];
         for(let k=0;k<9;k++){const a=k*.7;clusters.push([R(u+cos(a)*r*.78),R(v+sin(a)*r*.6),R(r*.36)+pick(3)])}
         for(const [a,b,d] of clusters)oval(a,b,d+1,Math.ceil(d*.83)+1,leaves[0]);
         for(const [a,b,d] of clusters)oval(a,b,d,Math.ceil(d*.83),leaves[1]);
         for(const [a,b,d] of clusters){
           const top=Math.max(2,Math.min(5,light+pick(2)-Number(a>u+2)));
           oval(a-1,b-1,d-1,Math.ceil(d*.65),leaves[top-1]);
           oval(a-1,b-2,Math.max(1,d-2),Math.ceil(d*.43),leaves[top]);
           for(let k=0;k<d;k++){
             const xx=a+pick(d*2)-d,yy=b+pick(d)-Math.ceil(d*.7);
             box(xx,yy,2,1,leaves[Math.max(1,top-pick(3))]);
             if(!pick(3))dot(xx-1,yy-1,leaves[Math.min(5,top+1)])
           }
         }
       };
       const tilt=[-3,2,0,4][variant%4];
       lobe(25,28,9,2);lobe(12,26+pick(4),7,3);lobe(36,23+pick(5),7,2);
       lobe(28+tilt,18,9,3);lobe(16+tilt,17,7,4);lobe(23+tilt,11,7,4);
       if(kind==='pear')for(const [a,b] of [[12,22],[23,16],[19,28],[31,26],[32,15],[14,14]]){
         oval(a,b,2,2,wood[3]);box(a-1,b-1,3,3,gold[1]);dot(a-1,b-1,cream)
       }
     }
     function pane(x,y){
       box(x-3,y-1,7,9);box(x-2,y,5,6,lamp);
       box(x-2,y,5,2,'#ffdc84');box(x-2,y,2,5,cream);
       box(x,y,1,7,wood[3]);box(x-2,y+2,5,1,wood[3]);
       box(x-4,y+7,9,2,wood[3]);box(x-3,y+7,6,1,wood[0])
     }
     function shingles(x,y,width,height,q){
       for(let i=0;i<height;i++){
         const u=Math.floor((height-i)*.4),a=x+u,b=width-2*u;
         box(a-1,y+i,b+2,1);
         box(a,y+i,b,1,q[i%4===3?3:2]);
         if(i%4!==3)for(let j=0;j<b;j++){
           const seam=(j+u+Math.floor(i/4)%2*3)%6;
           if(seam===0)continue;
           dot(a+j,y+i,q[i%4===2?2:seam===1&&i%4===0?0:1])
         }
         box(a,y+i,2,1,q[0]);box(a+b-3,y+i,3,1,q[3])
       }
       box(x-2,y+height,width+4,3);box(x-1,y+height,width+2,1,wood[1]);box(x,y+height,width*.55,1,wood[0])
     }
     function houseFront(){
       const v=variant%4,top=9+v*2;
       pillar(5,22,38,23,wood);box(7,25,34,17,stone[1]);box(31,25,10,17,stone[2]);
       for(let j=0;j<4;j++){box(7,32+3*j,35,1,stone[2]);box(9+j*5,33+3*j,4,1,stone[0])}
       pillar(v%2?6:33,top-6,7,20,stone);band(v%2?9:36,top-6,5,copper);
       shingles(3,top,42,25-top,p);
       for(const a of [6,18,29,40])pillar(a,26,3,17,wood);
       box(7,27,34,3,'#381e3d87');
       const u=v%2?34:14;
       wall(u,27,5,10,wood);roof(u,17,7,7,p);slit(u,20);
       if(v===2||v===0){wall(24,35,7,9,stone);roof(24,26,9,8,p)}
       pane(12,32);pane(35,32);
       pillar(19,31,11,14,wood);oval(24,32,5,4);box(20,33,9,11);box(21,32,7,12,p[3]);
       for(let a=21;a<28;a+=2)box(a,34,1,9,wood[2]);
       box(22,31,5,2,lamp);dot(26,38,cream);box(17,44,15,2,slate[1]);box(18,44,12,1,stone[0]);
       for(const a of [9,32])for(let j=0;j<8;j++){box(a+j,40-pick(2),1,3,green[1+pick(3)]);if(j%3===0)dot(a+j,38,red[0])}
     }
     function sailboat(){
       for(let i=0;i<4;i++)box(5+pick(8),39+i*2,22+pick(9),1,i%2?teal[1]:blue[3]);
       line(6,33,23,7,wood[3]);line(23,6,42,33,wood[3]);
       pillar(21,5,4,32,wood);flag(24,7,red);
       for(let j=0;j<20;j++){
         const w=R(3+13*sin(j*.089)),u=21-w;
         box(u-1,10+j,w+1,1);box(u,10+j,w-1,1,j===8||j===9?p[2]:stone[1]);
         box(u,10+j,Math.max(1,w-4),1,j===8||j===9?p[1]:cream);dot(u,10+j,ice);
         if(j>3){const b=R(j*.79);box(25,10+j,b,1,p[2]);box(26,10+j,b-2,1,j%6?p[1]:p[0])}
       }
       for(let j=0;j<8;j++){
         box(2+j,32+j,44-2*j,1);
         box(4+j,32+j,40-2*j,1,[wood[0],wood[3],p[2],p[3],wood[1],wood[2],wood[3],ink][j])
       }
       for(let j=10;j<=38;j+=6)dot(j,34,cream);
       line(2,31,5,36,wood[0]);line(40,34,46,28,wood[0])
     }
