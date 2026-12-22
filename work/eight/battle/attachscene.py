exec(open('../../work/eight/battle/wire.py').read().split("rewrite('combat/battle.js'")[0])
rewrite('combat/scene.js',[
 (" // An assist is a timed visit", " function scene(f){", (d/'entrance.js').read_text())
],[
 ('postCrab=false,visitor=null;', 'postCrab=false;'),
 ("     case 'pet':visitor={...d,age:0};break;\n",""),
 ('   if(visitor&&(visitor.age+=dt)>1.82)visitor=null;\n',''),
 ('   if(motion&&a){\n     fx.atmosphere',"""   if(motion&&a&&a.key!=='summon'){
     fx.atmosphere"""),
 ('     if(a){\n       if(a.actor===-1',"""     if(a&&a.key!=='summon'){
       if(a.actor===-1"""),
 ('   visit(s,motion);',"""   if(a?.key==='summon')visit(s,a,motion);"""),
 ("if(!dead&&!s.result&&s.redirect", """if(!dead&&!s.result&&hero.ward){
     light(x,y-60,81,ice,.14);star(x-37,y-70,7+R(2*sin(t*3)),ice)
   }
   if(!dead&&!s.result&&s.redirect""")
])
rewrite('combat/sound.js',[
 ("      case 'pet':", "      case 'heal':", "")
],[
 ("        if(d.actor>=0)cue('choose');", """        if(key==='summon'){
          foley?.play('magic');
          ping(d.pet.evolved?[69,76,81,85,88,93]:[69,76,81,85],.11,.14,.025,.091);
          sweep(.57,.03,.09,.57,.153,.37,2.32);
          if(d.pet.trick==='pounce'||d.pet.trick==='blaze')sweep(.07,foe,contact-.35,.34,.22,1.63,.47);
          break
        }
        if(d.actor>=0)cue('choose');"""),
 ("      case 'impact':\n        if(key==='salvage'", """      case 'impact':
        if(key==='summon'){
          const {trick}=d.pet;
          if(trick==='fetch')cue('heal');
          else if(trick==='pounce')punch(foe,.92);
          else if(trick==='blaze'){shot('rumble',.92,.35,foe,0,.44);shot('crackle',1.34,.25,foe,.06,.34)}
          else ping(trick==='ward'?[69,73,76,81]:[78,83,88,90],.27,.096,0,.071);
          break
        }
        if(key==='salvage'""")
])
