from pathlib import Path
import os
os.chdir('../../outputs/STILLWORLD-First-Light')
def change(fn,blocks):
 p=Path(fn);s=p.read_text()
 for a,b in blocks:
  assert s.count(a)==1,(fn,a,s.count(a));s=s.replace(a,b)
 p.write_text(s)
change('world/landmarks.js',[
("return function mark(id){\n   if(cache.has(id))return cache.get(id);","""return function mark(id,dawn=false){
   const key=dawn&&id==='lane'?'laneDawn':id;
   if(cache.has(key))return cache.get(key);"""),
("house(13,34,7,teal,wood);house(27,33,6,red);flag(27,19,teal);","""// The arcade's terracotta roof, citrus and the spring above the fish stalls.
     arch(25,31,9,16);roof(25,15,11,6,red);flag(25,10,teal);
     house(12,34,7,red);house(33,33,6,red);
     oval(22,32,6,2,stone[2]);oval(22,31,6,2,stone[0]);oval(22,31,5,1,teal[1]);
     box(21,24,3,7,slate[1]);band(22,23,3,stone);box(20,23,5,1,ice);
     for(const s of [-1,1]){
       line(22,21,22+2*s,19,ice);line(22+2*s,19,22+3*s,21,teal[1]);
       line(22+3*s,25,22+4*s,30,teal[0])
     }
     box(6,30,2,5,wood[2]);oval(7,28,4,4,green[3]);oval(6,27,3,3,green[1]);
     for(const [x,y] of [[4,26],[7,29],[8,25]]){box(x,y,2,2,copper[1]);dot(x,y,gold[1])}
     """),
("case 'lane':\n     for", """case 'lane':
     if(dawn){
       // Number Eight and the working clock. A single hand still has a splice.
       fir(7,35,20);fir(39,34,15);
       wall(22,39,6,24);roof(22,15,8,10,red);pin(22,6);
       band(22,26,7,wood);door(22,39);clock(22,18,6);dot(24,16,copper[1]);
       house(11,39,6,red);house(33,41,8,red);box(33,35,5,6);
       box(34,35,3,6,blue[2]);box(34,35,1,6,teal[1]);dot(36,38,gold[0]);
       steps(35,41,4,2);
       for(let i=0;i<24;i++){
         const y=23+R(sin(i*PI/23)*4);
         dot(11+i,y,wood[3]);if(i%4<3)box(11+i,y+1,1,i%4===1?3:2,[red,teal,gold][floorThird(i)][1])
       }
       break
     }
     for""".replace("floorThird(i)","Math.floor(i/4)%3")),
("   if(broken){\n     c.globalCompositeOperation","   if(broken&&!dawn){\n     c.globalCompositeOperation"),
("   cache.set(id,art);return art\n }","   cache.set(key,art);return art\n }")])
