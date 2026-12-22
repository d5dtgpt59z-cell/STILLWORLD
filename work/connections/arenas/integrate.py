from pathlib import Path
w=Path.cwd()
src=w.parent/'backup/source'
g=w.parents[2]/'outputs/STILLWORLD-First-Light'
f='combat/scene.js'
s=(src/f).read_text()
s=s.replace('room,chamber,voyage,fieldSize){','room,chamber,voyage,fieldSize,locality){')
s=s[:s.index(' // The firebox sits')] + (w/'battlefloor.js').read_text()+s[s.index(' function foundry(t)'):]
for theme in ['foundry','bridge','mine']:
 s=s.replace("stageFloor('"+theme+"');","stageFloor('"+theme+"',t);")
s=s.replace("||chamber||'field'));","||chamber||'field'),t);")
s=s.replace("})[s.arena]||'pit');","})[s.arena]||'pit',t);")
s=s.replace("if(late){\n       if(s.id==='archive')","if(place==='sea'){\n       // Wind and glare on the deck follow the packet rather than the inland chapter.\n     }else if(late){\n       if(s.id==='archive')")
s=s[:s.index('   for(let k=1;k<(mine?38:55);k++){')]+s[s.index("   c.globalAlpha=1;\n   box(0,305,960,96"):]
s+='\n'+(w/'profiles.js').read_text()
(g/f).write_text(s)
f='encounter.js'
s=(src/f).read_text().replace(' const paint=BellPaint(c)', ' const site=BellScene.location?.(id,api.chamber,api.voyage,api.battleTravel,api.copper);\n const paint=BellPaint(c)').replace('api.voyage,bonuses?.fieldSize);','api.voyage,bonuses?.fieldSize,site);').replace('BrokenBell.create(api);','BrokenBell.create(api,site?.accent);').replace('return {id,state,mode:api.mode','return {id,state,terrain:site?.place,mode:api.mode')
(g/f).write_text(s)
f='combat/bell-entry.js'
s=(src/f).read_text().replace('function create(api){',"function create(api,accent='#f79e35'){").replace("c.fillStyle='#f79e35';","c.fillStyle=accent;").replace("c.fillStyle='#ffb348';","c.fillStyle=accent;")
(g/f).write_text(s)
