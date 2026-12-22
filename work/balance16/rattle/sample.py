from pathlib import Path
D=Path(__file__).resolve().parent
s=Path('tests/guardians.cjs').read_text().replace("require('../combat/battle.js')","require('./tuned.js')").replace("require('../combat/growth.js')","require(process.cwd()+'/combat/growth.js')").replace("require.resolve('../encounter.js')","require.resolve(process.cwd()+'/encounter.js')")
s=s.replace("for(const id of encounters)for(const mode","for(const id of encounters.filter(k=>['diver','archive'].includes(k)))for(const mode",1)
s=s.replace("assert.equal(s.result,'win',[id,mode,i,j,k].join('/'));","if(s.result==='loss')console.log(id,mode,[i,j,k].join('')+'/'+s.boss.hp);")
(D/'sampling.cjs').write_text(s)
