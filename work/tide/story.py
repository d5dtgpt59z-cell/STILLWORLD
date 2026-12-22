from pathlib import Path
p=Path('scene.js')
s=p.read_text()
s=s.replace('Touch the water','Look into the well').replace("g.on?'Read the new entry'","g.on?'Check the keeper’s notes'").replace("'Ring it again'","'Play it again'")
a=s.index(' function story')
b=s.index(' return {points')
s=s[:a]+r""" // The lighthouse uses harbor time. Larkwell's clock was fast, so its
 // six strokes are on the earlier part of the recording. The tap is diegetic.
 function story(id,g){
  switch(id){
   case 'sable':
    if(g.on)return [
      s(0,'I’ve marked the tower. Where was your house?'),
      v(0,'Just across the street.\nThe blue door on Mill Lane.')
    ];
    if(g.read)return [s(0,'The dial’s set. Pull the red rope\nbeside the window.')];
    return [
      s(0,'Would you know Larkwell’s bell\nif you heard it again?'),
      v(0,'I used to race it to the bridge.\nI knew every note.'),
      s(0,'Come look at the tide book.\nIt’s open on the desk.')
    ];
   case 'book':
    if(g.on)return [
      s(0,'I’ll put the right time in the margin.\nFive fifty-three. Six strokes.'),
      v(0,'Put the little tap in there too.')
    ];
    if(g.read)return [
      v(0,'Five fifty-three here. Six back home.'),
      s(0,'One pull on the red rope will play it back.')
    ];
    return [
      s(0,'The lighthouse keeper collected recordings\nfrom every bell tower on the ferry route.'),
      v(3,'Any from Larkwell?'),
      s(0,'One. The evening before it vanished.\nHe tried to find the last ferry bell.'),
      s(0,'Here’s his note. “Six o’clock by the\nlighthouse clock. No bell.”'),
      v(0,'He was seven minutes late.'),
      v(4,'Dad kept our clock seven minutes fast.\nGave us time to run for the ferry.'),
      s(0,'So it rang at five fifty-three here. Turn the\ndial back seven minutes and pull the red rope.')
    ];
   case 'bell':
    return g.read?[]:[
      v(0,'What’s this rope for?'),
      s(0,'There’s a diagram in the tide book.\nLet’s check the desk first.')
    ];
   case 'reply':
    return [
      s(5,'Six strokes. What was that little tap\nat the end?'),
      v(4,'Dad’s wedding ring. He always tapped it\nagainst the rim of the bell.'),
      s(0,'You used to go up there with him?'),
      v(0,'Every Sunday. He said he needed a hand\nringing the bell.'),
      v(4,'I got to hold his coat.')
    ];
   case 'well':
    return g.on?[
      s(0,'The lamp’s still lit. We can play it again.'),
      v(4,'Give me a minute.')
    ]:[
      s(0,'See the little lamp at the bottom?'),
      v(0,'I thought that was a coin.'),
      s(0,'It lights up when you play a recording.')
    ];
   case 'fire':
    return [
      v(0,'The kettle’s boiling.'),
      s(1,'How do you take your tea?'),
      v(0,'In the biggest cup you can find.')
    ];
   case 'chart':
    return [
      s(0,'See that little island? Took me three days\nto walk around it.'),
      v(0,'And you just did it with one finger.')
    ];
   case 'stairs':
    return g.on?[v(4,'Dad used to take the tower stairs\ntwo at a time.')]:[
      v(0,'Is someone coming up the stairs?'),
      s(0,'It’s the water under the landing.\nListen. It happens with every wave.')
    ];
  }
  return []
 }
""" +s[b:]
p.write_text(s)
p=Path('atmosphere.js')
s=p.read_text().replace('let ticks=s.ticks;', 'const ticks=-s.ticks;')
p.write_text(s)
p=Path('room.js')
s=p.read_text().replace("if(p.id!=='sable'&&p.id!=='stairs'&&(p.id!=='bell'||g.read))g.actStart=g.time;", """if(p.id==='book'||p.id==='bell'&&g.read)g.actStart=g.time;""")
s=s.replace("g.start=g.time;g.beat=0;", "g.start=g.time;g.beat=0;g.strokes=0;")
s=s.replace('   if(g.beat===1&&elapsed>=2.39){', '   if(g.beat===1&&elapsed>=2.39){')
a=s.index('     if(g.beat===1&&elapsed')
b=s.index('       if(g.heard)',a)
s=s[:a]+"""     // Six separate attacks in the recording. The seventh sound is
     // the lighter, higher metal tap. A glint keeps count without audio.
     if(g.beat===1&&g.strokes<6&&elapsed>=1.70+.88*g.strokes){
       A.cue('answer');g.strokes++;g.keyflash=.83;g.ripple=0;
       if(g.strokes===1)g.flash=.18;
       if(g.strokes===6)g.beat=2
     }
     if(g.beat===2&&elapsed>=7.20){
       g.beat=3;g.keyflash=.64;A.cue('ring')
     }
     if(elapsed>=8.38){
"""+s[b:]
s=s.replace('on:false,read:false,heard:false,','on:false,read:false,heard:false,strokes:0,')
s=s.replace('on:g.on,read:g.read,heard:g.heard,ticks:g.ticks,','on:g.on,read:g.read,heard:g.heard,ticks:g.ticks,strokes:g.strokes,minute:(360-g.ticks)%60,hour:g.ticks>0?5:6,')
s=s.replace("g.pageTime=g.time;g.reveal=0;","""g.stageDelay=!g.reduced&&g.page===0&&['stairs','fire','well'].includes(g.target)?.48:0;
   g.pageTime=g.time+g.stageDelay;g.reveal=0;""")
s=s.replace('if(g.reveal<len){g.reveal=len;return}', 'if(g.reveal<len){g.pageTime=min(g.pageTime,g.time);g.reveal=len;return}')
s=s.replace("else if(g.mode==='ignite'){","else if(g.mode==='ignite'){")
p.write_text(s)
p=Path('audio.js')
s=p.read_text().replace('a*(tap ? .74 : .9),d*(tap ? .82 : 1)','a*(tap ? .85 : .81),d*(tap ? .82 : .59)')
p.write_text(s)
p=Path('dialogue.js')
s=p.read_text().replace('  const age=g.time-g.pageTime;\n  c.save();',"""  const age=g.time-g.pageTime;
  if(age<-.12)return;
  c.save();
  if(age<0)c.globalAlpha=clamp(1+age/.12);""")
p.write_text(s)
p=Path('production/check.py')
s=p.read_text().replace('s = tick(95)','''s = tick(163)
        require(s["strokes"] == 6, "Incorrect Larkwell stroke count")''').replace('s = inspect("book",5)','s = inspect("book",7)').replace('s["ticks"]==7 and s["mode"]=="explore"','s["ticks"]==7 and (s["hour"],s["minute"])==(5,53) and s["mode"]=="explore"')
p.write_text(s)
