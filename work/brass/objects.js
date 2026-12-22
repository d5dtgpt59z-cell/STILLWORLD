     if(kind==='sorting'){
       for(const u of [8,40]){
         wall(u,45,5,27,stone);band(u,43,6,copper);band(u,24,6,wood);
         roof(u,17,6,8,red);pin(u,9);pane(u,28);
         box(u-3,39,7,2,stone[3]);box(u-3,39,4,1,stone[0])
       }
       arch(24,45,10,23,stone);shingles(8,11,33,11,red);
       disk(24,18,7,gold);box(19,16,11,6,cream);line(19,16,24,19,copper[3]);line(24,19,29,16,copper[3]);dot(24,19,red[1]);
       for(let u of [12,35]){box(u,26,2,5,wood[3]);box(u-1,29,4,5,wood[3]);box(u,30,2,3,cream)}
     }else
