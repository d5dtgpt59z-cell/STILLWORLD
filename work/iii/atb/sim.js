const fs=require('fs'),vm=require('vm'),root=process.cwd()+'/';
const base=fs.readFileSync('combat/battle.js','utf8');
const check=fs.readFileSync('tests/voyage-battle.cjs','utf8').replace("const {BellBattle:Battle}=require('../combat/battle.js');","").replace("require('../combat/growth.js')","require(root+'combat/growth.js')").replace('console.log(JSON.stringify({trials,counts},null,2))','return trials;');
for(const n of [0,1,2,3,5])for(const delay of [.0,.4,1])for(const power of [1270,1140]){
 if(n===0&&delay>0)continue;
 const candidate=base.replace('hp:1270','hp:'+power).replace('hp:340','hp:304').replace('?695:','?632:').replace("if(!e.hp){s.finisher=", "if(!e.hp&&e.id==='lacewing'&&enemies[0].hp){expose(enemies[0],"+n+");enemies[0].time=Math.max(0,enemies[0].time-"+delay+");}if(!e.hp){s.finisher=");
 const module={exports:{}};
 new Function('module',candidate)(module);
 const tests=new Function('Battle','require','root',check)(module.exports.BellBattle,require,root);
 console.log(n,delay,power,tests.map(x=>x.losses.length).join(' '));
}
