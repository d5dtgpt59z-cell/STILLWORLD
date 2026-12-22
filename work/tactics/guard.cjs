const fs=require('fs');
let helper=fs.readFileSync('work/tactics/tactics.cjs','utf8').split('module.exports=run')[0];
for(let [k,guard] of [
 ['baseline','false'],
 ['hint','false'],
 ['guardSP',"state.intent.key==='toll'&&d.i!==0&&!game.list()[2].disabled"],
 ['guardAll',"state.intent.key==='toll'&&!game.list()[2].disabled"],
 ['guardAlt',"state.intent.key==='toll'&&selected===0&&!game.list()[2].disabled"]
]){
 let tweak=k=='baseline'?'null':"(("+guard+")?2:selected)";
 let script=helper.replace('.replace(\'if(road)',".replace('let used=[],memory=[];', 'let used=[],memory=[],fallback=false;').replace('selected=game.list()[plan]?.disabled?0:plan',"+JSON.stringify("selected=game.list()[plan]?.disabled?0:plan;const tmp="+tweak+";if(tmp!==null){selected=tmp;fallback=selected!==plan}")+").replace('memory[actor]=index===1?1:0;',"+JSON.stringify("if(!fallback)memory[actor]=index===1?1:0;fallback=false;")+").replace('if(disposed||paused',"+JSON.stringify("if(/^(Digit[1-5]|Key[WASD])$/.test(code))fallback=false;if(disposed||paused")+").replace('if(road)");
 let run=Function('require',script+'return run;')(require);
 let first=[[],[0],[1],[2],[0,1],[0,1,2]].map(m=>run('bridge','E',1,'wait',m));
 let delays=[0,.5,.75,1,1.25,1.5,1.75,2].map(d=>run('bridge','E',d,'active'));
 console.log(k,first.map(r=>r.out[0]+r.HP+'-'+r.enemy+' '+r.cmd+'c'+r.rel+'r').join(', '),delays.map(r=>r.out[0]+r.HP+'-'+r.enemy).join(', '))
 for(let t=1;t<=3;t++){
   let w=0,n=0;function rec(steps,j){if(steps.length===t){n++;w+=run('bridge','E',0,'wait',steps).out==='win';return};for(let i=j;i<10;i++)rec([...steps,i],i+1)}rec([],0);console.log(w,n)
 }
 console.log(first[0].ts)
}
