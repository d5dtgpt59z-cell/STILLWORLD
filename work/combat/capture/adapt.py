from pathlib import Path
src = Path('outputs/STILLWORLD-The-Tide-Room/production')
out = Path('outputs/STILLWORLD-Battle-System/tests')
s=(src/'capture.js').read_text().replace('capture.py','record.py').replace('captureTide','captureBattle').replace('tideState','combatState')
s=s.replace("renderMs: [], bounds: 'world'","renderMs: [], encounters: []")
s=s[:s.index("    if (name === 'movement'")] + """    dst.drawImage(canvas, left, top, w, h);
""" + s[s.index('    dst.fillStyle = '):]
s=s[:s.index('    const {x,y,actorRect,mode}')] + """    const moving = state.state === 'field' && state.field?.speed > 0;
    if (state.state === 'field') {
      const {x,y} = state.field;
      if (![x,y].every(Number.isFinite) || x<0 || x>960 || y<0 || y>540) issue('outsideField');
    }
    if (state.state === 'action') collect(state.id,state,3,4,320,180,17);
    if (state.state === 'command' && !report.encounters.includes(state.id)) report.encounters.push(state.id);
""" +s[s.index('    if (sample)'):]
s=s.replace("previousState?.mode !== mode","previousState?.state !== state.state || previousState?.id !== state.id || previousState?.action !== state.action || previousState?.foe !== state.foe || previousState?.relays !== state.relays")
(out/'record.js').write_text(s)
s=(src/'capture.py').read_text().replace('Capture the Tide Room','Record the two battle encounters').replace('production/capture.py --route production/route.json','tests/record.py').replace('KeyA','KeyW').replace('conversation','approach').replace('holding D','holding W').replace('World and sprite bounds checks cannot identify clipping behind scenery.','Use --route FILE to override the built-in showcase.').replace('02-tide','02-bridge').replace('"movement","dialogue"','"bridge","mine"').replace('tideReady','combatReady').replace('captureTide','captureBattle').replace('capture.js','record.js').replace('KeyD','KeyW').replace('STILLWORLD · The Tide Room','STILLWORLD · Bell Bridge and the Copper Lift')
s=s.replace("default=HERE/'route.json'","default=None").replace("score = json.loads(opts.route.read_text())","score = json.loads(opts.route.read_text()) if opts.route else SHOWCASE")
s=s.replace('    if report["errors"] or report["brokenImages"]:', '''    if not opts.route and report["encounters"] != ["bridge","mine"]:
            raise SystemExit("The default score missed an encounter. Review report.json.")
        if report["errors"] or report["brokenImages"] or any(i["code"] in ("silentChannel","audioOverload","missingRAF") for i in report["issues"]):''')
s=s.replace("{state['x']:.1f}, {state['y']:.1f} {state.get('mode')} {state.get('near')}","{state['id']} {state['state']} actor {state.get('actor')} {state.get('action') or state.get('command') or ''} foe {state.get('foe')} HP {state.get('enemies')}")
s=s.replace('FPS = 60','''FPS = 60

# Real, timed keyboard input. Wait mode keeps ATB still while choosing.
SHOWCASE = {"duration": 33.9, "track": [
    [0, "down", "KeyW"], [.48,"shot","01-bell-bridge"], [1.21,"shot","02-keeper-alert"],
    [2.1,"up","KeyW"], [2.88,"shot","03-the-bell-keeper"],
    [3.10,"tap","Digit2"], [3.62,"shot","04-counter"],
    [5.55,"tap","Digit2"], [6.24,"shot","05-survey"],
    [8.75,"tap","Digit2"], [9.34,"shot","06-redirect"],
    [11.30,"shot","07-stone-fist"], [12.11,"shot","08-relay-counter"],
    [15.20,"tap","Digit1"], [15.79,"shot","09-rush"],
    [16.40,"tap","KeyH"], [16.40,"tap","KeyQ"], [16.94,"tap","KeyQ"],
    [17.42,"down","KeyD"], [18.10,"shot","10-copper-lift"],
    [18.77,"up","KeyD"], [18.77,"down","KeyW"], [19.77,"up","KeyW"],
    [20.56,"shot","11-slagback-and-tinwhistle"],
    [20.86,"tap","Digit1"], [21.22,"tap","KeyD"], [21.72,"shot","12-tinwhistle"],
    [21.92,"tap","KeyE"],
    [24.40,"tap","Digit2"], [24.94,"tap","KeyE"], [25.61,"shot","13-exposed"],
    [27.95,"tap","Digit1"], [28.60,"tap","KeyE"], [29.17,"shot","14-express"],
    [32.75,"shot","15-hot-coals"]
]}''')
(out/'record.py').write_text(s)
