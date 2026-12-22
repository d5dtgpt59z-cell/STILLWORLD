     // Short highlights and deep undersides on surfaces broad enough for them.
     // Work on the cached stamp once, including the smallest puzzle fittings.
     if(!['tree','pear','fir'].includes(kind)){
       const frame=c.getImageData(0,0,48,48),bits=frame.data,raw=new Uint32Array(bits.buffer.slice(0));
       for(let v=1;v<47;v++)for(let u=1;u<47;u++){
         const i=u+48*v,n=i*4,k=raw[i];
         if(bits[n+3]!==255||bits[n]+bits[n+1]+bits[n+2]<172)continue;
         const edge=(a)=>raw[i+a]!==k;
         let lift=0;
         if(!edge(48)&&edge(-48))lift=23;
         if(!edge(-48)&&edge(48))lift=-22;
         if(edge(-1)&&!edge(1))lift+=15;
         if(edge(1)&&!edge(-1))lift-=19;
         if(!edge(-1)&&!edge(1)&&!edge(-48)&&!edge(48))lift+=pick(12)===0?16:0;
         const shade=Math.min(1,(u+v-33)/55);
         bits[n]+=lift-shade*10;bits[n+1]+=lift-shade*16;bits[n+2]+=lift*.48+shade*8
       }
       c.putImageData(frame,0,0)
     }
     function brassNail(a,b){box(a,b,2,2,wood[3]);dot(a,b,cream)}
     if(['quaybell','sunbell','moonbell'].includes(kind)){
       shingles(3,4,42,6,p);band(24,10,20,wood);
       if(kind!=='quaybell'){disk(24,8,6,gold);star(24,8)}
       for(const d of [-1,1]){
         const u=24+d*14;
         pillar(u-4,33,9,8,slate);brassNail(u,36);
         line(u,20,24+7*d,13,wood[1]);line(u,19,24+7*d,12,wood[0])
       }
       line(33,16,36,31,wood[0]);box(35,30,3,5,red[1]);box(19,26,2,4,cream);box(17,31,4,1,gold[0])
     }else if(kind==='capstan'||kind==='spool'){
       for(let j=0;j<4;j++)for(let i=0;i<6;i++){
         let u=15+3*i+(j%2),v=24+j*3;
         dot(u,v,wood[3]);dot(u+1,v-1,kind==='spool'?p[0]:wood[0])
       }
       for(const u of [9,14,33,38])brassNail(u,41);
       line(32,33,42,40,wood[3]);line(32,32,42,39,cream);box(40,40,6,2,wood[1])
     }else if(kind==='rail'||kind==='wire'){
       for(let u of [11,37]){
         if(kind==='wire'){band(u,10,7,wood);for(let i of [-4,4]){box(u+i-1,6,3,4,teal[2]);box(u+i-1,6,3,2,teal[0])}}
         for(let j=0;j<9;j++){let a=u-5+pick(10),b=40+pick(5);box(a,b,3,2,green[3]);dot(a,b,green[0])}
         brassNail(u,kind==='rail'?25:19)
       }
       if(kind==='rail'){line(31,23,20,42,wood[0]);line(32,23,21,42,wood[2]);line(31,23,37,19,slate[1]);line(37,19,35,16,ice);box(30,16,6,1,slate[0])}
     }else if(kind==='postbox'){
       box(11,13,27,3,wood[3]);box(13,13,22,1,gold[1]);
       for(const u of [14,33]){brassNail(u,23);brassNail(u,30)}
       line(19,25,24,28,wood[2]);line(24,28,28,25,wood[2]);dot(24,28,red[2])
     }else if(kind==='oven'){
       for(let i=0;i<12;i++){
         let a=PI*i/11,u=23+R(cos(a)*11),v=32-R(sin(a)*11);
         box(u-1,v-1,3,3,stone[2]);box(u-1,v-1,3,1,stone[0])
       }
       for(let i=0;i<8;i++){let a=16+pick(15);box(a,35+pick(3),2,1,copper[1]);dot(a,36,cream)}
       for(let i=0;i<3;i++)brassNail(31+i*3,9+i*3)
     }else if(['survey','board','ledger'].includes(kind)){
       shingles(4,4,41,6,kind==='survey'?teal:p);
       for(let a of [10,37]){pillar(a-4,37,9,8,slate);brassNail(a,40);brassNail(a,12)}
       if(kind==='survey'){line(13,30,21,26,red[2]);dot(22,26,red[2]);dot(19,27,cream)}
     }else if(kind==='organ'){
       for(let i=0;i<7;i++){const u=9+i*5;box(u,26,5,2,copper[2]);box(u,26,3,1,gold[0]);brassNail(u+1,42)}
       for(const u of [5,39]){pillar(u-1,15,6,26,wood);oval(u+2,15,3,3,gold[1]);dot(u+1,14,cream);box(u,23,2,11,copper[1])}
     }else if(kind==='beacon'){
       base(7,slate);band(24,36,4,copper);box(22,24,5,3,cream);dot(23,23,ice);
       line(19,28,24,34,wood[1]);line(29,28,24,34,wood[2])
     }else if(kind==='lightTower'||kind==='spire'){
       for(let y=20;y<=37;y+=4){const u=17+y%3*4;box(u,y,4,1,'#5325367e');box(u,y+1,3,1,'#fff6cc63')}
       for(let u of [15,30])pillar(u,35,5,10,slate);
       if(kind==='lightTower'){
         band(24,16,11,slate);for(let a=14;a<=34;a+=4)box(a,12,1,5,ink);
         box(13,12,23,1,copper[1]);box(21,9,6,4,cream);box(22,8,2,6,ice);
         slit(23,20);slit(26,29);box(29,23,2,9,stone[3])
       }
     }else if(kind==='gear'){
       for(let j=0;j<12;j++){
         const t=j*PI/6;let u=R(24+cos(t)*13),v=R(25+sin(t)*13);brassNail(u,v);dot(u-1,v,copper[0])
       }
     }else if(kind==='stone'){
       oval(17,32,6,4,slate[1]);box(16,28,8,2,slate[0]);line(25,26,31,30,slate[3]);line(31,31,28,36,slate[3]);line(28,36,31,41,ink);
       for(let j=0;j<19;j++){const u=9+pick(27),v=38+pick(6);box(u,v,3,2,slate[3]);dot(u,v,slate[0])}
     }else if(kind==='train'){
       for(const u of [9,14])box(u,17,3,1,wood[3]);
       for(let j=0;j<5;j++)line(34+j,39,40+j,44,j%2?wood[3]:copper[1]);
       for(let a=8;a<=37;a+=5)brassNail(a,32);
       box(39,22,6,2,copper[2]);box(40,24,4,3,cream);star(42,25,cream)
     }
     if(kind==='wire'){
       // Ceramic insulators, cross arm and a slack return line.
       for(const a of [11,37]){
         for(const u of [a-4,a+4]){box(u-1,15,3,3,teal[2]);box(u-1,15,3,1,ice)}
         line(a-6,18,a+6,18,wood[0]);line(a-5,19,a,24,wood[3]);line(a+5,19,a,24,wood[3])
       }
       for(let i=0;i<26;i++)dot(11+i,7+sin(i*.12)*5,night)
     }
