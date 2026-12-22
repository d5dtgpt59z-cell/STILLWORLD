from pathlib import Path
p=Path('tests/voyage-battle.cjs')
s=Path('../../work/iii/atb/base/tests.cjs').read_text().replace('function act(g){','function act(g,policy){')
s=s.replace(' if(weak.hp<=70',' if(weak.hp<=75')
s=s.replace(' if(cmd[4]',""" if(policy&&!cmd[2].disabled&&s.threat?.target===i&&['borrow','peal'].includes(s.threat.key))return [2];
 if(cmd[4]""")
s=s.replace("else if(p.hero!==5||foes.length>1||e.time>.7)return [1]","else if(p.hero!==5||policy===1||e.time>(policy===2?.26:.70)||!policy&&foes.length>1)return [1]")
s=s.replace('trained,wins:0,losses:[]','trained,wins:0,policies:[0,0,0],losses:[]')
a,b=s.index('   const group='),s.index('   r.min=')
play=s[a:b].replace('   const group=[i,j,k],g=start(id,group,trained,mode),s=g.s;','   const g=start(id,group,trained,mode),s=g.s;').replace('act(g)','act(g,policy)')
s=s[:a]+'''   const group=[i,j,k];
   for(let policy=0;policy<3;policy++){
'''+''.join('  '+k+'\n' for k in play.splitlines(True) if False)+''.join('  '+k for k in play.splitlines(True))+'''     if(!s.result||s.result==='loss'&&policy<2)continue;
'''+s[b:]
s=s.replace('   r.min=', '     r.min=').replace('   if(s.result===\'win\'){','     if(s.result===\'win\'){').replace('     assert(G.award(g.p,id));','       assert(G.award(g.p,id));').replace('     assert.deepEqual(G.restore(g.p),g.p);','       assert.deepEqual(G.restore(g.p),g.p);')
s=s.replace('     r.wins++\n   }else r.losses.push(group.join(\'\'))', '''       r.wins++;r.policies[policy]++
     }else r.losses.push(group.join(''))
     break
   }''')
s=s.replace('for(const id of ids)for','''// Start with the same ordinary pressure/healing policy for every
// lineup. After a loss, try guarding the Warden's two single strikes
// while Attune plays each turn or only if it can drain a full beat.
for(const id of ids)for''')
p.write_text(s)
