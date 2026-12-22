   // Live equipment sits at the same positions as the room's switches.
   if(room==='bellwalk'||room==='measure'){
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)};
     const brass='#eeb666',iron='#281932',edge='#ffdf99';
     function post(x,y,on){
       rect(x-14,y-8,28,10,iron);rect(x-7,y-57,14,54,iron);rect(x-4,y-52,4,49,'#ae6042');
       for(let j=0;j<3;j++)rect(x-10,y-15-j*5,20,3,brass);
       rect(x-12,y-66,24,26,iron);rect(x-8,y-62,16,18,on?'#fff4b4':'#976047');
       rect(x-13,y-70,26,5,brass);rect(x-7,y-74,14,4,edge);
       if(on)shine(x,y-55,75+4*Math.sin(4*t+x),'#ffbf55')
     }
     if(room==='bellwalk'){
       for(const [x,y] of [[605,799],[1066,799],[311,749],[1355,774],[171,425],[1445,451]])post(x,y,true);
       for(let i=0;i<2;i++){
         const x=i?1434:237,y=i?465:420,done=i?book.ferry:book.stairs;
         for(let j=0;j<8;j++){
           rect(x-64,y-78+j*10,124,10,iron);rect(x-62,y-78+j*10,120,6,'#996151');rect(x-62,y-78+j*10,120,2,edge)
         }
         post(x-62,y,done);post(x+62,y,done)
       }
       for(let i=0;i<2;i++){
         const x=i?1095:572,y=735;
         c.save();c.translate(x,y);c.rotate((i?-1:1)*(book.bell?0:t*.8));
         for(let j=0;j<8;j++){c.rotate(Math.PI/4);rect(-4,-27,8,18,iron);rect(-2,-26,4,14,brass)}
         for(const [r,k] of [[19,iron],[16,'#ac5f37'],[10,brass],[6,iron]]){c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
         c.restore()
       }
       for(let i=0;i<45;i++){
         const x=(i*139+22*t)%1610,y=838+i*19%109;
         if(x<551||x>1100)rect(x,y,9+i%17,2,'#91d8f490')
       }
     }else{
       for(const [x,k] of [[228,'west'],[1420,'east']]){
         rect(x-55,442,110,55,iron);rect(x-52,437,104,42,'#935333');rect(x-52,439,104,3,brass);
         for(const d of [-1,1]){rect(x+d*14-12,444,24,26,edge);for(let j=0;j<4;j++)rect(x+d*14-9,449+j*5,17,2,'#a96247')}
         post(x-46,471,book[k])
       }
       for(let j=-3;j<=3;j++)shine(pic.width/2+j*52*(plan.unit||3),189+12*Math.abs(j),75+8*Math.sin(3*t+j),'#ffb449')
     }
   }
