from pathlib import Path
import re,base64
w=Path(__file__).resolve().parent
d=w.parents[1]/'outputs/STILLWORLD-First-Light'
def source(name):return (w/'backup/source'/name).read_text()
art=source('home-art.js')
art,n=re.subn(r'"home_neighbors":"[^"]+"','"home_neighbors":"'+base64.b64encode((w/'cast.webp').read_bytes()).decode()+'"',art)
assert n==1
(d/'home-art.js').write_text(art)
s=source('childhood.js').replace(' const start=',' let acting=0,spokenAt=0;\n const start=').replace('who=name;line=s;', 'who=name;line=s;spokenAt=acting;').replace(' function tick(dt){',' function tick(dt){\n   acting+=dt;')
i=s.index('   function local(');j=s.index('   c.globalAlpha=.36',i)
s=s[:i]+"""   // The three rows have different boot baselines. Anchor every pose
   // at the feet so a nod or a hand gesture never slides the body.
   function local(pos,base,row,frame,h,turn=false){
     const run=row===-1,crowd=run?im.home_bryn:im.home_neighbors;
     const sw=crowd.width/4,sh=crowd.height/(run?1:3);
     const w=Math.round(h*sw/sh);
     const sole=run?.914:[.955,.937,.932][row];
     const center=run?.5:[[.63,.63,.63,.63],[.5,.5,.5,.5],[.54,.5,.49,.5]][row][frame];
     c.save();c.translate(Math.round(pos-cam),Math.round(base-top));
     c.fillStyle='#25102e61';c.beginPath();c.ellipse(0,0,w*.30,6,0,0,Math.PI*2);c.fill();
     if(turn)c.scale(-1,1);
     c.drawImage(crowd,frame*sw,run?0:row*sh,sw,sh,-Math.round(w*center),-Math.round(h*sole),w,h);c.restore()
   }
   function pose(name,period,offset,nearby){
     const talking=line&&who===name;
     if(api.reduced)return talking?3:0;
     if(talking){
       const age=acting-spokenAt;
       if(age<.16)return 1;
       if(age<.36)return 2;
       if(name==='Mrs. Fenn')return 3;
       if(name==='Bryn'&&b.step===3&&age>1.2)return 1;
       return age<1.45?3:2
     }
     const beat=(acting+offset)%period;
     if(beat<.26)return 1;
     if(!nearby||beat<1.6||beat>2.95)return 0;
     if(beat<1.82||beat>2.72)return 2;
     return name==='Bryn'&&beat>2.1&&beat<2.3?2:3
   }
   local(415,565,1,pose('Mrs. Fenn',5.7,1.3,Math.abs(b.x-415)<195&&b.step<=1),149);
   const running=bryn>start&&bryn<finish;
   if(running)local(bryn,paving(bryn)-6,-1,[1,2,3,2][Math.floor((bryn-start)/16)%4],120);
   else local(bryn,paving(bryn)-6,2,pose('Bryn',4.1,.3,Math.abs(b.x-bryn)<280),114,b.x<bryn);
   local(1305,565,0,pose('Dad',6.3,3.1,Math.abs(b.x-1305)<290),159);
"""+s[j:]
(d/'childhood.js').write_text(s)
