from pathlib import Path
d=Path('../../work/balance16/rattle')
s=(d/'growth.base.js').read_text().replace('thresholds=[0,30,84,145,215,310]','thresholds=Array.from({length:50},(_,i)=>i*50)').replace('(level(p.xp)-1)*5','(level(p.xp)-1)*4').replace('power:high&&strong?8:0','power:(high&&strong?8:0)+Math.floor((level(p.xp)-1)/2)').replace('   return true\n}\nfunction equip','   return true\n}\nfunction equip').replace(' if(p.voyage>=8){team.fieldSize',' team.chapter=p.voyage||(p.chapter2?2:1);\n if(p.voyage>=8){team.fieldSize')
(d/'growth.mock.js').write_text(s)
