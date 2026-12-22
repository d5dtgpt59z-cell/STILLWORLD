       // The waybill names the fixture. Keep its footprint beside the post.
       c.translate(x> s.plan.width/2?-34:34,0);c.scale(2,2);
       const ink='#281a38',wood='#a25231',rim='#ffca70',white='#fff4c5';
       function bar(x,y,w,h){
         b(x-1,y-1,w+2,h+2,ink);b(x,y,w,h,wood);b(x,y,w,1,rim)
       }
       b(-15,1,30,3,'#16132b66');
       if(id==='works'){
         for(let i=0;i<12;i++){
           const r=R(Math.sqrt(144-i*i));
           b(-r-1,-i,2*r+2,1,ink);b(1-r,-i+1,2*r-2,1,i%3===0?'#873437':'#e0884d')
         }
         b(-5,-6,10,8,ink);b(-3,-8,6,8,ink);bar(4,-18,3,9);
         for(let i=-3;i<=3;i++)b(i,-2-R(2*sin(t*5+i)),1,4,i%2?rim:'#ff532f')
       }else if(id==='wood'){
         for(let j=-1;j<=1;j++){
           c.save();c.translate(j*9,Math.abs(j)*4-6);bar(-1,-5,2,8);
           b(-6,-7,13,3,ink);b(-4,-10,9,4,color);b(-2,-11,5,1,white);b(-5,-7,11,2,'#51935e');b(1,-9,2,2,white);c.restore()
         }
       }else if(id==='bay'||id==='lane'){
         for(const x of [-12,11])bar(x,-15,2,17);
         for(let i=-11;i<12;i++){
           const y=-11-R(i*i/44);
           b(i,y,1,1,rim);
           if(id==='bay'){
             if(i%3===0)b(i,y+1,1,10,color);
             for(let j=0;j<3;j++)b(i,y+2+j*3,1,1,white)
           }else if(i%7!==0)b(i+R(sin(t+i*.3)),y+1,1,6+(i+14)%3,i<0?white:color)
         }
       }else if(id==='sky'||id==='quay'){
         bar(0,-15,2,17);
         for(let j=-7;j<=7;j++){
           const r=id==='sky'?R(Math.sqrt(55-j*j)):8-Math.abs(j);
           b(-r,-14+j,r*2+2,1,ink);b(1-r,-14+j,r*2,1,j<0?white:color)
         }
         if(id==='quay'){b(0,-22,1,16,wood);b(-7,-14,16,1,wood)}
         else b(-5+R(3*sin(t)),-17,2,6,white)
       }else if(id==='city'){
         for(let j=0;j<4;j++)bar(-12,-9+j*3,24,2);
         for(let i of [-10,8])bar(i,-14,2,18);
         for(let i=0;i<16;i++){const u=i*.393;b(4*R(2*cos(u))/2,-11+4*sin(u),2,2,i%4?white:'#ea5943')}
       }else{
         for(const i of [-10,9])bar(i,-14,2,16);
         bar(-12,-4,24,3);bar(-13,-15,26,2);
         if(id==='pilgrim'){b(-6,-13,12,6,ink);b(-4,-11,7,2,color);b(2,-12,1,4,white)}
         if(id==='abbey'){bar(-1,-18,2,10);bar(-6,-9,12,2);b(-5,-6,10,2,white)}
         if(id==='rill')for(let j=-2;j<3;j++){b(j*4-1,-8,3,3,color);b(j*4,-9,2,1,'#acdc63')}
       }
