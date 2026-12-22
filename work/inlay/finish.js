   // Framed woven medallions on indoor carpets.
   if(inside){
     for(const [style,rx,ry,rw,rh] of plan.layout?.rugs||[['plum',w*.5,h*.62,w*.38,h*.26]]){
       const x=R(rx/unit),y=R(ry/unit),a=R(rw/unit/2),b=R(rh/unit/2);
       for(let i=-a+14;i<a-10;i+=10)for(let j=-b+13;j<b-9;j+=10){
         if(abs(i)+abs(j)<b*.61||!clearRug(x+i,y+j))continue;
         box(x+i-1,y+j,3,1,'#edaa765a');box(x+i,y+j-1,1,3,'#ffc77546')
       }
       function clearRug(x,y){return road(x-2,y)&&road(x+2,y)&&road(x,y-2)&&road(x,y+2)}
     }
   }
   for(const {x,y,size,kind} of propList){
     const r=R(size*.33);
     if(kind==='skiff'){
       for(let j=0;j<9;j++){
         const v=y-R(size*.14)+2*j,a=roll(r)-r;
         if(!road(x+a,v))box(x+a,v,r,1,j%3?'#15214777':'#ffd59366')
       }
     }else{
       for(let j=0;j<3;j++)box(x-r+j*3,y-2+j*2,r*2-j*4,2,'#1c112e52')
     }
   }
   // A broad falloff ties small repeating tiles together without changing hitboxes.
   for(let x=roll(90);x<W+100;x+=140+roll(108))for(let y=roll(80);y<H;y+=120+roll(80)){
     const pool=c.createRadialGradient(x,y,0,x,y,102);
     pool.addColorStop(0,water?'#71e5f125':industrial?'#f9984726':'#ffdc8129');
     pool.addColorStop(1,'#ffec9600');box(x-102,y-102,204,204,pool)
   }
