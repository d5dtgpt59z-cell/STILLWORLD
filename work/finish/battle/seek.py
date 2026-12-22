from rewrite import *
s=(d/'tune.cjs').read_text().replace('for(const delay of [7,8,9,10,11,12,13,14]) {','for(const delay of [7]) {').replace("for(const party of parties)console.log(party,rows.find(r=>r.won.includes(party)));","""const left=new Set(parties);while(left.size){const score=r=>r.won.filter(a=>left.has(a)).length,best=rows.sort((a,b)=>score(b)-score(a))[0];if(!score(best))break;console.log(best);best.won.forEach(a=>left.delete(a))}""")
(d/'seek.cjs').write_text(s)
