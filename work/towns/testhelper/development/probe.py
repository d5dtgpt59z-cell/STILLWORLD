import sys
sys.path.insert(0, 'tests')
from towns import *
opts=argparse.Namespace(html=Path('../../work/towns/previous/STILLWORLD-First-Light.html'),wild=False, paced=None, alternate=False,bypass=True)
out=Path('../../work/towns/testhelper')
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-audio-output'])
    page=browser.new_page(viewport={'width':960,'height':540},offline=True)
    page.add_init_script(CLOCK)
    page.goto(opts.html.resolve().as_uri())
    page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
    for name in ('harbor','streets','interiors','terraces'):
        page.add_script_tag(path='neighborhoods/'+name+'.js')
    print({v:Plan(page,v).check_connections() for v in VARIANTS})
    g=Towns(page, opts, None)
    g.plans={v:Plan(page,v,8) for v in ('square','shop','bay','stores')}
    for v in ('bay','stores'):
        plan=g.plans[v]
        for key,stop in plan.stops.items():
            for keyB,end in plan.stops.items():
                if key==keyB: continue
                path=plan.route(stop[:2], end[:2])
                print(v,key,keyB,path)
    g.wait(3)
    g.enter('title')
    g.start_story()
    g.film('ridge',[])
    for _ in range(75):
        if g.stage!='ridge' or g.s.get('transition'):
            break
        g.tap('e',3)
    g.road('coast')
    g.enter('bay')
    g.dialogue()
    for coords in [(1340,407),(165,396),(627,770),(1018,307),(165,396),(627,770)]:
        print('heading to',coords,'from',g.position(),g.plans['square'].route(g.position(), coords))
        g.move(coords,run=True)
        print('at',g.position(), 'near', g.d['near'])
    g.tap('e',15)
    print('in shop',g.mode,g.position())
    g.move((263,713))
    g.approach('desk')
    print('at',g.position(),g.room['near'])
    g.merchant()
    print('purchase',g.s['growth']['coins'])
    browser.close()
