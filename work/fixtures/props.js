     // The fixture is a reusable 48px transparent stamp, registered at its feet.
     // Each ramp goes from the sunward highlight to the shaded side.
     function pillar(x,y,w,h,q=wood){
       box(x,y,w,h);box(x+1,y+1,w-2,h-2,q[2]);box(x+1,y+1,w-2,1,q[0]);box(x+1,y+2,1,h-3,q[1]);box(x+w-2,y+2,1,h-3,q[3])
     }
     function disk(x,y,r,q=p){
       for(const [s,k] of [[0,ink],[1,q[3]],[2,q[1]],[4,q[3]],[5,night]])if(r>=s)oval(x,y,r-s,r-s,k);
       line(x-3,y-r+2,x+2,y-r+2,q[0])
     }
     function pinion(x,y,r,q){
       disk(x,y,r,q);
       for(let i=0;i<8;i++){
         const a=PI*i/4,u=R((r-1)*cos(a)),v=R((r-1)*sin(a));
         line(x,y,x+u,y+v,q[1]);dot(x+u,y+v,q[0])
       }
       oval(x,y,4,4);oval(x,y,3,3,copper[1]);oval(x,y,2,2,gold[2]);dot(x-1,y-1,cream)
     }
     function base(r=16,q=stone){pillar(24-r,39,2*r+1,7,q);box(26,42,r-3,2,q[3]);box(26-r,43,6,1,q[1])}
     function chart(a,b){
       box(a,b,24,16);box(a+1,b+1,22,14,stone[1]);box(a+2,b+1,20,13,cream);
       for(let j=0;j<3;j++){
         line(a+5+j*6,b+1,a+5+j*6,b+13,stone[1]);line(a+2,b+3+j*4,a+21,b+3+j*4,stone[1])
       }
       for(let j=0;j<12;j++){let u=a+3+j,v=b+10-R(3*sin(j*.48));box(u,v-3,1,4,teal[2]);dot(u,v,blue[2])}
       box(a+17,b+3,1,7,red[2]);box(a+15,b+6,5,1,red[2]);dot(a+17,b+6,cream)
     }
     function bell(x,y,q){
       oval(x,y+3,9,5);oval(x,y+4,7,4,q[1]);
       for(let i=0;i<13;i++){const r=6+floor(i*i/30);box(x-r-1,y+4+i,2*r+3,1);box(x-r,y+4+i,2*r+1,1,q[2]);box(x-r,y+4+i,r,1,q[1]);box(x-r+2,y+4+i,2,1,q[0])}
       band(x,y+15,13,q);oval(x,y+19,3,3);oval(x,y+19,2,2,gold[2])
     }
     const {floor,abs}=Math;
     if(kind==='capstan'||kind==='spool'){
       base(18,slate);
       oval(24,38,16,5);oval(24,37,14,4,copper[1]);pillar(14,19,21,20,copper);
       for(let j=0;j<5;j++){const v=23+j*3;oval(24,v,11,3,wood[3]);oval(24,v-1,11,2,kind==='spool'?p[1]:wood[1]);line(15,v-2,21,v-1,cream)}
       oval(24,19,15,5);oval(24,18,13,4,copper[1]);oval(24,18,9,3,copper[3]);
       if(kind==='capstan')for(const d of [-1,1]){
         for(let j=-1;j<=1;j++)line(5,17-8*d+j,43,17+8*d+j,j===0?gold[1]:ink);
         for(const u of [-1,1])pillar(22+18*d,14+u*8,5,6,wood)
       }
       oval(24,16,6,4);oval(24,15,5,3,gold[2]);box(21,13,5,2,cream)
     }else if(kind==='oven'){
       base(20);pillar(30,6,9,24,copper);band(34,5,6,stone);
       oval(23,27,18,16);oval(23,26,16,14,copper[2]);box(5,25,37,14);box(6,25,35,14,copper[2]);
       for(let j=0;j<6;j++)for(let a=-2;a<=2;a++){
         let u=20+a*7+j%2*3,v=14+4*j;if(abs(u-20)>8+j*2)continue;
         box(u,v,6,3,(j+a)%3?stone[1]:teal[2]);box(u,v,6,1,(j+a)%3?cream:ice)
       }
       oval(23,31,12,10,wood[3]);oval(23,32,9,9);box(14,31,19,8);
       for(let i=0;i<6;i++){box(15+3*i,37-i%3,3,2,red[2]);dot(16+3*i,36-i%3,lamp)}
       band(23,39,19,wood);for(let i=0;i<3;i++)box(7+i*5,42,4,3,teal[1])
     }else if(kind==='survey'||kind==='ledger'||kind==='board'){
       for(let a of [8,35])pillar(a,9,6,36);
       pillar(5,12,38,24,wood);band(24,9,21,copper);
       if(kind==='survey')chart(10,16);
       else for(let i=0;i<3;i++){
         let u=9+i*9,v=16+i%2*3;box(u,v,8,13,cream);
         for(let j=0;j<4;j++)box(u+1,v+2+2*j,5-j%2,1,wood[1]);box(u+3,v-1,2,2,p[2])
       }
       if(kind==='survey'){disk(35,30,7,gold);line(32,34,38,26,red[0]);dot(35,30,cream)}
       else {box(31,29,4,4,red[2]);dot(32,30,cream)}
     }else if(kind==='stair'||kind==='ladder'){
       for(let i=0;i<7;i++){
         const a=kind==='ladder'?10:8+i,b=18+i*4;
         pillar(24-a,b,2*a+1,5,kind==='ladder'?wood:slate);
         for(let d of [-1,1]){box(22+a*d,b-5,4,9);box(23+a*d,b-4,2,7,copper[1]);dot(23+a*d,b-4,cream)}
       }
       for(const d of [-1,1]){pillar(22+d*9,5,5,14);box(23+d*9,6,3,3,gold[1])}
       if(kind==='stair'){box(16,7,17,4);box(17,8,15,1,gold[1])}
     }else if(kind==='quaybell'||kind==='sunbell'||kind==='moonbell'){
       base(18,wood);for(const u of [7,36])pillar(u,11,6,31);
       pillar(4,8,41,6);box(22,13,5,6);bell(24,17,p);
       if(kind!=='quaybell'){oval(24,8,6,6);oval(24,8,5,5,p[0]);if(kind==='moonbell')oval(26,7,4,4,night);else star(24,8,gold[2])}
     }else if(kind==='diver'){
       base(18,wood);disk(24,10,6,copper);bell(24,15,copper);band(24,36,15,copper);
       disk(24,26,7,gold);oval(24,26,4,4,blue[3]);line(21,26,24,23,ice)
     }else if(kind==='organ'){
       base(20);pillar(6,21,37,20);
       for(let j=-3;j<=3;j++){
         const u=22+j*5,v=4+abs(j)*4;
         pillar(u,v,5,31-v,slate);box(u+1,v+2,1,28-v,ice);box(u+1,v+4,3,3);box(u,v+10,5,1,gold[1])
       }
       band(24,30,19,wood);
       for(let j=0;j<11;j++){let u=8+j*3;box(u,34,2,6,cream);if(j%4)box(u+1,34,2,3,night)}
     }else if(kind==='train'){
       base(20,slate);pillar(5,10,16,26,p);band(13,8,11,copper);box(8,14,10,9);box(9,15,4,7,lamp);box(14,15,3,7,cream);
       pillar(28,10,7,14,slate);band(31,9,5,copper);pillar(19,20,20,14,slate);
       for(let i=0;i<3;i++)pillar(20+i*7,20,3,14,copper);
       band(24,33,21,p);for(let j=0;j<3;j++)pinion(11+12*j,39,6,copper);
       line(10,40,35,40,cream);box(39,24,4,5,lamp);dot(41,25,cream)
     }else if(kind==='crane'){
       base();pillar(8,11,8,30);pillar(5,8,39,6);line(14,25,28,12,wood[0]);line(14,26,28,13,ink);
       box(36,12,2,16);disk(37,29,4,gold);box(34,26,2,3,cream);pinion(15,32,9,copper)
     }else if(kind==='valve'||kind==='clockface'||kind==='seal'){
       base(12);pillar(20,22,9,19,copper);
       if(kind==='valve')pinion(24,24,15,p);
       if(kind==='clockface'){disk(24,22,16,p);clock(24,22,11,gold);line(24,22,tone==='blue'?17:31,16,ink)}
       if(kind==='seal'){disk(24,22,15,p);if(tone==='gold')star(24,22);
         else if(tone==='green'){box(23,19,3,11,wood[1]);fir(24,29,14,green)}
         else for(let i=0;i<5;i++)oval(24+R(5*cos(i*1.257)),22+R(5*sin(i*1.257)),3,3,red[0]);
         dot(24,22,cream)}
     }else if(kind==='gauge'||kind==='signal'||kind==='chain'){
       base(11);pillar(20,5,8,36,wood);band(24,5,7,copper);
       if(kind==='chain'){for(let i=0;i<6;i++){oval(24,11+i*5,4,5);oval(24,11+i*5,3,4,p[1]);oval(24,11+i*5,1,2)}}
       else if(kind==='signal'){pillar(16,8,17,22,slate);oval(24,18,6,6);oval(24,18,5,5,p[1]);box(21,15,3,2,cream);}
       else{box(22,10,4,29,cream);for(let i=0;i<9;i++)box(22,12+3*i,i%2?2:4,1,ink);box(15,22,19,4,p[2]);box(16,22,17,1,p[0]);flag(25,3,p)}
     }else if(kind==='lever'||kind==='press'){
       base(16,slate);pillar(12,30,25,11,copper);
       if(kind==='press'){for(let u of [11,33])pillar(u,11,5,26);band(24,10,16,wood);
         pillar(21,6,7,18,slate);band(24,23,10,copper);band(24,6,12,copper);box(15,29,19,2,cream)}
       else{for(let i=-2;i<=2;i++)line(24+i,34,12+i,13,abs(i)===2?ink:slate[1]);
         disk(24,33,7,copper);oval(12,12,6,6);oval(12,12,5,5,p[2]);box(9,9,4,2,p[0])}
     }else if(kind==='scales'||kind==='weight'){
       base(14);if(kind==='weight'){
         disk(24,19,7,gold);
         for(let i=0;i<18;i++){const r=6+floor(i/3);box(23-r,22+i,r*2+3,1);box(24-r,22+i,r*2+1,1,gold[2]);box(26-r,22+i,3,1,gold[0])}
         band(24,37,13,gold)
       }else{
         pillar(21,8,7,33,copper);band(24,12,18,gold);oval(24,9,3,4,gold[0]);
         for(const u of [10,38]){
           line(u,14,u-7,28,wood[1]);line(u,14,u+7,28,wood[1]);
           oval(u,29,8,4);oval(u,29,7,3,gold[2]);box(u-7,27,15,2,cream)
         }
       }
     }else if(kind==='horn'||kind==='cylinder'){
       base(14);pillar(10,31,29,11,wood);band(24,30,16,copper);
       for(let j=0;j<14;j++){let r=2+floor(j*j/24);box(17+j,25-j-r,4,r*2+3);box(18+j,26-j-r,2,r*2,gold[1])}
       oval(33,14,8,12);oval(33,14,7,11,gold[0]);oval(34,14,6,9,copper[2]);oval(35,14,4,7,wood[3]);
       box(16,24,5,7,copper[1]);box(17,24,1,7,cream);if(kind==='cylinder'){pillar(8,24,20,7,slate);for(let u=12;u<27;u+=3)box(u,25,1,5,cream)}
       else box(21,35,6,4,gold[1])
     }else if(kind==='circuit'||kind==='bellows'){
       base(17,slate);pillar(8,16,33,25,copper);
       if(kind==='circuit'){
         box(11,19,27,17,teal[3]);for(let j=0;j<3;j++){let u=15+j*9;box(u,21,2,12,gold[1]);box(u-2,20+4*j,6,4,teal[0]);box(u-2,36,5,2,lamp)}
       }else{
         for(let j=0;j<7;j++){box(12,19+3*j,24,2,wood[3]);box(13,19+3*j,21,1,wood[0])}
         pillar(18,7,11,10,copper);band(23,6,8,gold)
       }
     }else if(kind==='rope'||kind==='shell'||kind==='stone'||kind==='flowers'){
       oval(24,42,18,4,'#15183177');
       if(kind==='rope'){
         for(let j=0;j<4;j++){oval(22,38-j*3,14,5,wood[3]);oval(22,37-j*3,13,4,wood[0]);oval(22,37-j*3,9,2,wood[2])}
         line(30,26,42,40,cream);line(30,27,42,41,wood[2]);box(14,28,4,12,red[2])
       }else if(kind==='shell'){
         oval(24,32,13,12);oval(24,31,12,11,stone[1]);
         for(let j=0;j<70;j++){const a=j*.19,r=j/6;let u=24+cos(a)*r,v=31+sin(a)*r;box(u,v,2,2,wood[2]);dot(u,v-1,cream)}
       }else if(kind==='stone'){
         oval(24,34,14,10);oval(24,33,13,9,slate[2]);oval(21,30,9,6,slate[1]);line(16,28,23,27,ice);
         for(let j=0;j<9;j++)box(16+j*2,35+sin(j)*2,2,2,teal[0])
       }else for(let j=0;j<8;j++){
         const u=10+4*j,v=28+(j*5%9);line(24,42,u,v,green[2]);oval(u,v,3,3,j%2?red[0]:cream);dot(u,v,gold[2])
       }
     }else if(kind==='basket'||kind==='sacks'||kind==='bag'){
       oval(24,42,16,3,wood[3]);
       if(kind==='basket'){
         oval(24,28,12,11);oval(24,28,10,9,wood[0]);oval(24,29,9,8,night);
         pillar(10,28,29,16,wood);band(24,27,16,p);
         for(let i=0;i<4;i++)for(let j=0;j<5;j++)box(12+j*5+i%2,31+i*3,4,2,i%2?p[1]:p[2])
       }else for(let u of kind==='bag'?[24]:[14,32,24]){
         let v=u===24?33:29;oval(u,v,10,12);oval(u,v,9,11,wood[1]);oval(u-3,v,5,10,wood[0]);pillar(u-6,v-18,12,9,wood);
         band(u,v-12,7,p);box(u-5,v-4,10,7,cream);line(u-5,v-4,u,v,wood[2]);line(u,v,u+4,v-4,wood[2]);box(u-1,v,3,2,red[2])
       }
     }else if(kind==='chest'||kind==='postbox'){
       if(kind==='postbox'){
         pillar(20,25,9,20,wood);oval(24,18,12,10);oval(24,18,11,9,p[1]);pillar(12,18,25,16,p);
         box(15,17,18,4);box(16,21,16,1,cream);box(19,25,10,5,cream);band(24,32,14,wood)
       }else{
         oval(24,29,16,9);oval(24,29,15,8,wood[1]);pillar(8,28,33,16,wood);
         for(let u of [12,32])pillar(u,23,5,20,gold);
         band(24,31,16,gold);pillar(21,31,7,8,gold);box(23,34,3,3)
       }
     }else if(kind==='arrow'||kind==='rail'||kind==='wire'){
       if(kind==='arrow'){
         pillar(21,10,7,35);flag(25,10,p);
         for(const d of [-1,1]){
           const v=21+d*5;pillar(10,v,29,9,wood);
           for(let i=0;i<5;i++)box(23+d*(13+i),v+i,4,9-i*2,wood[1]);
           line(16,v+4,30,v+4,cream);line(23+6*d,v+2,23+9*d,v+4,cream)
         }
       }else{
         for(let u of [8,34])pillar(u,kind==='rail'?23:10,6,35-(kind==='rail'?13:0));
         if(kind==='rail'){pillar(4,24,40,6);pillar(6,34,36,4);box(21,28,6,7,p[1])}
         else for(let j=0;j<2;j++)for(let i=0;i<=26;i++)box(11+i,12+7*j+sin(i*.12)*5,1,2,j?ink:copper[1])
       }
     }else if(kind==='runner'){
       for(let i=0;i<22;i++){
         const a=8+floor(i*.28);
         box(23-a,21+i,2*a+3,1);box(24-a,21+i,2*a+1,1,red[2]);
         for(const d of [-1,1])dot(24+d*(a-2),21+i,gold[1])
       }
       for(let j=-6;j<=6;j++)for(const d of [-1,1])dot(24+j,31+d*(6-abs(j)),cream);
       for(let j=11;j<39;j+=2)box(j,43,1,3,gold[1])
     }else if(kind==='tickets'){
       base(17,wood);for(let i=0;i<3;i++){const u=11+i*9,v=23+i%2*3;pillar(u,v,9,17,p);box(u+2,v+2,5,12,cream);box(u+2,v+5,5,1,wood[2]);box(u+3,v+9,3,3,red[2])}
     }else if(kind==='fox'||kind==='owl'){
       const q=kind==='fox'?copper:stone;
       oval(24,42,13,3,night);oval(24,35,9,9);oval(24,35,8,8,q[1]);
       if(kind==='fox'){oval(35,36,7,5,q[1]);oval(40,33,4,4,cream)}
       for(let u of [16,32]){pillar(u-2,15,5,12,q)}
       oval(24,27,12,9);oval(24,27,11,8,q[1]);
       for(let u of [19,29]){oval(u,28,4,4,cream);oval(u,28,2,3,ink);dot(u,27,ice)}
       box(22,31,4,2,ink)
     }else if(kind==='doorway'){
       arch(24,45,14,34,stone);pillar(15,21,19,24,p);band(24,18,10,copper);box(29,32,3,3,gold[0]);box(19,24,10,3,cream)
