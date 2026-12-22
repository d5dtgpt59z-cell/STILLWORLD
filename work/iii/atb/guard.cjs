const fs=require('fs'),root=process.cwd()+'/';
const base=fs.readFileSync('combat/battle.js','utf8');
const check=fs.readFileSync('tests/voyage-battle.cjs','utf8').replace("const {BellBattle:Battle}=require('../combat/battle.js');","").replace("require('../combat/growth.js')","require(root+'combat/growth.js')").replace('console.log(JSON.stringify({trials,counts},null,2))','return trials;').replace("for(const id of ids)","for(const id of ['chorus'])").replace(/for\(const k of \['turn'.*\n/,'').replace("if(i===j||i===k||j===k)continue;","if(!['145','152','415','451','514','541'].includes(''+i+j+k))continue;");
for(const hp of [100,75,50,25])for(const guard of ['false',"s.threat?.key==='borrow'","s.threat?.key==='borrow'||s.threat?.key==='peal'"])for(const music of ['foes.length>1||e.time>.7','true','foes.length>1','e.time>.26']){
 const module={exports:{}};
 new Function('module',base)(module);
 const tests=new Function('Battle','require','root',check.replace('n*(n-1)*(n-2)','6').replace("weak.hp<=70","weak.hp<="+hp).replace('if(cmd[4]',"if(!cmd[2].disabled&&s.threat?.target===i&&("+guard+"))return [2];if(cmd[4]").replace("foes.length>1||e.time>.7",music))(module.exports.BellBattle,require,root);
 console.log(hp,guard.length,music,'fail',tests[0].losses.join(','),tests[2].losses.join(','));
}
