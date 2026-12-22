from pathlib import Path
p=Path('combat/hud.js');s=p.read_text().replace("headline('Victory',38+shift,67,393,90,-.055);","headline('Victory',42+shift,68,374,81,-.053);").replace("headline(p.name,531+dx,388,375,59,-.05);","headline(p.name,531+dx,393,375,55,-.05,true);").replace("type(line,534,436+23*j,paper,0,382)","type(line,534,445+22*j,paper,0,382)").replace("if(t>=1.08)hint(46,492,'E','Continue',gold)","""if(t>=1.08){
     const x=hint(46,492,'E',practice?'Next battle':'Continue',gold);
     if(practice)hint(x,492,'R','Fight again')
   }""")
s=s.replace("const from=up?0:clamp", "const from=up||!next?0:clamp")
p.write_text(s)
p=Path("encounter.js");s=p.read_text().replace('if(road)startFight();else enterField();','if(road||api.practice)startFight();else enterField();').replace('if(road)leaveRoad(true);','if(road||api.practice)leaveRoad(true);').replace("if(s?.result==='win')return 'Press E to continue.';","""if(s?.result==='win')return api.practice?'E for the next battle. R to fight again.':'Press E to continue.';
   if(s?.result==='loss'&&api.practice)return 'E to retry. Q for the next battle.';""")
p.write_text(s)
p=Path('build-battles.cjs')
s=p.read_text();s=s[:s.index('// Keep the chapter')]+"""// Practice passes its mode through the shared controller and result page.
"""+s[s.index('function inline'):]
s=s[:s.index("    if(name==='encounter.js')")]+s[s.index("    new Function(code)"):]
s=s.replace('let code=name','const code=name')
p.write_text(s)
