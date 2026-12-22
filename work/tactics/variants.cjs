const fs=require('fs');
let helper=fs.readFileSync('work/tactics/tactics.cjs','utf8').split('module.exports=run')[0];
for(let [k,t] of [
 ['old','index===1?1:0'],
 ['retain','index===1||index===0&&memory[actor]===1&&game.list(actor)[1].disabled?1:0'],
 ['skills','1'],
 ['all','index===1||index===2||index===3||memory[actor]===1&&game.list(actor)[1].disabled?1:0']
]){
 let script=helper.replace('.replace(\'if(road)',".replace('index===1?1:0',"+JSON.stringify(t)+").replace('if(road)");
 let run=Function('require',script+'return run;')(require);
 let first=[[],[0],[1],[2],[0,1],[0,1,2]].map(m=>run('bridge','E',1,'wait',m));
 let delays=[0,.5,.75,1,1.25,1.5,1.75,2].map(d=>run('bridge','E',d,'active'));
 console.log(k,first.map(r=>r.out[0]+r.HP+'-'+r.enemy),delays.map(r=>r.out[0]+r.HP+'-'+r.enemy))
}
