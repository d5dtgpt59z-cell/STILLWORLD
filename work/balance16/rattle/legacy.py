from pathlib import Path
def edit(name,changes):
 p=Path("tests/"+name+".cjs");s=p.read_text()
 for old,new in changes:
   assert s.count(old)==1, old
   s=s.replace(old,new)
 p.write_text(s)
edit("decisions",[("""  const api={mode,sound:silent,keys:new Set(),reduced:false};""","""  // Use the chapter's shortcut level and roster, with no earlier victories,
  // learned moves, preparation, purchases, or companion assistance.
  const chapter=({grove:2,latch:3,echo:4,trawl:5,watch:6,escort:7})[id]||
    TrailGrowth.bosses.findIndex(rooms=>rooms.includes(id))+1||1;
  const p=TrailGrowth.restore();
  if(chapter>1){
    assert(TrailGrowth.beginChapter(p));assert(TrailGrowth.recruit(p));
    for(let n=3;n<=chapter;n++){
      assert(TrailGrowth.beginVoyage(p,n));
      if(n<7)assert(TrailGrowth.join(p,n+1));
      if(n===9)assert(TrailGrowth.recover(p,1))
    }
    if(chapter===8)p.reunited=true
  }
  assert.equal(TrailGrowth.level(p.xp),chapter*2-1);
  const api={mode,sound:silent,keys:new Set(),reduced:false,voyage:chapter,
    bonuses:()=>TrailGrowth.bonuses(p)};""")])
edit('grove-battle',[("""    for(let i=0;i<4;i++)for(let skill=0;skill<3;skill++)assert(G.train(p,i,skill));""","""    assert.equal(G.points(p),2);
    for(let i=0;i<4;i++){
      assert(G.train(p,i,0));assert(G.train(p,i,1));
      assert(!G.train(p,i,2),'Steady Feet and its equivalents unlock with a third point')
    }"""),("assert.equal(g.s.team[1].hp,175);","assert.equal(g.s.team[1].hp,g.s.team[1].max);"),("assert.equal(g.s.team[2].hp,152);","assert.equal(g.s.team[2].hp,g.s.team[2].max);"),("assert.equal(g.s.team[1].hp,175-Math.ceil(69/4));","assert.equal(g.s.team[1].hp,g.s.team[1].max-Math.ceil(69/4));"),("assert.deepEqual(g.s.team.map(h=>h.hp),[230,201-36,152]);","assert.deepEqual(g.s.team.map(h=>h.max-h.hp),[0,36,0]);")])
edit('voyage-battle',[("""   if(chapter===4)for(const id of ['latch','tidebell'])assert(G.award(p,id));""","""   if(chapter===4)for(const id of ['latch','tidebell'])assert(G.award(p,id));
   // The third point unlocks at level 9. In chapter III, make the
   // trained fixture earn the difference from the earlier roads.
   if(chapter===3)for(const slot of ['eastWild0','eastWild1','eastWild2','northWild0','northWild1','groveWild0']){
     assert(G.award(p,'ray',slot))
   }
   assert(G.points(p)>=3);""")])
edit('growth',[("""for(const n of [0,1,3,4,7]){
  const rank=G.level(replay(n).xp);""","""assert.deepEqual(G.trainingLevels,[1,4,9,15,22,30]);
for(const [j,threshold] of G.trainingLevels.entries()){
  const p=G.restore();
  p.xp=G.thresholds[threshold-1];
  assert.equal(G.points(p),j+1);
  assert.equal(G.nextPoint(p),G.trainingLevels[j+1]||null);
  if(j){p.xp--;assert.equal(G.points(p),j)}
}
for(const [index,chapter] of [1,3,5,9,12,16].entries()){
  const rank=index+1,checkpoint=G.restore();
  if(chapter>1){
    assert(G.beginChapter(checkpoint));assert(G.recruit(checkpoint));
    for(let n=3;n<=chapter;n++){
      assert(G.beginVoyage(checkpoint,n));if(n<7)assert(G.join(checkpoint,n+1));
      if(n===9)assert(G.recover(checkpoint,1))
    }
  }
  assert.equal(G.points(checkpoint),rank);"""),("const p=replay(n);","const p=G.restore(checkpoint);"),
("""function trained(choices,items=[]){
  const p=replay();""","""function trained(choices,items=[]){
  // An old chapter I save reached level 5 before the new milestones.
  // Preserve all five previously earned points after a second reload.
  const old=replay();
  assert.equal(G.points(old),2);
  delete old.steps;
  const p=G.restore(old);
  assert.equal(G.points(p),5);assert.deepEqual(G.restore(p),p);"""),
("base[1]+20+hp","base[1]+16+hp"),("base[3]+power","base[3]+2+power"),
("[270,195,190]","[266,191,186]"),("[72,43,36]","[74,45,38]"),
("const survey=learned?38:23;","const survey=learned?38:23,venn=learned?60:58,pip=learned?38:36;"),
("assert.equal(s.boss.max-s.boss.hp,(counter?0:58)+survey);","assert.equal(s.boss.max-s.boss.hp,(counter?0:venn)+survey);"),
("(counter?0:58)+survey+1.5*((redirect?0:36)+returned)","(counter?0:venn)+survey+1.5*((redirect?0:pip)+returned)"),("Math.round([90,57,52][i]*(mark?1.5:1))","Math.round(([90,57,52][i]+(encore?2:0))*(mark?1.5:1))"),("[490,45]","[490,encore?43:45]")])
