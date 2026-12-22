from pathlib import Path
import sys
src=Path('../../work/ii/combats.py').read_text()
src=src.replace("d.mkdir(exist_ok=True)","d=d/(sys.argv[1]); d.mkdir(exist_ok=True)").replace("step(cmd,6);","if(cmd)fight.key('KeyE');for(let t=0;t<6;t++)fight.tick(1/60);")
src=src.replace(" b.close()",''' print(q.evaluate("""async()=>{
 const d=await BattlePreviewAudio(5,[
 [0,'reset',{},'warden'],[.05,'begin',{actor:0,hero:3,key:'split',impact:.4992}],
 [.55,'impact',{actor:0,hero:3,key:'split'}],
 [.73,'begin',{actor:-1,key:'borrow',target:0,impact:.6}],
 [1.33,'impact',{actor:-1,key:'borrow',target:0}],
 [1.33,'block',{target:0,kind:'split'}],[1.84,'response',{returnType:'split'}],
 [2,'begin',{actor:1,hero:3,key:'attack',link:{with:2},impact:.734}],
 [2.74,'impact',{actor:1,hero:3,key:'attack',link:{with:2}}],
 [3,'begin',{actor:-1,key:'night',target:-1,impact:.6}],
 [3.6,'impact',{actor:-1,key:'night',target:-1}],
 [4,'begin',{actor:-1,key:'snuff',target:2,impact:.6}],
 [4.6,'impact',{actor:-1,key:'snuff',target:2}]
 ]);
 const channels=[0,1].map(i=>d.getChannelData(i).reduce((acc,v)=>Math.max(acc,Math.abs(v)),0));
 if(!channels.every(v=>v>.01&&v<1))throw Error(JSON.stringify(channels));return channels
 }"""))
 b.close()''')
exec(src)
