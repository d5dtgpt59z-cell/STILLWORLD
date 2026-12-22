from pathlib import Path
p=Path('world/survey.js');s=p.read_text();i=s.index(' const rgb=');j=s.index(' const pic=surface',i);bank=s[i:j];s=s[:i]+' const {stamps,colors,rgb,land,sea,edge}=SurveyStamps(broken,rnd);\n'+s[j:];p.write_text(s+'\nwindow.SurveyStamps=function(broken,rnd){\n'+bank+' return {stamps,colors,rgb,land,sea,edge}\n};\n')
p=Path('world/landmarks.js');s=p.read_text().replace('   // Irregular grass',"""   if(id.startsWith('local-')){
     const [,kind,tone]=id.split('-'),p=({red,blue,copper,slate,teal,green,violet,gold,snow})[tone]||red;
     const x=24,y=45;
     if(kind==='tree'){
       oval(x,42,11,3,'#15183165');box(21,26,6,18);box(22,26,3,17,wood[2]);
       for(const [u,v,r] of [[0,28,16],[-10,26,9],[8,24,10],[0,16,12],[-5,11,7],[3,10,7]]){
         oval(x+u,v,r,r*.78);oval(x+u,v-1,r-1,r*.76,p[3]);oval(x+u-1,v-3,r-2,r*.65,p[2]);oval(x+u-3,v-5,r-4,r*.42,p[1]);
         for(let i=0;i<r;i+=2){box(x+u-r/2+i,v-r*.49+(i*7%5),2,1,p[0]);box(x+u-r/2+i,v+2+(i*7%6),2,2,p[3])}
       }
     }else if(kind==='spire'){wall(x,y,9,28);band(x,33,10,wood);door(x,45);roof(x,16,11,13,p);clock(x,24,6);flag(x,8,p)}
     else if(kind==='hall'){house(x,y,16,p);slit(14,40);slit(33,40);band(x,36,17,wood);roof(x,36,18,16,p);wall(34,24,2,9);door(x,45);box(22,39,5,6,ink);box(23,39,3,1,lamp);slit(24,31)}
     else if(kind==='gate'){arch(x,y,14,23);roof(x,22,17,11,p);flag(x,11,p)}
     else if(kind==='fir'){fir(x,y,17,p);fir(x-8,y-2,14,p);fir(x+8,y-4,13,p)}
     else if(kind==='skiff'){boat(24,37,17,p,true)}
     else if(kind==='gear'){wall(24,45,7,20,slate);mill(24,25)}
     else if(kind==='stall'){
       wall(x,y,15,6,wood);for(const u of [10,37])box(u,20,2,20,wood[2]);
       for(let i=0;i<8;i++){box(8+i*4,19,4,11,i%2?stone[1]:p[2]);box(8+i*4,20,4,6,i%2?cream:p[1]);box(8+i*4,29,4,2,ink)}
       for(let i=0;i<6;i++)oval(13+i*4,37,2,2,i%2?red[1]:gold[1])
     }else if(kind==='bed'){wall(24,44,13,21,wood);box(12,21,24,19,cream);box(13,27,22,13,p[2]);box(13,28,22,2,p[0]);box(16,22,16,3,stone[1])}
     else if(kind==='shelf'){wall(24,45,15,29,wood);for(let j=0;j<3;j++){box(11,18+8*j,27,7,ink);for(let i=0;i<8;i++)box(12+i*3,19+8*j+(i+j)%2,2,6-(i+j)%2,[copper,slate,p,green][(j*3+i)%4][1])}}
     else if(kind==='beacon'){box(22,22,4,22,wood[3]);box(23,22,1,22,wood[0]);wall(24,29,5,8,wood);box(21,22,6,6,lamp);box(22,22,3,5,cream);roof(24,21,7,6,p)}
     else {wall(x,y,12,12,wood);band(x,36,13,wood);box(16,29,10,6,cream);box(18,31,5,1,wood[3]);box(29,30,3,4,ink);dot(30,29,cream)}
     cache.set(id,art);return art
   }
   // Irregular grass""");p.write_text(s)
