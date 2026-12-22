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
                elif mode=='cinema':key.press('KeyX')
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
        key.press('Digit2')
        page.wait_for_function("sliceState().stage==='bough'&&!sliceState().transition")
        dialogue()
        capture('arrived')
        result['initial']=stat()
        visit('morrow',(747,664),run=False)
        if s()['book']:key.press('KeyK')
        visit('ledger',(1020,472),(1174,461),(1301,503))
        visit('rue')
        visit('officeOut')
        visit('pantry',(1297,505),(1194,463),(1050,471),(929,505))
        visit('moss')
        visit('innOut')
        visit('picnic',(918,527),(993,628))
        visit('shop',(895,645),(657,561))
        visit('parcel')
        visit('tansy')
        if s()['book']:key.press('KeyX')
        visit('out')
        visit('olin')
        visit('west')
        assert d()['room']=='grove',d()
        capture('grove')
        result.update(ending=stat(),room=d()['room'])
        page.wait_for_timeout(350)
        save=d()
        page.reload()
        page.wait_for_function('!!window.sliceReady')
        key.press('KeyE')
        page.wait_for_function("sliceState().stage==='bough'&&!sliceState().transition")
        assert d()['room']=='grove' and all(abs(d()[k]-save[k])<1 for k in ('x','y')), d()
        capture('resumed')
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
