from pathlib import Path
p=Path('neighborhoods/routes.js')
s=p.read_text().replace("const lock=d==='room'","const lock=!api.remote&&d==='room'").replace('return {item,local,view,both,lit,','return {item,local,view,both,lit,')
s=s.replace('id,x,y,reach,ax,ay,label:labels[id]','id,x,y,reach,ax,ay,label:api.remote&&(id===\'west\'||id===\'east\')?\'World map\':labels[id]')
p.write_text(s)
p=Path('journey.js')
s=p.read_text().replace("const passed=()=>api.flag(key);","""const passed=()=>api.flag(key);
  const stag=BriarStag(c,im);
  let mounted=false,encounterAt=1850+Math.random()*690;""")
s=s.replace('const d=(run?130:72)*dt','const d=(run?130:72)*(mounted?2.15:1)*dt')
s=s.replace('camera(dt);if(changed||lastTarget!==target())plan()',"""camera(dt);
    if(changed&&hero.distance>=encounterAt&&!near()&&!api.lineKey){
      encounterAt=hero.distance+960+Math.random()*930;
      api.roam(['parasol','coffin','ray'][floor(Math.random()*3)])
    }""")
s=s.replace("  function keypress(code){","""  function keypress(code){
    if(code==='KeyV'){mounted=!mounted;keys.clear();api.fx('brass');return}""")
s=s.replace('return {id,mode:', 'return {id,mounted,mode:').replace('camera(0);plan();','camera(0);').replace('api.mark(key);plan()','api.mark(key)')
s=s.replace("coast?'Walk west to the orchard wall.'","coast?'Was Dad on the ferry? The orchard overlooks the bay.'").replace("coast?'Continue west to Lantern Bay.'","coast?'Check the passenger list at Lantern Bay.'")
s=s[:s.index('  // Shortest marked trail')]+s[s.index('  function near()'):]
s=s[:s.index('  function route(t)')]+s[s.index('  let gate;'):]
s=s.replace('    if(!hideUI)route(t);','')
s=s.replace('    party.draw(ox,oy,z,arch);',"""    if(mounted){
      c.save();c.translate(round(hero.x*z)-ox,round(hero.y*z)-oy);
      c.scale(z,z);stag(0,0,t,hero.dir,hero.speed>0?(hero.run?1:.45):0,'venn');c.restore();arch(hero)
    }else party.draw(ox,oy,z,arch);""")
i=s.index('    const fade=c.createLinearGradient',s.index('  function cues('))
j=s.index('    const startAlpha=',i)
s=s[:i]+"""    if(hero.time<3.5){
      c.save();c.globalAlpha=clamp(3.5-hero.time);
      const fade=c.createLinearGradient(0,0,0,92);
      fade.addColorStop(0,'#070820df');fade.addColorStop(1,'#07081f00');
      box(c,0,0,960,92,fade);words(c,24,19,name.toUpperCase(),gold,3);c.restore()
    }
"""+s[j:]
s=s.replace("words(c,480,501,'WASD   Move      Shift   Run      E   Inspect      - / +   Zoom      H   Pause',cream,1,.5);","words(c,24,501,'WASD   Move     E   Inspect     V   Ride     Tab   World     Y   Map',cream,1);")
s=s.replace('if(on){\n        diamond','if(on){\n        diamond')
i=s.index('      }else{\n        const dx=u-hx')
j=s.index('      if(ahead&&hero.idle',i)
s=s[:i]+'      }\n'+s[j:]
p.write_text(s)
p=Path('towns.js');s=p.read_text()
i=s.index('    // Beyond the frame')
j=s.index('    for(const o of points)',i)
s=s[:i]+s[j:]
i=s.index('        const [ax,ay,outside]=pin(o,u,v);')
j=s.index('        for(let j=-8',i)
s=s[:i]+"""        const ax=u,ay=v;
        if(ax<16||ax>944||ay<14||ay>520||titleOpacity()>.4&&ax<220&&ay<115)continue;
        const cy=round(ay-3*k);
        c.save();c.translate(ax,cy);
"""+s[j:]
s=s.replace('api.target()||[],placed=[]','api.target()||[]')
p.write_text(s)
p=Path('grove/scene.js');s=p.read_text().replace("if(span<1){","if(span<1&&hero.idle>4){")
p.write_text(s)
p=Path('pause.js');s=p.read_text()
s=s.replace("['H / Esc','Pause   /   R for title']", "['H / Esc','Pause   /   R for title'],['Tab / G','World travel / small map'],['V B I','Ride / boat / airship']")
s=s.replace('Find your bearings. Press Tab for the world atlas.','Tab here for the atlas. Tab outdoors to travel.')
p.write_text(s)
