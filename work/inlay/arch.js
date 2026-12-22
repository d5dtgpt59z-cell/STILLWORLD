     // Half-timbered gable, alternating shingles and box planters.
     else if(kind==='hall'){
       wall(x,45,16,10);band(x,35,17,wood);roof(x,34,18,16,p);
       for(let row=0;row<5;row++){
         const v=22+row*3,r=3+row*3;
         for(let j=-r;j<=r;j+=4){
           box(x+j,v,2,1,j<0?p[0]:p[1]);dot(x+j-1,v+1,p[3])
         }
       }
       wall(35,26,2,11);band(35,15,3,wood);
       for(const dx of [-14,-6,6,14])box(x+dx,37,1,8,wood[3]);
       for(const dx of [-10,10]){
         box(x+dx-2,38,5,5,ink);box(x+dx-1,39,3,3,lamp);
         box(x+dx,39,1,3,wood[3]);box(x+dx-1,39,1,2,cream);
         box(x+dx-3,43,7,2,wood[3]);box(x+dx-2,43,5,1,green[1]);
         dot(x+dx-2,42,red[0]);dot(x+dx+1,42,gold[0])
       }
       door(x,45);roof(x,37,5,5,wood);slit(x,27);box(x-2,31,5,1,wood[0])
     }
