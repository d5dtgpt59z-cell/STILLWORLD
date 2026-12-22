from pathlib import Path
from playwright.sync_api import sync_playwright
import zipfile
d=Path(__file__).resolve().parent
old=zipfile.ZipFile(d.parent/'enemy/before/STILLWORLD-The-Seventh-Minute.zip').read('STILLWORLD-First-Light/journey.js').decode().replace('window.Journey','window.OldJourney')
with sync_playwright() as p:
 for key in ['chromium','webkit','firefox']:
  b=getattr(p,key).launch()
  pg=b.new_page(viewport={'width':960,'height':540})
  pg.goto((d/'test.html').as_uri())
  pg.evaluate('loaded')
  pg.add_script_tag(content=old)
  print(key,pg.evaluate('''()=> {
    const routes={
          coast: ['a98 wa7 a44','a49'],
          east: ['s30 as40 s12 sd15 d38 sd13 d38 sd10 d48','w19 aw23 w62 d39 sd13 d75'],
          north: ['a78 aw13 a40 w36','w24 aw19 a18']
    }
    let count=0;
    const hit=[];
    for(const z of [0,1,2])for(const reduced of [true,false])for(const id in routes){
      keys.clear()
      let stop=false;
      const api={im,c,keys,reduced,zoom:z,step(){},fx(){},flag(k){return k==='joined'?id!=='coast':k===id+'Stop'?stop:false}};
      const a=Journey(api,id),b=OldJourney(api,id);
      for(const segment of routes[id]){
        for(const held of segment.split(' ')){
          keys.clear()
          for(let k of held.replace(/[0-9]/g,''))keys.add('Key'+k.toUpperCase())
          for(let i=0;i<parseInt(held.replace(/[^0-9]/g,''));i++){
            a.tick(.05);b.tick(.05)
            const now=a.state(),then=b.state()
            count++
            if(now.x!==then.x||now.y!==then.y||now.near!==then.near||now.speed!==then.speed||JSON.stringify(now.cam)!==JSON.stringify(then.cam)) throw Error('Path differs '+id+' '+held)
            if(i===3)a.draw()
          }
        }
        if(a.state().near!==(stop?'end':'stop'))throw Error('miss '+id+' '+a.state().near)
        hit.push(id+':'+a.state().near)
        stop=true
      }
    }
    return [count,hit.length]
  }'''),flush=True)
  b.close()
