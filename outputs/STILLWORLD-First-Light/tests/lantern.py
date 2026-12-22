"""Play The Lantern Grove from the title with keyboard controls only.
python3 tests/lantern.py --out ../../lantern-check --browsers chromium webkit firefox
"""
import sys, json, argparse, hashlib, traceback, math
from pathlib import Path
sys.dont_write_bytecode=True
from run import Walk, HTML, CLOCK, sync_playwright

class Lantern(Walk):
    def walkto(self,x,y):
        self.check(self.mode=='walk','Lost field controls')
        for _ in range(11):
            a,b=self.d['x'],self.d['y']
            dx,dy=x-a,y-b
            if max(abs(dx),abs(dy))<12: return
            dirs=[]
            if abs(dx)>=12:dirs.append('d' if dx>0 else 'a')
            if abs(dy)>=12:dirs.append('s' if dy>0 else 'w')
            step=min([abs(z) for z in (dx,dy) if abs(z)>=12])
            speed=(7.55 if self.opts.paced else 12.5)*(1.23 if self.d['room'] in ['office','inn','counter'] else 1)
            n=max(1,round(step*math.sqrt(len(dirs))/speed))
            if not self.opts.paced:dirs.append('ShiftLeft')
            for k in dirs:self.input('down',k)
            self.wait(n)
            for k in reversed(dirs):self.input('up',k)
            self.wait()
            if math.hypot(a-self.d['x'],b-self.d['y'])<0.1:break
        self.check(False,f'Blocked toward {x},{y}')
    def go(self,*stops):
        for pt in stops:
            if isinstance(pt,str):
                if pt in self.s['growth']['clears'] and all(t[0]!=pt for t in self.d['targets']):continue
                rows=self.d['targets']+[[m['slot'],m['x'],m['y']] for m in self.d['monsters']]
                xy=next(x[1:] for x in rows if x[0]==pt)
                self.walkto(*xy)
                if pt in self.s['growth']['clears'] and all(t[0]!=pt for t in self.d['targets']):continue
                self.check(self.d['near']==pt,'Could not approach '+pt)
            else:self.walkto(*pt)
    def use(self,q,*via):
        self.go(*via,q)
        print(self.d['room'],q,round(self.time/20,1),flush=True)
        if self.opts.paced:self.wait(25)
        self.tap()
        if self.mode=='dialogue' and q=='treeDoor':
            self.reload_grove()
            self.check(self.mode=='dialogue','Hall introduction lost after reload')
        if self.mode=='dialogue' and q in ['morrow','tansy','west','lower','pier','treeDoor']:
            self.wait(35)
            self.shot(q+'-line')
        self.dialogue()
        if self.mode=='walk':self.wait(12)
    def press(self,*ks):
        for k in ks:self.tap(k)
    def reload_grove(self):
        prev=self.s['growth'];room=self.d['room']
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(2)
        self.tap('Digit2')
        self.enter('bough')
        self.check(self.s['growth']==prev and self.d['room']==room,'Restore mismatch')
    def fight(self,name):
        if name=='warden':self.go((831,675))
        elif name=='grove':self.go((864,590))
        else:self.go(name)
        self.check(self.d['near']==name,'Expected '+name)
        self.shot(name+'-field')
        self.press('b')
        self.check(self.s['tab']==4,'Study')
        self.wait(8);self.shot(name+'-guide')
        self.press('b','e')
        self.check(self.d['heroes']==['morrow','sable','pip'],'Incorrect battle order')
        self.shot(name+'-battle')
        for step in range(55):
            if self.mode=='win': break
            self.check(self.mode=='command','No battle command')
            if self.opts.paced:self.wait(29)
            self.tap('Digit5' if not step else 'e')
            if self.mode=='target':self.tap()
            if step==0:
                self.check(self.d['link']=='Night Bloom','Team attack unavailable')
                self.wait(13)
                self.shot(name+'-bloom')
                self.press('k','Digit3','e')
                self.check(self.s['growth']['lineup']==[3,1,2],'Lineup changed in battle')
                self.tap('k')
            self.wait(400,['win','command','loss'])
        self.check(self.mode=='win','Battle lost')
        self.wait(25);self.shot(name+'-win')
        self.battles[name]={'commands':self.d['commands'],'hp':self.d['party'],'reward':self.d['reward']}
        self.tap()
        self.dialogue()
        self.check(self.mode=='walk','Return after battle')
    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(4);self.shot('title');self.tap('Digit2');self.enter('bough')
        self.wait(25);self.shot('map')
        self.dialogue();self.wait(9);self.shot('square')
        self.use('morrow',(747,664))
        if self.opts.alternate:self.press('k','Digit3')
        self.check(self.s['book']['mode']=='lineup','Recruitment')
        self.tap();self.shot('lineup')
        self.check(self.s['growth']['lineup']==[3,1,2],'Could not swap')
        self.press('Digit1','d','e','k')
        self.check(self.s['growth']['skills'][3]==2,'No Night Bloom')
        self.use('ledger',(1020,472),(1174,461),(1301,503))
        self.shot('office')
        self.go('rue');self.shot('ferry-desk')
        self.use('rue')
        if self.opts.all:
            self.use('model')
            self.use('letters')
            self.go((827,653))
        self.use('officeOut')
        self.use('pantry',(1297,505),(1194,463),(1050,471),(929,505))
        self.shot('inn')
        self.go('moss');self.shot('bar')
        self.use('moss')
        if self.opts.all:
            self.use('soup')
            self.use('bunk')
            self.go((831,657))
            self.check(self.s['flags'].get('rested'),'Inn rest')
        self.use('innOut')
        self.use('picnic',(918,527),(993,628))
        self.use('shop',(895,645),(657,561))
        self.shot('counter')
        self.use('parcel')
        self.go('tansy')
        self.shot('tansy')
        self.use('tansy')
        self.check(self.s['book']['mode']=='shop','Shop unavailable')
        # Compare & confirm, equip on Morrow, carry a spare flask.
        self.press('Tab','Tab','Tab','e');self.shot('buy')
        self.press('e','w','e','e','x')
        self.check(self.s['growth']['coins']==75 and self.s['growth']['stock']==1,'Charged incorrect amount')
        self.press('k','Digit2');self.shot('gear');self.tap('k')
        if self.opts.alternate:
            self.use('tansy')
            self.press('Tab','Tab','Tab','s','e','e','d','e','e')
            self.check(self.s['growth']['pack']==[1] and self.s['growth']['coins']==30,'Sell failed')
            self.shot('resale')
            self.press('e','e','x')
            self.check(self.s['growth']['pack']==[1],'Sold equipped item')
        self.reload_grove()
        self.use('out')
        self.use('olin')
        self.check(self.s['growth']['coins']==(75 if self.opts.alternate else 120),'Parcel reward')
        self.use('west')
        self.shot('grove')
        self.use('pool',(782,716),(602,682))
        self.shot('lamps');self.press('e','j');self.shot('notes');self.press('h','a','e');self.dialogue()
        if self.opts.all:
            self.go((711,704))
            self.fight('groveWild0')
            self.check(not self.s['flags'].get('rested'),'Rest should last to first win')
        if not self.opts.alternate:
            self.go((684,666),(804,606))
            self.fight('grove')
            self.use('cache')
            self.go((1090,296))
            if self.opts.all:
                self.fight('groveWild1')
        else:
            self.go((290,667),(201,560),(201,380),(347,270),(625,252))
        self.use('treeDoor',(831,269))
        self.shot('hall')
        if self.opts.all:
            self.fight('groveWild3')
            self.fight('groveWild2')
            self.use('rack')
        for i,(q,keys) in enumerate([('tree','ae'),('star','e'),('flower','de')]):
            self.use(q)
            if not i:self.shot('seal')
            self.press(*keys);self.dialogue()
        self.check(self.s['growth']['grants']['names']==35,'Name reward')
        self.use('lower')
        self.shot('vault')
        if self.opts.alternate:
            self.use('westLight',(764,719),(449,617))
            self.use('eastLight',(537,608),(829,667),(1118,588))
            self.check(self.d['progress']['prepared'],'Lamp preparation failed')
        self.fight('warden')
        self.use('gate')
        self.shot('sluice')
        self.check(self.d['lock']=='tide','Sluice panel')
        self.press('e','e','x')
        self.reload_grove()
        self.use('gate')
        self.check(self.d['progress']['channels'][3]==9,'Channel position reset')
        if self.opts.all:
            # Test rotating the actual pipes, with no automatic alignment.
            for k in 'wededeseeaeeseede':
                if self.mode!='lock':break
                self.tap(k,8)
            self.check(self.mode=='dialogue','Manual sluice')
        else:
            for _ in range(10):
                if self.mode!='lock':break
                self.tap('r')
        self.dialogue()
        self.check(self.d['progress']['north']!=self.opts.alternate,'Wrong ending')
        self.use('stairs')
        self.use('shop',(856,523))
        self.use('tansy')
        self.use('out')
        self.use('pier',(721,658))
        self.check(self.mode=='complete','No chapter ending')
        self.wait(10);self.shot('end')
        self.reload_grove()
        self.check(self.mode=='complete','Did not retain ending')
        self.tap('r')
        self.check(self.mode=='walk' and self.d['room']=='square','Cannot revisit')
        return dict(seconds=self.time/20,words=sum(len(line['line'].split()) for line in self.lines),
            fights=self.battles,completed=self.d['progress']['completed'],coins=self.s['growth']['coins'])

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--browsers',nargs='+',default=['chromium'])
    ap.add_argument('--html',type=Path,default=HTML)
    ap.add_argument('--out',required=True,type=Path)
    ap.add_argument('--alternate',action='store_true')
    ap.add_argument('--all',action='store_true',help='Visit the inn, check the office and win all four roaming battles.')
    ap.add_argument('--paced',type=int,default=0)
    ap.add_argument('--shots',action='store_true')
    opts=ap.parse_args();opts.out.mkdir(exist_ok=True,parents=True)
    results=dict(sha256=hashlib.sha256(opts.html.read_bytes()).hexdigest(),prepared=opts.alternate,pace=opts.paced,tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            browser=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
            p=browser.new_page(viewport=dict(width=960,height=540))
            errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
            p.on('request',lambda req:errs.append(req.url[:85]) if req.url.startswith('http') else None)
            p.add_init_script(CLOCK)
            w=Lantern(p,opts,opts.out if opts.shots else None)
            try:
                row=w.play()
                assert not errs,errs
                print(name,'PASS',row)
                results['tests'].append(dict(browser=name,passed=True,**row))
            except Exception:
                print('ERRORS',errs[:4])
                p.screenshot(path=opts.out/'issue.png')
                raise
            finally:browser.close()
    (opts.out/'report.json').write_text(json.dumps(results,indent=2)+'\n')
if __name__=='__main__':main()
