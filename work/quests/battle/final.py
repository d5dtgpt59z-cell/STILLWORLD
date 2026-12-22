from edit import *
edit('combat/scene.js',[("postCrab=!!s.action?.link","postCrab=!!(s.action?.link||s.action?.signature)")])
edit('combat/battle.js',[
("if(a.signature){s.bolts++;a.bolt=e.i}","if(a.signature)a.bolt=e.i;"),
("a.fired=true;s.bolts--;","a.fired=true;\n       if(a.key!=='build')s.bolts--; // Twin Pawl launches a free shot while winding the spring.")])
edit('combat/hud.js',[
("if(s.quest&&s.quest.hero===p.hero&&!s.commands)return [","if(s.quest&&s.quest.hero===p.hero&&!s.commands&&!p.signature)return ["),
("if(['weigh','recall','deadbolt'].includes(threat.key))","""if(threat.key==='wick')return 'Guard to stop Wick Bite';
     if(threat.key==='kickback')return 'Guard to slow the pump';
     if(threat.key==='dredge')return 'Guard the hook';
     if(['weigh','recall','deadbolt','mallet'].includes(threat.key))""")])
edit('combat/effects.js',[("else if(hero===7)dial(x,y-108,42,t,glow,true);","else if(hero===7)dial(x,y-199,40,t,glow,true);")])
