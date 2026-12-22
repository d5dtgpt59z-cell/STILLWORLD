exec(open('../../work/eight/battle/wire.py').read().split("rewrite('combat/battle.js'")[0])
rewrite('combat/hud.js',[
 ("     const {used,trick,name,amount,target}=", "   }\n }\n function nextHero", """     const {used,name,label}=s.pet;
     const y=s.team.length===2?492:476;
     box(492,y-7,433,1,'#94745777');
     if(f.summon){
       words('Summon',505,y,gold);
       words('Free   ·   Once per battle',919,y,aqua,1,'right')
     }else{
       words(used?name:'6   Summon',505,y,used?cream:gold);
       words(used?label:name,677,y,cream);
       words(used?'Used':'Free',919,y,used?muted:aqua,1,'right')
     }
""")
],[
 ("if(!p.hp)words('Down',586,y+6,red);","""if(!p.hp)words('Down',586,y+6,red);
     if(p.ward)words('+'+p.ward,618,y+6,aqua,1,'right');"""),
 ("const amount=t.support||redirected||blocked||covered?'':t.area?' up to '+t.damage:'  -'+(defense?.guard?Math.ceil(t.damage/4):t.damage);", """const loss=Math.max(0,(defense?.guard?Math.ceil(t.damage/4):t.damage)-(hero?.ward||0));
     const amount=t.support||redirected||blocked||covered?'':t.area?' up to '+t.damage:'  -'+loss;"""),
 (" function menu(f){", (d/'summonhud.js').read_text()+" function menu(f){"),
 ("   const mood=p.hp", """   if(f.summon)return summonPicker(f);
   if(s.action?.key==='summon')return summonCard(f);
   const mood=p.hp"""),
 ("   // The attack is already highlighted", """   if(f.summon){
     const multiple=s.pets[f.summon.index].trick==='pounce'&&s.enemies.length>1;
     const y=staged(s)?(s.enemies.length===2?108:59):10;
     plate(331,y,298,48);
     centered(multiple?'A D   Pet    W S   Foe':'A D   Choose companion',480,y+7,gold);
     centered('E   Summon    X   Back',480,y+26,aqua);return
   }
   // The attack is already highlighted""")
])
