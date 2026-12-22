import sys
sys.path.insert(0,'tests')
from towns import *
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-audio-output'])
    page=browser.new_page(viewport={'width':960,'height':540},offline=True)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
    if '--probe' in sys.argv:
        for name in ('grove/walk','neighborhoods/harbor','neighborhoods/streets','neighborhoods/interiors','neighborhoods/terraces'):
            page.add_script_tag(path=name+'.js')
    seen={}
    for v in VARIANTS:
        try:
            seen[v]=Plan(page,v,5).check_connections(page)['traversals']
            print(v,seen[v],flush=True)
        except Exception as e:
            print(v,'failed',str(e)[:280],flush=True)
    browser.close()
print('verified',sum(seen.values()),'traversals',len(seen),'plans')
assert len(seen)==len(VARIANTS)
if not '--probe' in sys.argv:
    report=dict(sha256=sha256(Path(sys.argv[1]).read_bytes()).hexdigest(),fps=60,speeds=['walk','run'],directions=['forward','reverse'],circuit='west local look east door find west',traversals=seen,total=sum(seen.values()))
    Path('../../work/towns/testhelper/paths.json').write_text(json.dumps(report,indent=2)+'\n')
