from pause import PauseWalk,CLOCK,sync_playwright, Path
from types import SimpleNamespace
import sys,json
out=Path('../../work/pause/checks/reduced')
out.mkdir(exist_ok=True)
opts=SimpleNamespace(html=Path(sys.argv[1]),paced=False,alternate=False)
with sync_playwright() as pw:
    for name in ['chromium','firefox','webkit']:
        b=getattr(pw,name).launch()
        p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script(CLOCK)
        p.goto(opts.html.resolve().as_uri(),timeout=90000)
        p.wait_for_function('window.sliceReady',polling=100,timeout=90000)
        t=PauseWalk(p,opts,None)
        t.wait(2)
        t.tap('h')
        t.open_item('settings')
        t.press('e','s','d','s','a')
        assert t.s['mute'] and t.s['timing']=='active' and t.s['zoom']==0
        p.reload(timeout=90000)
        p.wait_for_function('window.sliceReady',polling=100,timeout=90000)
        t.wait(3)
        assert t.s['mute'] and t.s['timing']=='active' and t.s['zoom']==0
        t.tap('Digit7',18)
        t.dialogue()
        t.tap('Escape',12)
        t.menu()
        frame=p.screenshot(path=out/(name+'.png'))
        t.wait(60)
        assert frame==p.screenshot(path=out/(name+'2.png')),'Motion with reduce'
        t.resume('x','walk')
        t.tap('h')
        t.open_item('settings')
        t.press('w')
        t.menu('settings')
        assert t.s['pause']['option']==3
        t.tap('e')
        p.wait_for_timeout(250)
        full=p.evaluate('!!document.fullscreenElement')
        print(name,'PASS reduced motion still, preferences persisted. Fullscreen headless',full)
        assert not errors,errors
        b.close()
