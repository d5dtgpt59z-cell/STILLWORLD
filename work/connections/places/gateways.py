from pathlib import Path
file=Path('../../../outputs/STILLWORLD-First-Light/dungeons/view.js')
s=file.read_text()
a=s.index(' function wicket(')
z=s.index(' function grove(',a)
s=s[:a]+""" // Echo the building on the far side. Waterline doors have a real
 // landing under both feet even when their path is only one plank wide.
 function passage(x,y,tone){
   if(water)deck(x,y+3,66);
   if(n===1||n===7||n===11){
     for(const d of [-1,1])pipe(x+22*d,y-42,44,true);
     pipe(x-27,y-42,55);
     b(x-16,y-36,33,36,ink);
     for(let j=-2;j<=2;j++)b(x+j*6-1,y-36,3,15-abs(j)*2,rust);
     if(n===11)stamp('diver',x,y-24,43);
     else gears(x,y-42,16);
     for(const d of [-1,1])lamp(x+22*d,y-26,n===11?teal:'#ff8040',21)
   }else if(n===6){
     stamp('sorting',x,y,76,tone)
   }else if(n===8||n===12){
     for(let d of [-1,1]){
       post(x+d*20,y,37);stamp('signal',x+d*20,y-10,38,d<0?'red':'green')
     }
     beam(x-30,y-45,61);beam(x-30,y-40,61);
     for(let i=-23;i<25;i+=8)b(x+i,y-43,4,6,n===8?cream:brass)
   }else if(n===2||n===10||n===16){
     bunting(x-25,y,x+25,43,n===16);
     for(const d of [-1,1]){
       const u=x+d*17,v=y-30;
       b(u-1,v-11,2,14,ink);b(u-4,v-4,9,13,ink);
       b(u-3,v-3,7,10,n===2?teal:gold);lamp(u,v+1,n===2?teal:gold,21)
     }
     if(n===16)stamp('stair',x,y-3,38,tone)
   }else{
     if(n===4)organ(x,y-7);
     if(n===9)ribs(x,y,31,45);
     if(n===13||n===15){
       b(x-22,y-40,45,40,ink);b(x-16,y-38,33,38,n===13?'#612138':'#3a263e');
       for(const d of [-1,1])post(x+25*d,y,45);
       beam(x-32,y-45,65);
       if(n===15)face(x,y-49,20,6,0)
     }
     stamp('gate',x,y,59,tone);
     if(n===3||n===5||n===14){
       const key=n===3?'gauge':n===5?'diver':'moonbell';
       stamp(key,x,y-33,33,tone)
     }
   }
   reserve(x,y-22,32)
 }
"""+s[z:]
s=s.replace("if(k==='exit'){stamp('gate',x,y,61,tone);continue}","if(k==='exit'){passage(x,y,tone);continue}")
s=s.replace("if(n===6&&x<240&&y>373)continue;", "if(n===6&&x<240&&y>373)continue;\n     if(n===6&&x>596&&x<715&&y<170)continue;")
s=s.replace("for(let j=6;j<=r;j++){","for(const [d,col] of [[4,'#652f39'],[2,'#cd7746'],[0,'#ffd796']])for(let j=6;j<=r;j++){")
s=s.replace("box(c,u-4,v-4,10,10,'#652f39');box(c,u-2,v-2,6,6,'#ce7945');box(c,u-2,v-2,4,2,'#fec66a')","box(c,u-d,v-d,2*d+2,2*d+2,col)")
s=s.replace("gears(x,y-42,16)","gears(x,y-42,19)")
s=s.replace("const kinds=['','','sunbell','gauge','organ','crane','sorting','valve','postbox','quaybell','basket','gauge','signal','scales','moonbell','clockface'];","const kinds=['','','beacon','survey','organ','crane','sorting','valve','postbox','capstan','sunbell','gauge','signal','scales','moonbell','clockface'];")
file.write_text(s)
