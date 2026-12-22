     // Secondary marks use an independent seed. Keep the survey stream
     // unchanged because roads, relief and shorelines consume it too.
     let hash=(a+1)*971+m*391;
     const pick=n=>Math.floor(((hash=(Math.imul(1664525,hash)+1013904223)>>>0)/4294967296)*n);
     if(water){
       for(let j=0;j<3;j++){
         const x=pick(16),y=pick(16),span=3+pick(6);
         for(let i=0;i<span;i++){
           const v=y-(i>span/2?1:0);
           dot(x+i,v,2);dot(x+i-1,v+1,0)
         }
         if(j===0&&a%3===0){dot(x+1,y,3);dot(x+2,y,4);dot(x+4,y-1,3)}
       }
     }else if(m===2||m===3){
       for(let i=0;i<5;i++){
         const x=pick(16),y=pick(16);
         dot(x,y,2);dot(x+1,y,2);dot(x,y+1,i?1:0);
         if(!i){dot(x+1,y-1,3);dot(x+2,y,1)}
       }
     }else{
       for(let i=0;i<4;i++){
         const x=pick(16),y=pick(16);
         dot(x,y,0);dot(x+1,y,0);dot(x-1,y-1,2);
         dot(x+1,y-1,2);dot(x+2,y-2,3);
         if(i===1&&a%5===0)tile[(x&15)+((y-2)&15)*16]=rgb(broken?'ffbe78':m===1?'a6dcd6':'fff1a1')
       }
     }
