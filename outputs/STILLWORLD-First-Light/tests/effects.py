"""Check the actual chapter's battle renderer with deterministic command inputs.

    python3 tests/effects.py --out ../check --shots --browsers chromium webkit firefox
    python3 tests/effects.py --out ../offline --html ../STILLWORLD-First-Light.html

Timings include canvas readback, clipping checks and HUD drawing on the same
960x540 canvas. They compare motion modes within one browser on this machine,
not display frame rates. For complete keyboard traversal use tests/run.py.
"""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import sys
import traceback
from playwright.sync_api import sync_playwright
sys.dont_write_bytecode=True
from record import serve

HERE=Path(__file__).resolve().parent


def trial(engine, url, shots):
    errors=[]
    browser=engine.launch()
    report=dict(browser=engine.name,version=browser.version,errors=errors,passed=False)
    try:
        pg=browser.new_page(viewport=dict(width=960,height=540))
        pg.on('pageerror',lambda err:errors.append(str(err)))
        pg.on('requestfailed',lambda req:errors.append('Loading failed '+req.url[:95]))
        pg.add_init_script('window.requestAnimationFrame=()=>0')
        pg.goto(url)
        pg.wait_for_function('!!window.sliceReady',polling=40,timeout=30000)
        result=pg.evaluate((HERE/'effects.js').read_text(),dict(shots=bool(shots)))
        examples=result.pop('examples')
        if shots:
            shots.mkdir(exist_ok=True,parents=True)
            for k,v in examples.items():
                (shots/(k+'.png')).write_bytes(base64.b64decode(v))
        report.update(**result,passed=not errors)
    except Exception:
        errors.append(traceback.format_exc())
    finally:
        browser.close()
    return report


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--html',type=Path,default=HERE.parent/'index.html')
    parser.add_argument('--browsers',nargs='+',choices=['chromium','webkit','firefox'],default=['chromium'])
    parser.add_argument('--shots',action='store_true',help='Write contact frames from first engine')
    opts=parser.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    files=[opts.html] if opts.html.name!='index.html' else [opts.html,*sorted((opts.html.parent/'combat').glob('*.js'))]
    summary=dict(sha256={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in files},tests=[])
    with serve(opts.html.resolve(),io.BytesIO()) as (url,_),sync_playwright() as pw:
        for i,name in enumerate(opts.browsers):
            result=trial(getattr(pw,name),url+'/'+opts.html.name,opts.out/'shots' if opts.shots and i==0 else None)
            summary['tests'].append(result)
            (opts.out/'report.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
            print(name,'PASS' if result['passed'] else 'FAIL',result.get('frames'),result.get('drawAndReadMs'),flush=True)
            for err in result['errors']:print(err,flush=True)
    if not all(r['passed'] for r in summary['tests']):raise SystemExit(1)
