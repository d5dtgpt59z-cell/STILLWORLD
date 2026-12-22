"""Check interactive road encounters and rewards from an old chapter checkpoint.

Run with --out ../review/departure --browsers chromium webkit firefox.
Every scenario gets a disposable context. Only the first load seeds storage.
"""
import argparse
import hashlib
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


CLOCK = """({seed,zoom})=>{
  const k='magnusoft.stillworld.minute.1';
  if(localStorage.getItem(k)===null){
    localStorage.setItem(k,JSON.stringify({version:1,stage:'east',flags:{joined:true},
      seed,tide:{},elapsed:50,pos:null}));
    localStorage.setItem(k+'.settings',JSON.stringify({timing:'active',zoom,mute:true}));
  }
  let frame,t=0;
  window.requestAnimationFrame=f=>{frame=f;return 1};
  window.stepTest=([n,ms,stop])=>{
    while(n-->0){
      frame(t+=ms);
      if(stop.length){
        const s=sliceState();
        if(stop.includes(s.mode)||(stop.includes('wild')&&s.wildNear))break
      }
    }
    return sliceState()
  }
}"""
CASES = [
    (2,'coffin',1,'normal'),(5,'ray',2,'normal'),(259,'parasol',0,'normal'),
    (5,'ray',1,'skip'),(259,'parasol',2,'reduced'),(2,'coffin',1,'walk'),
    (2,'coffin',1,'growth')
]
LINKS = ['Northbound','Star Mail','Round Trip']


def play(page, url, seed, kind, zoom, case):
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.add_init_script('('+CLOCK+')('+json.dumps(dict(seed=seed,zoom=zoom))+')')
    page.goto(url)
    press=page.keyboard.press

    def run(n=0,ms=50,stop=()):
        return page.evaluate('stepTest',[n,ms,stop])

    def resume():
        page.wait_for_function('!!window.sliceReady',polling=20,timeout=15000)
        press('e')
        s=run(19)
        if s.get('travel'):
            press('Tab');s=run(1)
        assert s['stage']=='east' and s['mode']=='travel'
        return s

    def train():
        press('k')
        assert run()['book']['readOnly'] is False
        # Choose the first skill in the partner branch on each hero.
        for key in ['d','e','Tab','e','Tab','e','Tab','w','e','s','e','k']:
            press(key)
        p=run()['growth']
        assert p['gear']==[0,-1,-1] and p['skills']==[2,2,2]
        assert p['xp']==30 and p['bag']==[0,1,2]

    def win():
        seen=[]
        for _ in range(15):
            s=run(280,50,['command','win','loss'])
            if s['mode']=='win':break
            assert s['mode']=='command'
            d=s['detail']
            if not d['commands']:assert d['links']==[1,1,1]
            i=d['actor']
            if d['links'][i]:
                press('5')
                a=run()['detail']
                assert a['link']==LINKS[i] and not a['links'][i]
                seen.append(a['link'])
                if len(seen)==1:
                    press('k')
                    assert run()['book']['readOnly']
                    press('e');press('k')
                    assert run()['growth']['skills']==[2,2,2]
            else:
                press('1')
        assert sorted(seen)==sorted(LINKS) and s['mode']=='win'
        r=s['detail']['reward']
        assert r['xp']==30 and r['level']==2 and not r['up'] and r['name']=='Shrine bell'
        # Let the result play, then equip the actual drop before reloading.
        run(38);press('e')
        assert run()['mode']=='travel'
        for key in ['k','w','e','s','s','s','e','k']:
            press(key)
        saved=run()['growth']
        assert saved['gear']==[3,-1,-1] and saved['bag']==[0,1,2,4]
        assert saved['xp']==60 and saved['clears']=={'eastWild0':'coffin'}
        assert saved['skills']==[2,2,2]
        page.reload()
        loaded=resume()
        assert loaded['growth']==saved and loaded['flags']['fights']==1
        assert len(loaded['monsters'])==2
        assert all(q['slot']!='eastWild0' for q in loaded['monsters'])
        page.keyboard.down('s');run(24);page.keyboard.up('s')
        assert not run()['wildNear']
        press('e')
        assert run()['growth']==saved and run()['encounter'] is None
        return dict(links=seen,xp=saved['xp'],loot=r['name'],level=r['level'],reload=True)

    resume()
    if case=='growth':train()
    page.keyboard.down('s')
    assert run(60,50,['wild'])['wildNear']==kind
    page.keyboard.up('s');run(4)
    result=dict(case=case,kind=kind,zoom=zoom)
    if case=='walk':
        page.keyboard.down('w');s=run(24);page.keyboard.up('w')
        assert s['mode']=='travel' and s['encounter'] is None and s['growth']['xp']==30
    else:
        press('e')
        assert run()['mode']==('command' if case=='reduced' else 'transition')
        if case=='normal':
            for i,n in enumerate([4,5,6,5,4,3,1]):
                s=run(n,20)
                assert s['mode']=='transition' and s['detail']['clock']==0
                if i==1:
                    press('h');st=run(10)
                    assert st['mode']=='paused' and st['detail']['entry']==s['detail']['entry']
                    press('h')
            s=run(2,20)
            assert s['mode']=='command' and s['detail']['clock']==0
        elif case=='skip':
            run(2)
        if case=='growth':
            result.update(win())
        else:
            press('1');s=run(1,20)
            assert s['detail']['commands']==1 and s['detail']['action']=='attack'
    assert not errors,errors
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html',type=Path,default=Path(__file__).resolve().parents[1].with_suffix('.html'))
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--browsers',nargs='+',choices=['chromium','webkit','firefox'],default=['chromium'])
    opts=parser.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    digest=lambda:hashlib.sha256(opts.html.read_bytes()).hexdigest()
    report=dict(htmlHash=digest(),tests=[])
    path=opts.out/'report.json'
    with sync_playwright() as pw:
        for name in opts.browsers:
            result=dict(browser=name,passed=False,cases=[])
            report['tests'].append(result)
            b=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
            try:
                for case in CASES:
                    page=b.new_page(viewport={'width':960,'height':540},
                                    reduced_motion='reduce' if case[-1]=='reduced' else 'no-preference')
                    result['cases'].append(play(page,opts.html.resolve().as_uri(),*case))
                    page.close()
                assert digest()==report['htmlHash']
                result['passed']=True
                print(name,'PASS',result['cases'][-1],flush=True)
            finally:
                b.close()
                path.write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
