from pathlib import Path
d=Path('../../work/dungeons/rewards')
src=(Path('tests')/'decisions.cjs').read_text().replace("require('../combat/","require(process.cwd()+'/combat/").replace("path.join(__dirname,'../encounter.js')","path.join(__dirname,'encounter.js')").replace("assert.equal(rows.wait.outcome,'win','Repeated E stalled on '+id);","if(id.startsWith('deep'))console.error(id, rows.wait.outcome,rows.wait.commands,rows.wait.party,rows.wait.foes,rows.active.map(x=>x.outcome[0]).join(''));")
(d/'decision.cjs').write_text(src)
(d/'encounter.js').write_text(Path('encounter.js').read_text().replace('const opener=!!guardian','const opener=!!guardian||!!BellBattle.rules.patrols[id]'))
