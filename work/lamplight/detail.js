   // Bolt the walkway to its shoreline. Work in stamp pixels and use the
   // collision mask so the trim never suggests a second walkable route.
   if(!inside&&(water||industrial)){
     const rim=water?'#f0b164':'#daa060',rail=water?'#6f3840':'#41314c';
     for(let y=9;y<H-4;y+=17)for(let x=6;x<W-6;x+=19){
       if(!road(x,y)||!road(x+4,y))continue;
       const a=(x*127+y*79)%31;
       box(x,y,2,2,'#1d112768');box(x,y,1,1,rim);
       if(a<10)box(x+3,y+2,a+1,1,'#1b153059')
     }
     for(let x=14;x<W-6;x+=27){
       for(let y=14;y<H-5;y++){
         if(!road(x,y-2)||road(x,y))continue;
         box(x-3,y-3,7,10,'#201730');box(x-2,y-4,5,8,rail);box(x-2,y-5,5,3,rim);
         box(x-1,y-5,3,1,'#ffe8b2');box(x-3,y,7,1,rim);
         if(water)for(let j=0;j<4;j++)if(!road(x,y+10+j*3))box(x-2+j%2,y+10+j*3,5-j,1,'#dd9c686b')
       }
     }
   }
   if(id==='bellwalk'){
     // Brass tracks and a worn blue carpet run from the ramp to the bell.
     for(let y=R(460/unit);y<934/unit;y++){
       const x=R((y*unit>640?835:835-(640-y*unit)*.8)/unit);
       for(let j=-24;j<=24;j++){
         if(!road(x+j,y))continue;
         const edge=abs(j);
         box(x+j,y,1,1,edge===24?'#2a1830':edge===23?'#ffce7f':edge>=20?'#874332':edge===17?'#d89b58':(j+y)%6?'#29415c':'#38526c')
       }
       if(y%24===0)for(let j=-6;j<=6;j++)for(const d of [-1,1])box(x+j,y+d*(6-abs(j)),1,1,'#efb963')
     }
     for(const [a,b] of [[487,750],[558,766],[1100,800],[1190,796],[1478,684],[166,655]]){
       let u=R(a/unit),v=R(b/unit);
       while(v<H-1&&road(u,v-12))v++;
       prop(u,v+4,'skiff',82,'blue')
     }
   }
