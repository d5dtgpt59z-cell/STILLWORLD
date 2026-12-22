from pathlib import Path
root=Path('../../../outputs/STILLWORLD-First-Light')
file=root/'local-survey.js'
s=file.read_text().replace("&&!/morning|Dawn/.test(id)","&&id!=='path16'&&!/morning|Dawn/.test(id)").replace("if(industrial){\n     for(let x=22;","if(industrial&&!court){\n     for(let x=22;")
s=s.replace("field,c,mark,unit,road,clear,box,halo,prop,reserve,water,dark,roll", "field,unit,road,clear,box,halo,prop,reserve,water,roll")
file.write_text(s)
s=Path('scenery.js').read_text()+Path('original-view.js').read_text()
s=s.replace("field,c,mark,unit,road,clear,box:b,halo,prop,reserve,water,dark,roll","field,unit,road,clear,box:b,halo,prop,reserve,water,roll").replace("tone='copper',variant=0","tone='copper'")
s=s.replace("ring(x,y,r);motion.push(['wheel',x,y,r-10])", """reserve(x,y,r+7);ring(x,y,r);
   oval(x,y,9,9,ink);oval(x,y,7,7,brass);oval(x,y,5,5,rust);oval(x,y,3,3,gold);
   motion.push(['wheel',x,y,r-13])""")
a=s.index(' function ribs(')
z=s.index(' function city(',a)
s=s[:a]+""" function ribs(x,y,w,h){
   // Taper toward the crown and add a salt-stained waterline at the roots.
   for(let i=-w;i<=w;i++){
     const j=abs(i),d=j/w;
     const v=R(y-h*sqrt(1-d*d));
     const u=j>=w-12?y:R(y-(h-8)*sqrt(1-(j/(w-12))**2));
     const a=u-v+1;
     b(x+i,v,1,a,'#281c35');b(x+i,v+1,1,a-2,'#896178');
     b(x+i,v+1,1,R(a*.62),'#d6ad87');b(x+i,v+1,1,R(a*.32),'#fff4bd');
     if(i%12===1&&a>6)b(x+i,v+3,1,3,'#96736c')
   }
   for(const s of [-1,1]){
     const u=x+(w-6)*s;
     for(let i=0;i<12;i++){const v=roll(8);b(u-6+i,y-v,1,v+1,i%3?'#40727e':'#80c9b7')}
     ripple(u,y+1,11)
   }
 }
"""+s[z:]
s=s.replace("if(n===13&&x>324&&x<482&&y>190&&y<342)continue;", """if(n===13&&x>290&&x<532&&y>190)continue;
     if(n===6&&x<240&&y>373)continue;""")
s=s.replace("function organ(x,y){", """function organ(x,y){
   oval(x,y+2,46,6,'#20162985');
   for(let j=0;j<3;j++){
     b(x-40-j*2,y-3+j*3,81+j*4,3,ink);
     b(x-39-j*2,y-3+j*3,79+j*4,2,j?'#9d7973':'#d9ba8f')
   }""")
s=s.replace("fixture(x,473,'gauge',82,d<0?'red':'blue');", """fixture(x,473,'gauge',82,d<0?'red':'blue');
       const left=d<0?x-81:x-1;
       beam(left,375,78);beam(left,382,78);beam(left,387,78);""")
s=s.replace("""for(const x of [272,340,405])""","""pipe(363,244,24,true);beam(250,244,181);
     for(const x of [272,340,405])""")
s=s.replace("cable(355,365,438,368,10);","post(446,407,44);cable(355,365,446,365,10);")
s=s.replace("[581,268,37],[677,290,50],[732,351,24],[722,147,33],[99,276,54],[204,175,38]","[581,268,36],[677,290,43],[732,351,24],[722,147,33],[73,281,42],[214,197,29]")
s=s.replace("for(const [x,y,w,h] of [[370,461,61,56],[370,429,48,45],[376,340,53,52],[377,305,43,47],[386,222,45,66],[386,196,37,56]])", "for(const [x,y,w,h] of [[370,422,43,39],[370,468,67,52],[376,340,53,52],[386,218,44,50]])")
a=s.index("     for(let s of [-1,1])for(let j=0;j<9;j++){")
z=s.index("     stamp('skiff',174",a)
s=s[:a]+"""     for(let s of [-1,1])for(let j=0;j<4;j++){
       const x=370+s*(89+j*17),y=465-j*7+roll(6);
       for(let k=0;k<19-j*4;k++){
          const v=x+s*R(k*k*.025),r=5-R(k*.22);
          b(v-r,y-k,2*r+1,1,ink);b(v-r+1,y-k,r*2-1,1,'#b98574');b(v-r+1,y-k,r,1,'#ffecbe')
       }
       ripple(x,y,9)
     }
"""+s[z:]
s=s.replace("for(const x of [186,267,349])","beam(102,457,280);beam(102,464,280);\n     for(const x of [186,267,349])")
s=s.replace("for(const x of [239,303,466,529])","beam(225,407,100);beam(445,407,105);\n     for(const x of [239,303,466,529])")
s=s.replace("function light(room,t,shine,lamp){", """function light(room,t,shine,lamp){
   const art=pic.breeze?.fieldArt;
   function visible(x,y,r){return abs(x*cam.z-cam.x-480)<480+r*cam.z&&abs(y*cam.z-cam.y-270)<270+r*cam.z}
   for(const [x,y,r,hue] of art?.glow||[])if(visible(x,y,r))shine(x,y,r*(.84+.16*sin(t*2+x)),hue);
   for(const [kind,x,y,r] of art?.motion||[]){
     if(!visible(x*2,y*2,r*2+10))continue;
     if(kind==='wheel'){
       // Spokes move behind a fixed brass hub. Draw in the plate's pixel grid.
       const angle=R(t*12)*(x%2?1:-1)*PI/96;
       for(let i=0;i<6;i++){
         const a=angle+i*PI/3;
         for(let j=6;j<=r;j++){
           const u=2*R(x+j*cos(a)),v=2*R(y+j*sin(a));
           box(c,u-4,v-4,10,10,'#652f39');box(c,u-2,v-2,6,6,'#ce7945');box(c,u-2,v-2,4,2,'#fec66a')
         }
       }
     }else if(sin(t*1.6+x)>.95){
       box(c,2*x-7,2*y,16,2,'#ffeda6');box(c,2*x,2*y-7,2,16,'#fff8dc')
     }
   }""")
a=s.index("     for(const [x,y] of [[514,77]")
z=s.index("     if(frame.ride",a)
s=s[:a]+"""     shimmer(t,1080,810,139,104);
     for(let i=0;i<4;i++){const a=i*PI*.5+t*.17;lamp(1140+78*cos(a),877+34*sin(a),t+i,.75)}
"""+s[z:]
a=s.index(" function overlay(room,t)")
z=s.index(" const scene=GroveScene",a)
s=s[:a]+""" function overlay(){
   if(n!==2)return;
   // Only re-cover the actual deck. Old painted-room rectangles used to
   // erase the actors on the rebuilt Sounding Glass and Saltmead paths.
   c.save();c.translate(-cam.x,-cam.y);c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;
   if(frame.party.some(v=>v.under&&v.y<560)){
     c.globalAlpha=.68;
     c.drawImage(pic,536,456,288,52,536,456,288,52)
   }else if(frame.party.some(v=>v.y>=458&&v.y<=502)){
     c.drawImage(pic,360,494,874,14,360,494,874,14)
   }
   c.restore()
 }
"""+s[z:]
(root/'dungeons/view.js').write_text(s)
