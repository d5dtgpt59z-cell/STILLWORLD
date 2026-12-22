from pathlib import Path
D=Path(__file__).resolve().parent
p=D/'sim.cjs'
s=(D/'sim0.cjs').read_text()
s=s.replace("const level=2*chapter-1+(rich?Math.min(10,chapter-1):equipped?Math.floor(chapter/2):0);\n p.xp=G.thresholds[level-1];\n assert.equal(G.level(p.xp),level);","const level=G.level(p.xp);").replace("[1,4,9,15,22,30].filter(n=>n<=level).length","G.points(p)")
s=s.replace('    const build=make(n,kind,','    const build=make(n,kind,')
s=s.replace("if(equipped){\n   for(let n=1;n<chapter;n++)for(const k of roads[n])assert(G.award(p,k));\n }","""if(equipped){
   for(let n=1;n<chapter;n++){
     for(const k of rich?roads[n]:[roads[n].at(-1)])assert(G.award(p,k));
     if(rich&&n>2)for(const slot of [0,1])assert(G.award(p,wilds[n][slot],'voyageWild'+((n-3)*2+slot)));
   }
 }""")
s=s.replace("const heal=weakest.hp<=(threat?.damage||65)&&!weakest.guard&&!weakest.counter;", "const heal=weakest.hp<=(guard>2?65:threat?.damage||65)&&!weakest.guard&&!weakest.counter;").replace("['weigh','tug','shelter','deadbolt','recall','express','halt','borrow']", "['weigh','tug','shelter','deadbolt','recall','express','halt','borrow','auger']")
s=s.replace('if(guard>1&&threat?.area&&use(2)&&boss.time>=.5)', "if(guard>1&&threat?.area&&use(2)&&boss.time>=(guard===2?.5:guard===3?1:guard===4?.2:guard===5?.6:.85))")
p.write_text(s)
