from pathlib import Path
def patch(f,a,b):
 p=Path(f);s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
patch('index.html','src="approach.js"','src="combat/bell-entry.js"')
patch('combat/sound.js','    kit={lead,strings,bass,key,kick,tom,snare,bell,noise,',"""    const brokenBell=sample(1,t=>{
      const a=tau*t;
      return .15*sin(147*a)*exp(-9.6*t)+.075*sin(294*a)*exp(-13*t)+
        .045*sin(437*a)*exp(-22*t)+.024*sin(795*a)*exp(-39*t)+.012*sin(1176*a)*exp(-77*t)
    });
    kit={lead,strings,bass,key,kick,tom,snare,bell,brokenBell,noise,""")
patch('combat/sound.js',"      case 'ready': shine","      case 'brokenBell': fx('brokenBell',1,1,1.25,0,0,.008);break;\n      case 'ready': shine")
patch('game.js',' encounter.entry=wild.approach(scene);\n','')
patch('game.js','encounter,q.kind);encounter.entry=null;mix()', 'encounter,q.kind);mix()')
p=Path('roaming.js');s=p.read_text();s=s[:s.index(' function approach(scene)')]+s[s.index(' return {retreat:pack.retreat'):];p.write_text(s.replace('drawAlert,approach,active','drawAlert,active'))
patch('world/view.js','   const yaw=ground?', '   BrokenBell.focus(c,480,air?334:sea?348:304);\n   const yaw=ground?')
patch('journey.js','    if(!hideUI)cues(t)','    BrokenBell.focus(c,hero.x*z-ox,hero.y*z-oy);\n    if(!hideUI)cues(t)')
patch('grove/scene.js','   const project=(x,y)=>[R(x*z-ox),R(y*z-oy)];','   const project=(x,y)=>[R(x*z-ox),R(y*z-oy)];\n   BrokenBell.focus(c,...project(hero.x,hero.y));')
patch('combat/field.js','   notices(motion,t);','   BrokenBell.focus(c,hero.x*camera.z-camera.x,hero.y*camera.z-camera.y);\n   notices(motion,t);')
p=Path('encounter.js');s=p.read_text().replace('t=0,trans=0,entry=api.entry','t=0,entry=null').replace('t=trans=0','t=0').replace("   cue('ready')","   if(!entry)cue('ready')").replace("   keys.clear();page='transition';trans=0;cue('phase')","   entry=BrokenBell.create(api);startFight()").replace(" if(road||api.practice)startFight();else enterField();"," if(api.practice)startFight();else if(road)challenge();else enterField();")
i=s.index("     if(page==='transition')");j=s.index('   }\n   c.restore()',i);s=s[:i]+s[j:]
i=s.index("   }else if(page==='transition')");j=s.index("   }else if(page==='battle')",i);s=s[:i]+s[j:]
s=s.replace("   if(entry&&/^(Key[WASDEZX]|Tab|Digit[1-6]|Space|Enter|NumpadEnter)$/.test(code))entry=null;","""   if(entry){
     if(/^Digit[1-6]$/.test(code))entry=null;
     else {if(ok||code==='KeyX')entry=null;return}
   }""")
p.write_text(s)
