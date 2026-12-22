from pathlib import Path
__file__=str(Path('tests/survey.py').resolve())
s=Path(__file__).read_text().replace("path=str(BASE/(name+'.js'))", """content=(BASE/(name+'.js')).read_text().replace("'use strict';","")""")
s=s.replace("bridges,roads:{wet,blocked,disjoint}",'''bridges,roads:{wet,blocked,disjoint,
    alternatives:[[462,280],[431,289],[445,264],[430,279],[439,273],[464,267],[401,296],[425,294]].map(([x,y])=>[x,y,coast.label[key(x,y)]===ocean]),
    waterNear:pts.filter(p=>p.id==='city'||p.id==='pilgrim').map(p=>{
      let best=9999,bpos=null;
      for(let y=p.y-130;y<p.y+130;y++)for(let x=p.x-130;x<p.x+130;x++){
        const d=Math.hypot(x-p.x,y-p.y);if(d>=best)continue;
        let safe=true;for(let i=0;i<12;i++){ if(coast.label[key(Math.round(x+9*Math.cos(i*Math.PI/6)),Math.round(y+9*Math.sin(i*Math.PI/6)))]!==ocean){safe=false;break}}
        if(safe){best=d;bpos=[x,y]}
      }return [p.id,bpos]})}''')
exec(s)
