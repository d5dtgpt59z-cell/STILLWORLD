from pathlib import Path
s=Path('tests/town-links.py').read_text()
s=s.replace("const saved=g.townWalk();","""const saved=g.townWalk();
           if(part==='street'&&end==='west'){
             const path=s.points.find(q=>q.id==='route');
             assure(path,'no waybill');
             const sample=fixture(stage,n,id,x,y,unlocked,{...saved,x:path.x,y:path.y});
             const z=sample.game;
             assure(z.state().near==='route','route unreachable');
             z.key('KeyE');
             assure(sample.api.flag('lanes_'+r.id+'_route'),'missing route');
             sample.api.mark('lanes_'+r.id+'_home');
             z.key('KeyE');z.tick(.4);z.draw(false);
             assure(sample.api.flag('lanes_'+r.id+'_fixed'),'no repairs');
             await capture('rebuilt-'+r.variant)
           }""")
exec(compile(s,'links','exec'))
