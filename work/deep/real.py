from pathlib import Path
p=Path('world/depths.js')
s=p.read_text().replace('right=tag()===4','right=tag()>=4')
for a,b in [('office','cabLate'),('drydock','engineRoom'),('summit','surveyLate'),('platform','sidingLate'),('meadow','rootBridge'),('orison','canalLate'),('archive','rootVault'),('saltmead','wreck'),('landing','groveFloor')]:
 s=s.replace("','"+a+"',","','"+b+"',")
s=s.replace("   if(moved&&!moving)api.checkpoint()","""   if(moved&&!moving)api.checkpoint()""")
s=s[:s.index('   const art=')]+"""   // Follow the actor inside the painted floor. No freestanding entry frames.
   const art=im[room[1]],r=names.indexOf(id),u=(x-58)/844;
   const w=api.reduced?960:1192,h=R(w*art.height/art.width),ox=R((960-w)*u);
   const oy=R((540-h)*.52),xx=R(122+716*u),yy=R(278+(y-320)*1.16+
     (id==='field'||id==='vault'||id==='camp'?42*abs(u-.5):0));
   c.drawImage(art,ox,oy,w,h);
   if(h<540)c.drawImage(art,0,art.height-8,art.width,8,0,h+oy,960,540-h-oy);
   const ax=v=>R(ox+w*v),ay=v=>R(oy+h*v);
   if(sea)box(0,0,960,540,id==='pit'?'#4a0a1b20':'#04143734');
   if(id==='rail'||id==='well'||id==='city'||id==='ruins'||id==='grotto'){
     // Rain on the glazed platform, air bubbles under the salt roof.
     const rain=id==='city'||id==='ruins';
     for(let j=0;j<84;j++){
       const v=(j*37+(rain?230:22)*t)%530;
       const px=R((j*113+ox*.33+1000+sin(t+j)*9)%960);
       box(px,rain?v:530-v,2,rain?6:2,j%4?'#b9eeff55':'#fffad2a8')
     }
     if(id==='rail'){
       const sx=ax(.54),sy=ay(.07);
       for(let j=0;j<15;j++){
         const v=(j/15+t*.32)%1;
         c.save();c.globalAlpha=.18*(1-v);
         lamp(sx-v*100,sy-v*75,16+v*34,'#e6d9fa');c.restore()
       }
     }
   }
   const lights={galley:[[.48,.26]],engine:[[.5,.12]],captain:[[.31,.19],[.69,.19]],sky:[[.65,.18]],
       rail:[[.29,.2],[.61,.17]],pit:[[.46,.46]],nest:[[.35,.16],[.65,.16]],city:[[.51,.25]],
       ruins:[[.52,.22]],field:[[.51,.12]],vault:[[.5,.2]],grotto:[[.5,.16]],well:[[.5,.22]]};
   for(const [a,b] of lights[id]||[]){
     const heat=['galley','engine','pit','city','ruins','nest','captain'].includes(id);
     const glow=heat?'#ff8833':'#74deff';
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.29+sin(t*4)*.04;
     lamp(ax(a),ay(b),94,glow);c.restore()
   }
   if(id==='captain'){
     const px=ax(.5),py=ay(.26);
     if(flag('shipDisplay')){
       const plate=flag('photo')?im['plates/homes.png']:im.map;
       box(px-54,py-32,108,64,'#321729');box(px-51,py-29,102,58,gold);
       c.drawImage(plate,px-48,py-26,96,52)
     }
     for(const [j,k] of ['scope','starIron','crownDeep','watchWon','fireDeep'].entries())if(flag(k)){
       const mx=px-60+j*30;
       box(mx-7,py+38,14,24,'#74253c');box(mx-6,py+38,12,3,gold);
       TideUI.diamond(c,mx,py+48,4,gold)
     }
   }
   if(id==='camp'){
     const sx=ax(.42),sy=ay(.58);
     for(let i=0;i<13;i++){
       const a=i*6.28/13;
       box(sx+31*cos(a)-6,sy+12*sin(a),13,9,'#3b2836');
       box(sx+31*cos(a)-5,sy+12*sin(a),10,4,'#ab8171')
     }
     for(let j=0;j<44;j++){
       const f=(j*.13+t*.72)%1;
       box(sx-22+(j*17%45)*(1-f)+20*f,sy-f*47,6,11,f<.25?'#fff590':f<.58?'#ffbc3e':'#df4826')
     }
     lamp(sx,sy-16,109,'#ff9738')
   }
   if(id==='field'||id==='pit'||id==='camp'||id==='engine')for(let j=0;j<63;j++){
     const py=(j*31+480-(t*17)%480)%480;
     box((j*557+ox*.4+1000+sin(t+j)*8)%960,py,2,2,'#ffe299af')
   }
   if(id==='vault'||id==='sky'){
     c.save();c.translate(ax(.5),ay(.63));c.scale(1,.39);
     const size=id==='sky'?87:138;
     for(let j=0;j<64;j++){
       const a=j*Math.PI/32+t*.18;
       TideUI.diamond(c,R(size*cos(a)),R(size*sin(a)),j%8?2:6,j%8?'#ffdf9890':mint)
     }
     c.restore()
   }
   if(!film&&!hidden){
     const mx=ax(.5),my=ay(.5)+R(sin(t*3)*4);
     lamp(mx,my,16,'#f6b753');TideUI.diamond(c,mx,my,5,paper)
   }
   const scale=.99+(yy-270)/630;
   c.save();c.translate(xx,yy);c.scale(scale,scale);
   if(context.who==='pip')c.drawImage(im.pipField,(moving?floor(t*9)%3:0)*96,({N:2,W:1,E:3,S:0})[dir]*96,96,96,-48,-88,96,96);
   else TideActors.draw(c,im,{x:0,y:0,who:'venn',dir,time:t,idle:moving?0:1,stride:dist,speed:moving?185:0,run:false,reduced:api.reduced});
   c.restore();
   if(!hidden&&!film){
     gradient(0,0,960,105,[[0,'#080719ea'],[1,'#08071900']]);
     type(room[0],28,22,gold,0,680,2);
     type(ship()?'X   Mailroom':'X   Surface',934,22,paper,1);
     gradient(0,401,960,139,[[0,'#08071900'],[.68,'#080719e0'],[1,'#080719ff']]);
     const title=i=>rooms[room[i]]?.[0]||room[i];
     const label=i=>title(i).split('   ·')[0];
     type('<   '+label(3),25,496,tag()===3?gold:paper,0,260);
     type(label(4)+'   >',935,496,tag()===4?gold:paper,1,260);
     if(action())type('E   '+(tag()===2?action():tag()===5?'Enter the caves':'Continue'),480,456,gold,.5,592);
     if(id==='rail'&&tag()===2)type('W   Cave stairs',480,496,mint,.5,300)
   }
"""+s[s.index('   if(film){\n     const [name'):]
p.write_text(s)
