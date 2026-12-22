   // Background masonry, with the lit side consistently on the left.
   const ember=industrial&&!/archive|vault|measure|well|abbey|library|minutes/i.test(zone);
   const brass=ember?'#ebb16c':'#b49a8a',glass=ember?'#ffad4f':inside?'#ffe695':'#6ac3cb';
   function halo(x,y,r,col){
     const shine=c.createRadialGradient(x,y,0,x,y,r);
     shine.addColorStop(0,col+'75');shine.addColorStop(1,col+'00');box(x-r,y-r,r*2,r*2,shine)
   }
   function arcade(x,y){
     // Recessed clerestory, stepped brick arch and traceries.
     for(let i=-19;i<=19;i++){
       const r=abs(i),u=floor(Math.sqrt(361-i*i)),h=u+24;
       box(x+i,y-h,1,h,r>16?'#20182f':r>13?'#95655a':'#392b4c');
       box(x+i,y-h+2,1,2,brass);
       if(r<12)box(x+i,y-h+10,1,h-13,'#171831')
     }
     for(let j=-1;j<=1;j++){
       const a=x+7*j,b=y-29+abs(j)*5;
       box(a-2,b,5,y-b-5,glass);box(a-1,b-2,3,4,glass);
       box(a-1,b+1,1,y-b-6,'#ffefc5');box(a-2,b+10,5,2,'#504053')
     }
     box(x-20,y-3,41,5,'#160f29');box(x-20,y-3,41,1,brass);box(x-17,y-1,35,1,'#7e4c47');
     halo(x,y-14,32,glass)
   }
   if(industrial||inside){
     for(let y=55;y<H;y+=76)for(let x=57;x<W-20;x+=69){
       if(!clear(x,y+5,24,55))continue;
       arcade(x,y);
       for(let j=-1;j<=1;j++){
         box(x-23,y+6+j*2,46,1,j===0?'#765040':'#251832')
       }
     }
   }
   if(water){
     for(let n=0;n<W*H/330;n++){
       const x=roll(W),y=roll(H);
       if(!clear(x,y+4,15,13))continue;
       for(let j=0;j<4;j++){
         const a=x+roll(9)-4,b=y+j*2;
         box(a,b,4+roll(7),1,j?'#85e4eb63':'#b6e6ff97');
         box(a-3,b+1,4,1,'#06174377')
       }
     }
     for(let x=6;x<W;x+=5)for(let y=1;y<H;y++){
       if(!road(x,y)&&road(x,y+1)){
         box(x,y-1,4,1,'#a1eef3');box(x-2,y-4,3,1,'#53b9ce')
       }
       if(road(x,y-1)&&!road(x,y)){
         for(let j=0;j<9;j++){
           const v=y+11+j*2;
           if(road(x,v))break;
           box(x+roll(5)-2,v,4+roll(4),1,j<4?'#110f3399':'#111b4455')
         }
       }
     }
   }
   if(!inside&&!industrial&&!water){
     // Small clumps, rather than an even grid of single flowers.
     for(let n=0;n<W*H/215;n++){
       const x=roll(W),y=roll(H);
       if(road(x,y))continue;
       const tint=snow?'#e6f6ff':dark?'#ffb771':['#ffe083','#ffe7c5','#e9aad1'][roll(3)];
       for(let i=0;i<4;i++){
         const a=x+roll(14),b=y+roll(9);
         if(road(a,b))continue;
         box(a,b,4,1,'#23264450');box(a+1,b-3,1,3,snow?'#6f849e':dark?'#81474a':'#36603b');
         box(a,b-4,2,2,tint);box(a+2,b-2,2,1,snow?'#9faabd':'#d2bf5c')
       }
     }
   }
   if(arena&&!industrial&&!inside){
     // Layer the distant ridge, near shore and skyline behind the combat line.
     const sky=c.createLinearGradient(0,0,0,62);
     sky.addColorStop(0,dark?'#302347':snow?'#496492':'#30618c');
     sky.addColorStop(1,dark?'#f18468':snow?'#ffe9dc':'#ffdf99');
     box(0,0,W,59,sky);
     for(let j=0;j<34;j++)box(roll(W),roll(37),15+roll(34),1+roll(2),'#fff4ce40');
     for(let n=0;n<3;n++){
       let drift=0;
       for(let x=0;x<W;x++){
         drift=max(-4,min(4,drift+roll(3)-1));
         const y=R(26+11*n+drift+6*Math.sin(x*.052+n)+7*Math.sin(x*.021+n*3));
         const col=(dark?['#985373','#663c61','#362c53']:['#948baa','#58668a','#314964'])[n];
         box(x,y,1,60-y,col);
         if(n===2&&x%6===0){
           if(forest||snow){
             for(let j=0;j<10;j++)box(x-floor(j/3),y-9+j,1+2*floor(j/3),1,col)
           }else{
             const h=roll(18)+4;
             box(x,y-h,8,h+6,col);box(x+1,y-h-2,4,3,col);
             if(h>15)box(x+3,y-h-7,1,7,col);
             if(roll(3))box(x+2,y-h+3,2,3,'#ffcd8d')
           }
         }
       }
     }
     if(water)for(let n=0;n<110;n++)box(roll(W),60+roll(11),roll(9)+2,1,'#ffd48c8c')
   }
