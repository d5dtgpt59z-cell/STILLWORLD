     if(fixtures[k]){
       const [shape,tone=roof]=fixtures[k].split('.');
       if(shape==='skip')continue;
       const span=['gate','hall','spire','lightTower','train','organ','mill','stall'].includes(shape)?84:['owl','fox','flowers','tickets','rope'].includes(shape)?43:62;
       // Walk the anchor back to the reachable edge. Keep the trigger and
       // the actor's coordinates unchanged, and seat the prop on that edge.
       const tx=x/unit,ty=y/unit,dx=px-tx,dy=py-ty;
       let bottom=py+span*.34;
       if(water||!road(px,bottom)){
         let d=1;
         while(d>0&&!road(tx+dx*d,ty+dy*d))d-=.025;
         px=tx+dx*max(0,d);bottom=ty+dy*max(0,d);
         if(!water)bottom-=3;
       }
       px=R(min(W-span*.44,max(span*.44,px)));
       bottom=R(min(H-3,max(span*.88,bottom)));
       if(water){
         // Dock extensions follow the object, with timber legs below the tide.
         const r=R(span*.35);
         for(const u of [px-r+3,px+r-5]){
           box(u,bottom,5,9,'#23182c');box(u+1,bottom,2,8,'#a46142');
           if(!road(u,bottom+10))box(u-2,bottom+9,8,1,'#93d6df')
         }
         box(px-r-1,bottom-5,r*2+2,10,'#281d35');
         for(let j=0;j<3;j++){
           box(px-r,bottom-4+3*j,r*2,2,'#965236');box(px-r,bottom-4+3*j,r*2,1,'#f6b675')
         }
       }
       prop(px,bottom,shape,span,tone);reserve(px,bottom,span*.35);continue
     }
