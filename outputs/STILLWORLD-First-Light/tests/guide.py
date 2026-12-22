"""Exercise Sable's guide with the desktop controls in both offline builds.

Run with --out ../review/guide --browsers chromium webkit firefox.
The chapter test starts with a pre-discovery checkpoint on the post road.
All subsequent save changes are made through the game itself.
"""
import argparse
import hashlib
import json
from pathlib import Path

from playwright.sync_api import sync_playwright
from departure import CLOCK as ROAD_CLOCK

MOVES = {
    'keeper': {'fist', 'crush', 'toll'},
    'whistle': {'shift', 'shriek'},
    'slag': {'coals'},
    'parasol': {'curtain'},
    'coffin': {'march'},
    'ray': {'refract', 'glare'},
}

PRACTICE_CLOCK = """(()=>{
    let next,stamp=0;
    window.requestAnimationFrame=f=>{next=f;return 1};
    window.stepGuide=n=>{
        while(n-->0)next(stamp+=50);
        return practiceState();
    }
})()"""


def practice(page, url, capture):
    page.add_init_script(PRACTICE_CLOCK)
    page.goto(url)
    page.wait_for_function('!!window.practiceState', polling=30, timeout=20000)
    press = page.keyboard.press

    def step(n=0):
        return page.evaluate('stepGuide', n)

    def preview(n=0):
        guide=step(n)['guide']
        assert guide and set(guide['known']) == set(MOVES), guide
        return guide

    def snapshot(s):
        return {k:s[k] for k in ('id','index','clock','enemyTimes','party','enemies','actor',
                                  'commands','action','actionTime','growth','mode','time')}

    # Start Active timing and let the first attack finish. The gauges must
    # genuinely be running before the guide can demonstrate that they pause.
    step(2)
    press('t')
    press('1')
    before=step(27)
    assert before['mode']=='active' and before['clock']>0 and before['guide'] is None
    press('b')
    assert step()['paused']
    first=preview()['id']
    assert first=='keeper'
    pages={}
    for _ in MOVES:
        guide=preview()
        who=guide['id']
        assert who not in pages, who
        start=guide['move']
        seen=[]
        for _ in MOVES[who]:
            move=preview(10)
            assert move['id']==who and move['age']>0
            seen.append(move['move'])
            if capture:
                page.screenshot(path=capture/(who+'-'+move['move']+'.png'))
            press('e')
            assert preview()['age']==0
            assert preview(2)['move']==move['move']
            press('s')
        assert set(seen)==MOVES[who] and preview()['move']==start, seen
        press('w')
        assert preview()['move']==seen[-1]
        pages[who]=seen
        press('d')
    assert preview()['id']==first
    press('a')
    assert preview()['id']==list(pages)[-1]
    paused=step(54)
    assert paused['paused'] and abs(paused['guide']['age']-2.4)<1e-5
    assert snapshot(paused)==snapshot(before)
    press('x')
    returned=step()
    assert returned['guide'] is None and not returned['paused']
    assert snapshot(returned)==snapshot(before)
    assert step(6)['clock']>before['clock']

    press('v')
    reduced=step()
    assert reduced['reduced']
    press('b')
    assert preview(15)['age']==0
    press('s')
    press('e')
    assert preview(6)['age']==0
    press('b')
    resumed=step()
    assert resumed['guide'] is None and not resumed['paused']
    assert snapshot(resumed)==snapshot(reduced)
    return dict(entries=pages,moves=sum(map(len,pages.values())),activePaused=True,
                resumed=True,replay=True,reduced=True)


def chapter(page, url):
    page.add_init_script('('+ROAD_CLOCK+')({"seed":2,"zoom":1})')
    page.goto(url)
    press=page.keyboard.press

    def step(n=0):
        return page.evaluate('stepTest',[n,50,[]])

    def resume():
        page.wait_for_function('!!window.sliceReady', polling=30, timeout=20000)
        press('e')
        s=step(19)
        assert s['stage']=='east' and s['mode']=='travel' and not s['wildNear']
        return s

    def inspect():
        ref=step()
        press('b')
        s=step(14)
        g=s['guide']
        assert g and g['known']==['coffin'] and g['id']=='coffin' and g['move']=='march',g
        assert s['mode']=='paused' and s['elapsed']==ref['elapsed']
        press('d')
        press('s')
        assert step()['guide']['id']=='coffin'
        press('b')
        back=step()
        assert back['guide'] is None and back['mode']=='travel'
        assert back['detail']==ref['detail'] and back['growth']==ref['growth']

    def walk(keys, n):
        for k in keys:page.keyboard.down(k)
        step(n)
        for k in keys:page.keyboard.up(k)

    start=resume()
    walk('s',30)
    assert step()['wildNear']=='coffin'
    inspect()
    # Pass the monster, then continue around the shore until its marker
    # goes away. Never press the fight key during this walk.
    for keys,n in [('as',40),('s',12),('sd',15),('d',38),('sd',13)]:
        walk(keys,n)
    passed=step()
    assert passed['wildNear'] is None and passed['encounter'] is None,passed
    assert passed['mode']=='travel' and passed['growth']==start['growth']
    assert passed['monsters']==start['monsters']
    inspect()
    page.reload()
    reloaded=resume()
    assert reloaded['monsters']==start['monsters'] and reloaded['growth']==start['growth']
    inspect()
    return dict(seen='coffin',walkedPast=True,reload=True,xp=reloaded['growth']['xp'])


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    game=Path(__file__).resolve().parents[1]
    cli.add_argument('--html',type=Path,default=game.with_suffix('.html'))
    cli.add_argument('--practice',type=Path,default=game.parent/'STILLWORLD-Battle-Practice.html')
    cli.add_argument('--out',type=Path,required=True)
    cli.add_argument('--browsers',nargs='+',choices=['chromium','webkit','firefox'],default=['chromium'])
    opts=cli.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    report=dict(htmlHash=digest(opts.html),practiceHash=digest(opts.practice),tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            row=dict(browser=name,passed=False,errors=[])
            report['tests'].append(row)
            browser=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
            try:
                for fn,path in ((practice,opts.practice),(chapter,opts.html)):
                    page=browser.new_page(viewport={'width':960,'height':540})
                    page.on('pageerror',lambda err:row['errors'].append(str(err)))
                    page.route('http*://**/*',lambda r:r.abort())
                    args=[page,path.resolve().as_uri()]
                    if fn is practice:args.append(opts.out if name=='chromium' else None)
                    row[fn.__name__]=fn(*args)
                    page.close()
                assert not row['errors'],row['errors']
                assert digest(opts.html)==report['htmlHash'] and digest(opts.practice)==report['practiceHash']
                row['passed']=True
                print(name,'PASS',row['practice']['moves'],'moves',row['chapter'],flush=True)
            finally:
                browser.close()
                (opts.out/'report.json').write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
