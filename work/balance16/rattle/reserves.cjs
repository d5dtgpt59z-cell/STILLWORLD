const {make,play,roads,wilds,G,Battle}=require('./sim.cjs');
for(const ch of [2,3,4,5,6,7,9,10,11,12,13,14,15])for(const mode of ['wait','active']){
 const id=roads[ch].at(-1),n=({2:4,3:5,4:6,5:7,6:8,7:8,9:3,10:4,11:6,12:7,13:8,14:8,15:8})[ch];
 const fail=[],wins=[],setting=process.env.SET||'lean';
 const delay=+(process.env.DELAY||.35);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(i!==j&&j!==k&&k!==i){
    const kit=make(ch,setting,false,[i,j,k]);
    let r;
    for(let strategy=0;strategy<7;strategy++){
      r=play(id,kit,'read',mode,strategy,delay);
      if(r.outcome==='win')break
    }
    if(r.outcome==='win')wins.push(r.commands);
    else fail.push([i,j,k].join('')+'/'+r.left)
 }
 wins.sort((a,b)=>a-b);
 console.log(ch,mode,wins.length+'/'+(wins.length+fail.length),wins[0],wins[Math.round(wins.length*.5)],wins.at(-1),fail.slice(0,8).join(' '));
}
