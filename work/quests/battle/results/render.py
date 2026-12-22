from pathlib import Path
d=Path(__file__).parent
p=Path('combat/hud.js')
s=p.read_text()
p.write_text(s[:s.index(' function results(f)')]+(d/'results.js').read_text()+s[s.index(' function draw(f)'):])
p=Path('combat/practice.js');s=p.read_text().replace('c,keys,sound,im,mode:', 'c,keys,sound,im,practice:true,mode:');p.write_text(s)
p=Path('encounter.js');s=p.read_text().replace('grove:api.grove,','grove:api.grove,practice:!!api.practice,').replace('else{world.scene(f);hud.draw(f)}',"""else{
       if(s.result!=='win'||motion&&s.ending<.63)world.scene(f);
       hud.draw(f)
     }""")
p.write_text(s)
(d/'ready').touch()
