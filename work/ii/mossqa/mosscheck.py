"""Play to Moss via the keyboard and check all three views and his conversations."""
import argparse,json,sys,time,hashlib
from pathlib import Path
from types import SimpleNamespace
from concurrent.futures import ThreadPoolExecutor
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[2]/'outputs/STILLWORLD-First-Light/tests'))
sys.dont_write_bytecode=True
from lantern import Lantern, HTML,CLOCK,sync_playwright
class Inn(Lantern):
    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(4);self.tap('Digit2');self.enter('bough')
        self.wait(25)
        self.dialogue();self.wait(9)
        self.use('morrow',(747,664))
        self.check(self.s['book']['mode']=='lineup','Recruitment')
        self.tap()
        self.check(self.s['growth']['lineup']==[3,1,2],'Could not swap')
        self.press('Digit1','d','e','k')
        self.use('pantry',(929,505))
        self.go('moss')
        self.wait(11)
        self.check(self.s['zoom']==1 and self.d['room']=='inn' and self.d['near']=='moss','Moss near')
        shots={}
        for zoom,name,keys in [(1,'default',[]),(0,'wide',['Minus']),(2,'close',['Equal','Equal'])]:
            if keys:
                self.press(*keys)
                self.wait(30)
            self.check(self.s['zoom']==zoom and self.d['near']=='moss','Wrong zoom or location')
            self.shot(name)
            shots[name]=zoom
        self.tap('Minus',30)
        self.tap('e',38)
        self.check(self.mode=='dialogue' and self.s['speaker']=='Moss','Moss did not greet party')
        first=self.s['line']
        self.shot('talk')
        self.dialogue()
        self.wait(15)
        self.check(self.mode=='walk' and self.d['room']=='inn' and self.d['near']=='moss','Talk did not end')
        self.tap('e',36)
        self.check(self.mode=='dialogue' and self.s['speaker']=='Moss' and self.s['line']!=first,'Repeat talk')
        second=self.s['line']
        self.shot('second')
        self.dialogue()
        self.wait(10)
        self.check(self.mode=='walk' and self.d['near']=='moss','Repeat talk did not end')
        self.use('innOut')
        self.check(self.mode=='walk' and self.d['room']=='square','Exit')
        return dict(views=shots,greeting=first,repeat=second,exited=True)
def check(name):
    with sync_playwright() as pw:
        browser=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
        p=browser.new_page(viewport=dict(width=960,height=540))
        errs=[]
        p.on('pageerror',lambda e:errs.append(str(e)))
        p.on('request',lambda req:errs.append(req.url[:85]) if req.url.startswith('http') else None)
        p.add_init_script(CLOCK)
        shots=opts.out/name
        shots.mkdir(exist_ok=True,parents=True)
        w=Inn(p,opts,shots)
        try:
            result=w.play()
            assert not errs,errs
            print(name,'PASS',result,flush=True)
            return dict(browser=name,passed=True,errors=errs,**result)
        except Exception:
            p.screenshot(path=shots/'error.png')
            raise
        finally:browser.close()
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--html',type=Path,default=HTML)
    parser.add_argument('--out',type=Path,default=HERE)
    parser.add_argument('--browsers',nargs='+',default=['chromium','webkit','firefox'])
    parser.set_defaults(alternate=False,paced=0)
    opts=parser.parse_args()
    digest=lambda:hashlib.sha256(opts.html.read_bytes()).hexdigest()
    before=digest()
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows=list(pool.map(check,opts.browsers))
    assert before==digest(),'Updated during run'
    (opts.out/'report.json').write_text(json.dumps(dict(sha256=before,tests=rows),indent=2,ensure_ascii=False)+'\n')
