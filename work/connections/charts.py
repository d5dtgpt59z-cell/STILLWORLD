from pathlib import Path
import os
card=Path('charts.js').read_text()
exec(open('landscape.py').read().split("change('world/landmarks")[0])
change('game.js',[
("function surveyor(){",card+"function surveyor(){"),
("const api={c,im,keys,roam,","const api={c,im,keys,roam,routePrint,routeCard,"),
("   headline(s,57,y,310,on?53:42,-.046,on);","   headline(s,57,y,310,on?53:42,-.046,on);\n   if(on)TideUI.cursor(c,34,y);")])
def replaceblock(file,start,end,new):
 p=Path(file);s=p.read_text();i=s.index(start);j=s.index(end,i)
 p.write_text(s[:i]+new+s[j:])
replaceblock('grove/scene.js',"   c.save();c.imageSmoothingEnabled=true;\n   const w=982;", "   c.restore()\n }\n function lamp","""   api.routeCard(2,t);
   txt('CHAPTER TWO',219,145,gold,4);
   c.save();c.translate(219,187);c.scale(2,2);txt('The Lantern Grove',0,0,cream,2);
""")
replaceblock('voyage/views.js',"   c.save();c.imageSmoothingEnabled=true;\n   const path=third?", " function drops","""   api.routeCard(n,t);heading('',219,145);return true
 }
""")
replaceblock('crossing/view.js'," const [title,number,introKey,path,labels,art,ids]"," const page=",""" const [title,number,introKey,art,ids]=({
  5:['Lost Property','FIVE','qMap','quayArena',['trawl','winch']],
  6:['The Night Clerk','SIX','cMap','cityArena',['watch','clerk']],
  7:['One Good Evening','SEVEN','tMap','millLane',['escort','governor']]
 })[n];
""")
replaceblock('crossing/view.js',"   c.save();c.imageSmoothingEnabled=true;\n   const z=n===7?", " function face", """   api.routeCard(n,t);heading('',219,145);return true
 }
""")
change('crossing/view.js',[
("c.drawImage(im.afterMap,0,-57,960,600);","""c.drawImage(api.routePrint(true),0,-57,960,600);
   const point=id=>{
     const q=TideWorld.sites(true).find(v=>v.id===id);
     return [(q.x+TideWorld.X)*960/TideWorld.W,(q.y+TideWorld.Y)*600/TideWorld.H-57]
   };"""),
("const x0=467,y0=200;","const [x0,y0]=point('pilgrim');"),
("c.drawImage(im.map,0,-57,960,600);","c.drawImage(api.routePrint(false),0,-57,960,600);"),
("if(lost)gem(c,342,286,mint);","if(lost)gem(c,...point('post'),mint);")])
change('quests/trials.js',[('const sheet=im.afterMap;', 'const sheet=api.routePrint(true);')])
change('world/depths.js',[("im['plates/lift-supper.png']:im.map","im['plates/lift-supper.png']:api.routePrint(!!api.flag('broken'))")])
# The live menu routes both maps through journal(). Remove the obsolete duplicate map.
replaceblock('pause.js'," function atlas(m){"," function leave(m){","")
change('pause.js',[('({home,notes,map:atlas,controls','({home,notes,controls')])
