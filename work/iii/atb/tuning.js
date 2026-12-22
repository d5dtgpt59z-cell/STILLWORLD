const fs=require('fs'),root=process.cwd()+'/';
const base=fs.readFileSync('combat/battle.js','utf8');
const check=fs.readFileSync('tests/voyage-battle.cjs','utf8').replace("const {BellBattle:Battle}=require('../combat/battle.js');","").replace("require('../combat/growth.js')","require(root+'combat/growth.js')").replace('console.log(JSON.stringify({trials,counts},null,2))','return trials;');
for(const penalty of [.0,.075,.10,.15])for(const level of [18,22,26])for(const power of [1270,1150,1040]){
 const candidate=base.replace('hp:1270','hp:'+power).replace('hp:340','hp:298').replace('?695:','?606:').replace("['Refrain',28,4.7]","['Refrain',"+level+",4.85]").replace("==='refrain'?.15","==='refrain'?"+penalty).replace("['Peal',79,4.5]","['Peal',73,5.15]");
 const module={exports:{}};
 new Function('module',candidate)(module);
 const tests=new Function('Battle','require','root',check)(module.exports.BellBattle,require,root);
 console.log(penalty,level,power,tests.map(x=>x.losses.length).slice(12).join(' '));
}
