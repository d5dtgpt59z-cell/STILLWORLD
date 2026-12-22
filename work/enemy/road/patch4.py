from pathlib import Path
p=Path('../../../outputs/STILLWORLD-First-Light/combat/road-poses.js');s=p.read_text()
i=s.index('     put(c,artNow.body,0,0);\n     patch(c,')
s=s[:i]+"""     if(pose===3)patch(c,'#18142f',[159,111,176,113,181,142,188,164,175,163,165,139]);
     if(pose===2){
       // A visible hinge from the collar to the far, upward-facing petal.
       patch(c,'#1b1636',[200,193,228,190,222,199,196,203]);
       patch(c,'#3d6571',[203,194,226,192,224,195,197,199]);
       patch(c,'#e49d67',[205,195,218,192,225,193,213,195])
     }
"""+s[i:]
s=s.replace('       put(c,artNow.crown,0,0);',"""       if(pose===1){
         patch(c,'#0c888d',[268,194,272,195,265,211,260,222,256,227,256,220]);
         patch(c,'#51fff4',[269,194,271,195,261,216,259,225,257,224,257,219])
       }
       put(c,artNow.crown,0,0);""")
p.write_text(s)
