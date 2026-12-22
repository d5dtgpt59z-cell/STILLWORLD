const {TrailGrowth:G}=require('../../outputs/STILLWORLD-First-Light/combat/growth.js'),a=require('node:assert/strict')
let p=G.restore();G.beginChapter(p);G.recruit(p);
for(let n=3;n<=15;n++){
 a(G.beginVoyage(p,n));G.join(p,n+1)
 for(const id of G.bosses[n-1])G.award(p,id);if(n<9)a(!G.install(p))
 if([9,11,13].includes(n)){
 const before=G.bonuses(p), r=G.retrofits[p.refits||0]
 a(!G.install({...p,coins:r[1]-1}))
 if(p.coins<r[1]){for(let i=0;i<15;i++){G.award(p,G.bosses.flat()[i]);if(p.coins>=r[1])break}}
 console.log(n,r[2],p.coins)
 a(G.install(p));a(!G.install(p))
 const loaded=G.restore(JSON.parse(JSON.stringify(p)))
 a.equal(loaded.refits,p.refits);a.equal(loaded.coins,p.coins)
 a.equal(G.bonuses(loaded)[0][r[4]],before[0][r[4]]+r[5])
 }
}
