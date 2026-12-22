from pathlib import Path
p=Path('outputs/STILLWORLD-First-Light/childhood.js')
s=Path('work/bridge-run/backup/source/childhood.js').read_text()
s=s.replace(' const spots=',""" const start=607,finish=1082,pace=(1020-start)/2.36;
 let bryn=b.step<3?start:b.step===3?Math.min(finish,start-b.start*pace):finish;
 const spots=""")
s=s.replace('   if(line)return;',"""   // Keep running to the far landing even if Venn starts talking first.
   if(b.step>3||b.step===3&&!line)bryn=Math.min(finish,bryn+dt*pace);
   if(line)return;""")
i=s.index(' // Both children');j=s.index(' function draw(){')
s=s[:i]+""" // Profile of the stone deck, in the 1440 × 810 village painting.
 const path=[[580,565],[610,551],[646,499],[685,472],[750,453],[805,439],
             [845,435],[890,439],[950,455],[992,472],[1030,505],[1064,551],[1092,565]];
 function paving(x){
   for(let i=1;i<path.length;i++){
     const [a,h]=path[i-1],[z,k]=path[i];
     if(x<a||x>z)continue;
     const u=(x-a)/(z-a),prev=path[i-2],next=path[i+1];
     const m=prev?(k-prev[1])/(z-prev[0]):0,n=next?(next[1]-h)/(next[0]-a):0;
     return h+(k-h)*u*u*(3-2*u)+(z-a)*u*(1-u)*(m*(1-u)-n*u)
   }
   return 565
 }
 // Redraw the near side from the original painting. Leave the arches
 // between the balusters open so passing legs show through.
 const wall=new Path2D(`M49 313V237L76 231V225L93 220V215H79V205L83 204
 Q79 185 99 185L103 182H114Q128 184 128 200H130V206
 Q184 187 241 181V173L258 170V168H274V170L288 173V181
 Q342 186 389 205L389 201H374Q373 185 390 185L399 183
 Q422 179 425 200H428V210H425V220L448 226V232L474 235V244L499 246V313Z`);
 for(const [x,y] of [[152,233],[179,226],[205,220],[231,214],[297,214],[322,219],[347,226],[373,234]]){
   wall.moveTo(x-6,y);wall.lineTo(x-6,y-13);wall.quadraticCurveTo(x,y-23,x+5,y-13);wall.lineTo(x+5,y);wall.closePath()
 }
 function railing(cam,top){
   c.save();c.translate(580-cam,240-top);
   c.clip(wall,'evenodd');c.drawImage(im.home_village,-580,-240,1440,810);c.restore();
   for(const x of [107,393]){
     c.save();c.translate(580-cam+x,240-top);
     c.clip(new Path2D('M-3 184L-6 169L-2 164V82H-5L0 60L5 82H3V164L7 171L5 184Z'));
     c.drawImage(im.home_village,-580-x,-240,1440,810);c.restore()
   }
 }
"""+s[j:]
s=s[:s.index('   const y=paving')]+"""   const y=paving(b.x),top=Math.round(200-(565-y)*.36),feet=y-top;
   c.save();c.drawImage(im.home_village,-cam,-top,1440,810);
   if(!api.reduced){
     c.save();c.globalAlpha=.8;
     for(let i=0;i<12;i++){
       const a=t+i*5;
       c.drawImage(im['plates/leaf.png'],(i*177+t*33)%1510-cam,((a*41)%710)-top+Math.sin(a)*15,16,10)
     }
     c.restore()
   }
"""+s[s.index('   function local'):]
s=s[:s.index('   const r=b.step')]+"""   const running=bryn>start&&bryn<finish;
   local(bryn,paving(bryn)-10,running?[1,2,3,2][Math.floor((bryn-start)/16)%4]:0,120,!running&&b.x<bryn,im.home_bryn);
"""+s[s.index('   local(1305'):]
s=s.replace("   c.textAlign='center';","   railing(cam,top);\n   c.textAlign='center';")
p.write_text(s)
