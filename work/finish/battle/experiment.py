from rewrite import *
s=(d/"grid.cjs").read_text().replace('for(const id of encounters)for','for(const id of encounters.slice(-2))for')
start=s.index(' if(weak.hp')
end=s.index(' if(!commands[1]',start)
s=s[:start]+''' const targets=s.threat.target===s.actor,critical=weak.hp<=(policy<3?76:s.threat.damage+1);
 if(!commands[3].disabled&&(critical||!weak.hp)&&(!policy||s.actor!==s.threat.target||!weak.hp))return [3,weak.i];
 if(policy&&!commands[2].disabled&&targets&&['weigh','tug','shelter','deadbolt','recall','express'].includes(s.threat.key))return [2];
 if(policy>=3&&!commands[2].disabled&&s.threat.area&&actor.hp<=(policy===3?50:policy===4?100:160))return [2];
 '''+s[end:]
s=s.replace('policies:[0,0,0]', 'policies:[0,0,0,0,0,0]').replace('policy<3;policy++','policy<6;policy++').replace("&&policy<2)continue","&&policy<5)continue").replace('policy===1||e.time>(policy===2?.26:.7)','policy===1||e.time>(policy===2?.26:policy<3?.7:.25)')
(d/'experiment.cjs').write_text(s)
