"""An unmodified, real-clock tour of every chapter start in a disposable context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, json, hashlib, traceback, time
parser=argparse.ArgumentParser()
parser.add_argument('--html',type=Path,required=True)
parser.add_argument('--out',type=Path,required=True)
parser.add_argument('--engine',default='chromium')
parser.add_argument('--shots', action='store_true')
opts=parser.parse_args()
opts.out.mkdir(exist_ok=True,parents=True)
with opts.html.open('rb') as f:
    result={'sha256':hashlib.file_digest(f,'sha256').hexdigest(), 'browser':opts.engine, 'chapters':[], 'errors':[]}
with sync_playwright() as pw:
    b=getattr(pw,opts.engine).launch()
    try:
        result['version']=b.version
        page=b.new_page(viewport={'width':960,'height':540}, offline=True)
        page.on('pageerror',lambda e:result['errors'].append(str(e)[:300]))
        page.on('console',lambda m:result['errors'].append(m.text[:300]) if m.type=='error' or m.type=='warning' and 'unavailable' in m.text.lower() else None)
        page.on('request',lambda r:result['errors'].append('External '+r.url[:100]) if r.url.startswith(('http:','https:')) else None)
        started=time.perf_counter()
        page.goto(opts.html.resolve().as_uri(),timeout=120000)
        page.wait_for_function('!!window.sliceReady',timeout=90000)
        result['readyMs']=round(1000*(time.perf_counter()-started))
        print("Ready",result['readyMs'],flush=True)
        press=page.keyboard.press
        assert page.evaluate("sliceState().titleMenu.selected==='Start'")
        for n in range(1,17):
            if n>1:
                press('KeyC')
                if n>8: press('KeyD')
                for _ in range((n-1)%8): press('KeyS')
                assert page.evaluate('sliceState().chapterSelect')==n
            t=time.perf_counter()
            press('KeyE')
            page.wait_for_function('n=>{ const q=sliceState();return !q.transition && q.stage===StillCampaign.chapters[n-1].stage && q.slot===n }',arg=n,timeout=8000)
            elapsed=round(1000*(time.perf_counter()-t))
            q=page.evaluate('sliceState()')
            if n==1:
                page.wait_for_function('sliceState().film?.voiced',timeout=6000)
                page.wait_for_timeout(550)
            else:
                for _ in range(100):
                    mode=page.evaluate('sliceState().mode')
                    if mode=='dialogue': press('KeyE')
                    elif mode=='cinema': press('KeyX')
                    else: break
                assert mode=='walk', (n,mode)
                page.wait_for_timeout(200)
                q=page.evaluate('sliceState()')
            if opts.shots: page.screenshot(path=opts.out/f'{n:02}.jpg',type='jpeg',quality=77)
            row=dict(n=n, stage=q['stage'], room=q['detail'].get('room'), mode=q['mode'], entryMs=elapsed)
            if n>1:
                # Verify the whole main canvas currently contains scenery, not only top/bottom HUD strips.
                m=page.evaluate("""() => {
                 const c=document.getElementById('view').getContext('2d');
                 const d=c.getImageData(140,140,680,260).data;
                 let sum=0,sq=0,count=0;
                 for(let i=0;i<d.length;i+=52){const v=d[i]*.299+d[i+1]*.587+d[i+2]*.114;sum+=v;sq+=v*v;count++}
                 return {brightness:Math.round(sum/count),spread:Math.round(Math.sqrt(sq/count-(sum/count)**2))}
                }""")
                assert m['spread']>7 and m['brightness']>5, (n,m)
                row.update(m)
            result['chapters'].append(row)
            print(row,flush=True)
            press('KeyH')
            press('KeyR')
            page.wait_for_function('sliceState().mode==="title"&&!sliceState().transition',timeout=7000)
            assert page.evaluate('sliceState().titleMenu.lastJourney')==n
        press('KeyE')
        page.wait_for_function('sliceState().slot===16&&sliceState().stage==="morning"&&!sliceState().transition',timeout=7000)
        result['resumed16']=True
    except Exception:
        e=traceback.format_exc()
        print(e,flush=True)
        result['errors'].append(e)
    finally:
        b.close()
        result['passed']=not result['errors']
        (opts.out/'report.json').write_text(json.dumps(result,indent=2)+'\n')
if result['errors']:raise SystemExit(1)
