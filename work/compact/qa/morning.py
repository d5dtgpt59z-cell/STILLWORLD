"""Walk and run through Underbough using the normal clock and real keyboard events."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, json, hashlib, traceback, time, re
parser=argparse.ArgumentParser()
parser.add_argument('--html',type=Path,required=True)
parser.add_argument('--out',type=Path,required=True)
parser.add_argument('--engine',default='chromium')
parser.add_argument('--webkit-bin',type=Path)
opts=parser.parse_args()
opts.out.mkdir(exist_ok=True,parents=True)
with opts.html.open('rb') as f:
    result={'sha256':hashlib.file_digest(f,'sha256').hexdigest(), 'browser':opts.engine, 'stops':[], 'errors':[]}
with sync_playwright() as pw:
    b=getattr(pw,opts.engine).launch(**({'executable_path':str(opts.webkit_bin)} if opts.webkit_bin else {}))
    try:
        result['version']=b.version
        page=b.new_page(viewport={'width':960,'height':540},offline=opts.engine!='webkit')
        if opts.engine=='webkit':page.route(re.compile('^https?://'),lambda r:r.abort())
        page.on('pageerror',lambda e:result['errors'].append(str(e)[:300]))
        page.on('console',lambda m:result['errors'].append(m.text[:300]) if m.type=='error' or m.type=='warning' and 'unavailable' in m.text.lower() else None)
        page.on('request',lambda r:result['errors'].append('External '+r.url[:100]) if r.url.startswith(('http:','https:')) else None)
        started=time.perf_counter()
        page.goto(opts.html.resolve().as_uri(),timeout=120000)
        page.wait_for_function('!!window.sliceReady',timeout=90000)
        result['readyMs']=round(1000*(time.perf_counter()-started))
        key=page.keyboard
        def s():return page.evaluate('sliceState()')
        def d():return s()['detail']
        def stat():return page.evaluate('StillTiles.stats()')
        def capture(name):
            page.screenshot(path=opts.out/(name+'.jpg'),type='jpeg',quality=82)
            m=page.evaluate("""() => {
              const d=document.getElementById('view').getContext('2d').getImageData(0,88,960,360).data;
              let max=0, run=0;
              for(let i=0;i<d.length;i+=4){
                if(i%(960*4)===0)run=0;
                if(d[i]+d[i+1]+d[i+2]===0)run++;else run=0;
                max=Math.max(max,run);
              }
              return max;
            }""")
            assert m<70, ('Long black band', name,m)
        def dialogue():
            for _ in range(100):
                mode=s()['mode']
                if mode in ('dialogue','choice'):key.press('KeyE')
                elif mode=='cinema':return
                else:return
            raise AssertionError('Dialogue')
        def go(x,y,run=True):
            active=set()
            deadline=time.perf_counter()+6
            try:
                while True:
                    q=d()
                    dx,dy=x-q['x'],y-q['y']
                    if max(abs(dx),abs(dy))<11:break
                    assert time.perf_counter()<deadline, (x,y,q['x'],q['y'])
                    needed=set()
                    if abs(dx)>10:needed.add('KeyD' if dx>0 else 'KeyA')
                    if abs(dy)>10:needed.add('KeyS' if dy>0 else 'KeyW')
                    if run and max(abs(dx),abs(dy))>45:needed.add('ShiftLeft')
                    for k in active-needed:key.up(k)
                    for k in needed-active:key.down(k)
                    active=needed
                    page.wait_for_timeout(24)
            finally:
                for k in active:key.up(k)
        def visit(name,*via,run=True):
            for x,y in via: go(x,y,run)
            x,y=next(row[1:] for row in d()['targets'] if row[0]==name)
            go(x,y,run)
            assert d()['near']==name,(name,d())
            page.wait_for_timeout(250)
            capture(name)
            q=d()
            row={'id':name,'room':q['room'],'xy':[round(q['x']),round(q['y'])],'clock':round(time.perf_counter()-started,2),'stats':stat()}
            result['stops'].append(row)
            print(row,flush=True)
            key.press('KeyE')
            dialogue()
        from sys import path
        path.insert(0,str(Path('tests').resolve()))
        from fields import trail
        key.press('KeyC')
        key.press('KeyW')
        key.press('KeyE')
        page.wait_for_function("sliceState().stage==='morning'&&!sliceState().transition")
        dialogue()
        capture('arrived')
        result['initial']=stat()
        visit('garden',run=False)
        visit('baker')
        visit('survey')
        visit('arch')
        assert d()['field']==16,d()
        field=page.evaluate('FieldAtlas[16]')
        def cross(a,b):
            route=trail(field,a,b)
            capture('from-'+a)
            for i,(x,y) in enumerate(route[:-1]):
                go(x,y)
                if i==len(route)//2:capture('halfway-'+a)
            visit(b)
        cross('start','exit')
        visit('stone')
        visit('call')
        visit('back',(834,623))
        cross('exit','start')
        visit('reed')
        visit('clerk')
        visit('bill')
        visit('tea')
        visit('billfold')
        visit('boots')
        visit('meal')
        visit('window')
        page.wait_for_function("sliceState().film?.id==='morning'")
        page.wait_for_timeout(5000)
        page.screenshot(path=opts.out/'morning.jpg',type='jpeg',quality=82)
        page.wait_for_function("sliceState().mode==='complete'",timeout=90000)
        page.wait_for_timeout(900)
        capture('credits')
        result.update(ending=stat(),completed=d()['progress']['completed'])
        page.reload()
        page.wait_for_function('!!window.sliceReady')
        key.press('KeyE')
        page.wait_for_function("sliceState().stage==='morning'&&!sliceState().transition")
        assert s()['mode']=='complete'
        result['resumed']=True
    except Exception:
        e=traceback.format_exc()
        print(e[:800],flush=True)
        result['errors'].append(e[:1200])
        page.screenshot(path=opts.out/'issue.jpg',type='jpeg',quality=82)
    finally:
        b.close()
        result['passed']=not result['errors']
        (opts.out/'report.json').write_text(json.dumps(result,indent=2)+'\n')
if result['errors']:raise SystemExit(1)
