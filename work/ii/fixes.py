from pathlib import Path
p=Path("game.js")
s=p.read_text().replace(""" if(memory?.stage==='end'){go('bough',memory);return}
 if(memory?.stage==='bough'){go('bough',memory);return}
""","").replace("const shortcutName=memory?.stage==='bough'||memory?.stage==='end'||quick?'Resume':'Start';","const shortcutName=quick?'Resume':'Start';").replace("+' Chapter Two    ·    The Lantern Grove'", "+' Chapter Two    ·    Separate save'").replace("+(flags.fights||0)+'         '","+ (flags.fights||0)+'         '")
s=s.replace('encounter.grove=true;','encounter.grove=true;encounter.chamber=scene.state().room;')
s=s.replace("if(notice&&clock<until&&!paused", "if(notice&&clock<until&&!scene?.busy?.()&&!paused")
s=s.replace("    panel(c,152,379,656,123);","    panel(c,104,379,752,123);")
s=s.replace("if(stage==='title')return;\n   if(!flags.joined)", "if(stage==='title')return;\n   if(!flags.joined)")
s=s.replace("center('The Seventh Minute',170,cream,4);rule(240,177,103);rule(617,177,103);", """center(end?'The Seventh Minute':'The Seventh Minute    ·    The Lantern Grove',170,cream,end?4:2);
 if(end){rule(240,177,103);rule(617,177,103)}else{rule(149,177,76);rule(735,177,76)}""")
s=s.replace(":'Start';\n   if(!overlay)center",":'Start';\n   if(!overlay)center")
p.write_text(s)
p=Path('grove/chapter.js')
s=p.read_text().replace("   if(id==='grove'&&!book.groveIntro)", """   introduce(id)
 }
 function introduce(id){
   if(id==='grove'&&!book.groveIntro)""").replace("   }else if(!book.finished)tip(goal());","   }else if(!book.finished)introduce(book.room);else api.music.cue('end');")
s=s.replace("case 'picnic':case 'parcel':case 'pantry':case 'cache':return !book[q.id]&&book.recruited;", """case 'picnic':case 'parcel':case 'pantry':case 'cache':return !book[q.id]&&book.recruited;
       case 'pier':return book.news;""")
s=s.replace("if(!api.ok(k))return;\n   const q=closest()", "if(!api.ok(k))return;\n   const q=closest()")
s=s.replace("return {begin,goal,notes,draw,tick,key,ambient,state,snapshot,place:", "return {begin,goal,notes,draw,tick,key,ambient,state,snapshot,busy:()=>book.finished||locks.active()||closest()?.slot,place:")
s=s.replace("if(q.slot){fight(q);return}","""if(q.slot){fight(q);return}
   if(q.id==='tansy'||q.id==='morrow'||q.id==='olin')hero.dir='N';""")
s=s.replace("else if(dy&&open(hero.x,hero.y+b))hero.y+=b;\n       else break", """else if(dy&&open(hero.x,hero.y+b))hero.y+=b;
       else if(!dy&&open(hero.x+a,hero.y+abs(a))&&!open(hero.x+a,hero.y-abs(a))){hero.x+=a;hero.y+=abs(a)}
       else if(!dy&&open(hero.x+a,hero.y-abs(a))&&!open(hero.x+a,hero.y+abs(a))){hero.x+=a;hero.y-=abs(a)}
       else break""")
p.write_text(s)
p=Path('grove/places.js')
s=p.read_text().replace('spawn:[737,845]','spawn:[737,809]').replace('spawn:[830,785]','spawn:[830,724]').replace('spawn:[839,832]','spawn:[839,763]').replace('spawn:[824,781]','spawn:[824,735]').replace('spawn:[828,804]','spawn:[828,738]')
p.write_text(s)
p=Path('grove/scene.js')
s=p.read_text().replace('const w=1304;c.drawImage(im.map,-40,-55,w,w*.625);', 'const w=982;c.drawImage(im.map,0,-69,w,w*.625);').replace('[[236,117],[213,176],[179,218],[134,227],[74,291],[34,374],[42,462],[99,493],[151,483]]','[[211,74],[188,133],[154,175],[106,185],[71,220],[37,275],[44,318],[87,338],[136,335]]')
s=s.replace("txt('Cinderwick',232,85,gold,2);txt('Underbough',238,477,mint,2);","txt('Cinderwick',214,40,gold,2);txt('Underbough',231,329,mint,2);")
s=s.replace("if(room==='square'){\n     if(!book.recruited", """if(api.lineKey==='gFuneral'||api.lineKey==='gRecruit'){
     for(let j=0;j<cast.length;j++)Object.assign(cast[j],{x:[852,787,737][j],y:[555,547,595][j],dir:'E'})
   }
   if(room==='square'){
     if(!book.recruited""")
s=s.replace("if(!book.recruited||book.news)cast.push({x:928,y:510,hero:3,dir:'S',stride:0});","""if(!book.recruited||book.news)cast.push({x:928,y:510,hero:3,dir:'S',stride:0,copy:book.news});""")
s=s.replace("if(p.name)villager(p,t);","if(p.copy)c.scale(.64,.64);\n     if(p.name)villager(p,t);")
s=s.replace("banner(c,near.label,x,max(74,y-116*z))", "banner(c,near.label,x,max(76,min(y,hero.y*z-oy)-142*z))")
s=s.replace("y=R(270+span*dy+3*sin(t*3))","y=R(clamp(270+span*dy+3*sin(t*3),143,478))")
s=s.replace("const label=near.label+'     ·     B   Study     ·     E   Fight     ·     Walk past';", "const label=near.label+'     ·     B   Study     ·     E   Fight     ·     '+(near.kind==='warden'?'Light both lamps':'Walk past');")
p.write_text(s)
