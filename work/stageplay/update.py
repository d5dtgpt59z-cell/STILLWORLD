from pathlib import Path
def edit(f,*mods):
 p=Path(f+'.js');s=p.read_text()
 for a,b in mods:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 p.write_text(s)
edit('childhood',('function local(pos,base,frame,h){','function local(pos,base,frame,h,turn=false){'),('const w=Math.round(h*crowd.width/4/crowd.height);',"""// Each of the four cells was 543 × 724 before horizontal compression.
     const w=Math.round(h*.75);
     c.save();c.translate(Math.round(pos-cam),Math.round(base-top));
     c.fillStyle='#25102e61';c.beginPath();c.ellipse(0,0,w*.34,6,0,0,Math.PI*2);c.fill();
     if(turn)c.scale(-1,1);"""),('Math.round(pos-cam-w/2),Math.round(base-top-h),w,h)','-Math.round(w/2),-h,w,h);c.restore()'),('local(415,561,1,139);','local(415,565,1,146);'),('local(1305,563,0,153);','local(1305,565,0,160);'),('local(r,558-118','local(r,565-118'),('b.step===3&&r<1082?2+Math.floor(t*8)%2:3,107);','b.step===3&&r<1082?2+Math.floor(t*9)%2:3,117,(b.step!==3||r>=1082)&&b.x<r);'))
p=Path('local-survey.js');p.write_text(p.read_text().split('// The ridge panorama survives')[0])
edit('journey',('const plate=LocalSurvey','const plate=coast?native:LocalSurvey'),('c.scale(z,z);atmosphere','c.scale(z,z);if(coast)wind.paint(t,ox,oy,z);atmosphere'))
edit('world/depths',('const u=(x-58)/844;',"""const combatRoom=['vault','pit','well','nest'].includes(id);
   const backdrop=combatRoom?null:im['plates/lift-'+id+'.png'];
   const u=(x-58)/844;"""),('h=R(w*9/16)','h=R(w*(backdrop?backdrop.height/backdrop.width:9/16))'),('const art=LocalSurvey','const art=backdrop||LocalSurvey'),('c.imageSmoothingEnabled=false;c.drawImage(art','c.imageSmoothingEnabled=!!backdrop;c.drawImage(art'))
edit('grove/chapter',('monsters:mobs(),\n','monsters:mobs(),combatRoom:roster.length>0,\n'))
edit('copper/works',('beast:monster(),treasure','combatRoom:!!guard(),beast:monster(),treasure'))
edit('grove/scene',('pic=rooms[room].survey||LocalSurvey.build(api,room,rooms[room],native.width,native.height)',"""combatRoom=input.combatRoom||rooms[room].mobs?.length||rooms[room].boss||monsters.length,
     pic=rooms[room].survey||(combatRoom?LocalSurvey.build(api,room,rooms[room],native.width,native.height):native)"""),('c.imageSmoothingEnabled=false;c.drawImage(pic,0,0)','c.imageSmoothingEnabled=pic===native&&z<1;c.drawImage(pic,0,0)'))
