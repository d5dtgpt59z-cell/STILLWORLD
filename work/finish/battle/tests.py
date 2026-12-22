from rewrite import *
s=(d/"checkgrid.cjs").read_text()
s=s.replace("require(process.cwd()+'/combat/", "require('../combat/")
s=s.replace('function tactic(g,policy){','''// Try the default offense first, then guard single threats, then
// protect against party hits when the enemy approaches its next turn.
// No purchases, summons or training are needed for any lineup.
function tactic(g,policy){''').replace('if(hero===6)return [1,e.i];','if(hero===1||hero===6)return [1,e.i];').replace('   if(hero===1)return [1,e.i];\n','')
s=s.replace("for(const id of encounters)for", "const rows=[];\nfor(const id of encounters)for").replace("length,failed=[];", "length;")
s=s.replace("   p.lineup=[i,j,k];","""   p.lineup=[i,j,k];
   assert.deepEqual(G.active(G.restore(p)),p.lineup);""")
s=s.replace("     if(s.result==='loss'){failed.push([i,j,k].join('')+'/'+s.boss.hp);break}", "     assert.equal(s.result,'win',[id,mode,i,j,k].join('/'));")
s=s[:s.index(' console.log')]+''' assert.equal(row.wins,n*(n-1)*(n-2));rows.push(row)
}
'''
Path("tests/guardians.cjs").write_text('// Run with node tests/guardians.cjs. Exercises chapters IX through XV.\n'+s)
