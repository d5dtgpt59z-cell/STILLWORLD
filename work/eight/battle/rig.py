exec(open('../../work/eight/battle/build.py').read().split("patch('combat/battle.js'")[0])
rig=Path('../../work/eight/battle/postmaster.js').read_text()
patch('combat/puppet.js',[
('// The same joint cuts',rig+'// The same joint cuts'),
("   if(id==='choir')ChoirArmor(im);\n   if(id==='breaker'", "   if(id==='postmaster')return PostmasterPoses(im,{hold,ramp});\n   if(id==='choir')ChoirArmor(im);\n   if(id==='breaker'"),
("const warden=id==='warden'", "const postal=id==='postmaster',warden=id==='warden'"),
("phase=(keeper||warden)","phase=(keeper||warden||postal)"),
("heavy=slag||bear||clerk&&a.key==='punch'", "heavy=slag||bear||clerk&&a.key==='punch'||postal&&a.key==='stamp'"),
("if(id==='choir'||id==='regent'){", "if(id==='choir'||id==='regent'||postal){"),
("const key='still/'+k+'/'+b.phase;","const key='still/'+k+'/'+b.phase+(postal&&act?a.key:'');"),
("move:k===1||k===2?'borrow':'',", "move:k===1||k===2?postal?a.key:'borrow':'',"),
("if(eye)light(...eye,bird?", "if(postal&&bell)light(...bell,67,'#ff3b11',.12+.25*b.time+(act?.25:0));\n       if(eye)light(...eye,postal?23:bird?"),
("warden?21:52,bird?", "warden?21:52,postal?'#63fff4':bird?")])
patch('combat/sound.js',[
("['attack','punch','crush'", "['attack','punch','stamp','crush'"),
("}else if(key==='punch'||key==='audit'){\n          paper", """}else if(key==='stamp'||key==='letters'){
          shot('plate',.82,.22,foe,.025,.25);
          for(let j=0;j<(key==='letters'?5:1);j++)paper(foe+.16*j,.078+j*.079,.18);
          sweep(foe,dest,.22,.359,.205,.55,2.1)
        }else if(key==='punch'||key==='audit'){
          paper"""),
("}else if(key==='punch'||key==='audit'){\n          if", """}else if(key==='stamp'){
          stamp(dest,1.28);shot('plate',.62,.18,dest,.058,.28)
        }else if(key==='letters'){
          paper(.14,0,.23);paper(.53,.045,.22);ping([82,78,75],.35,.08,.02,.045)
        }else if(key==='punch'||key==='audit'){
          if""")])
