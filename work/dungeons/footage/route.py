"""Record only a continuous stretch of actual keyboard play. No state edits."""
import json, sys, re, pathlib
from pathlib import Path
root=Path(__file__).resolve().parent
game=(root/'../../../outputs/STILLWORLD-First-Light').resolve()
sys.path.insert(0,str(game/'tests'))
import record
from playwright.sync_api import sync_playwright
html=game/'FieldPreview.html'
route=[]
markers={}
held=set()

def step(cmd):
    global held
    for pulse in (cmd+' .0').split():
        m=re.fullmatch(r'([wasd.]+)(\d+)', pulse)
        if not m:
            if pulse=='E': route.append(['tap','KeyE'])
            else: markers[len(route)-1]=pulse
            continue
        active=set('Key'+k.upper() for k in m[1] if k!='.')
        for key in sorted(held-active):route.append(['up',key])
        for key in sorted(active-held):route.append(['down',key])
        if int(m[2]): route.append(['wait',int(m[2])])
        held=active

step('.8 E .64 E .48 E .48 E .48 E .110 w10 .5 start')
route.append(['start','High Crossing'])
step('.4 w17 aw4 w14 lower wd8 w5 wa8 a5 wa9 inspect .15 sd9 d5 sd8 s5 as8 back')
step('a57 foot aw5 a5 aw4 a4 turn aw11 w7 aw3 w6 top')
step('d5 sd3 d12 sd4 d13 west d46 bridge d32 patrol d46 east')
step('sd12 s3 sd3 s2 sa7 s3 sd9 s3 sd2 sa6 a1 lever')
step('.8 E .23 ready E .20 ferry .22 moored a32 fork .15')
route.append(['end'])
print(record.plan(route,60))
(root/'route.json').write_text(json.dumps(route))
if '--record' in sys.argv:
    out=root/'Grove-walk.mp4'
    
    sys.argv=['record.py','--fps','60','--route',str(root/'route.json'),'--html',str(html),'--out',str(out),'--report',str(root/'report.json')]
    record.main()
else:
    elapsed=0;on=False
    with record.serve(html,None) as (origin,endpoint),sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=['--mute-audio'])
        page=browser.new_page(viewport={'width':960,'height':540})
        page.on('pageerror',lambda e:print('Error',e))
        cfg=json.dumps(dict(fps=60,endpoint=endpoint,batch=6))
        page.add_init_script(f'({record.CLOCK})({cfg})')
        page.goto(origin+'/'+html.name)
        page.wait_for_function('window.sliceReady===true', polling=50)
        for i,(op,*args) in enumerate(route):
            if op=='start':on=True
            elif op=='end':on=False
            elif op=='wait':
                page.evaluate('n=>__recordSlice(n,false)',3*args[0])
                if on:elapsed+=args[0]/20
            else:
                getattr(page.keyboard,'press' if op=='tap' else op)(args[0])
            if i in markers or op=='wait' and on:
                s=page.evaluate('sliceState()'); d=s['detail'];name=markers.get(i,'')
                print('%5.2f  %s (%4d,%4d) %s  %s  %s'%(elapsed,s['mode'],d.get('x',0),d.get('y',0),'under' if d.get('under') else '',d.get('near'),name),flush=True)
                if name and '--frames' in sys.argv:page.screenshot(path=root/(name+'.png'))
        browser.close()

