from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=getattr(pw,sys.argv[1] if len(sys.argv)>1 else 'chromium').launch()
 p=b.new_page(viewport=dict(width=960,height=540))
 p.on("pageerror",lambda e: print(e))
 p.goto((root/"sim.html").as_uri())
 p.wait_for_function("window.ready",timeout=3000)
 for loc in ['bay','works']:
    p.evaluate("id=>{api.zoom=2;reset(id)}",loc)
    locs=p.evaluate("town.state().points")
    for pt in [None]+locs:
        target=pt['id'] if pt else 'spawn'
        p.evaluate("""a=>{let [id,p]=a;reset(id,p);animate(4,false)}""",[loc,pt])
        s=p.evaluate('town.state()')
        p.screenshot(path=root/(f"{loc}-far-{target}.png"))
        print(loc,target,'near',s['near'],'at',s['x'],s['y'])
        if pt: assert target==s['near']
        for z in [0,1,2]:
           snap=p.evaluate("""z=>{api.zoom=z; return animate(32,false)}""",z)
           assert snap['x']==s['x'] and snap['y']==s['y'] and abs(snap['cam']['z']-[.756 if loc=='bay' else .774,1.4,1.725][z])<.0001
    p.evaluate("a=>{api.reduced=true;api.zoom=0;reset(a)}",loc)
    s=p.evaluate("()=>{api.zoom=2;return animate(1,false)}")
    assert abs(s['cam']['z']-1.725)<.0001
    p.evaluate("api.reduced=false")
 print("Zoom levels verified.")
