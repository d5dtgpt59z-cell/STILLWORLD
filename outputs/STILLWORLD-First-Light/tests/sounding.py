"""Test The Sounding Line using the keyboard and the independent Chapter Three save.
python3 tests/sounding.py --shots --out ../review/sounding --browsers chromium webkit firefox
"""
import sys, argparse, hashlib, json
from pathlib import Path
sys.dont_write_bytecode=True
from lantern import Lantern, HTML, CLOCK, sync_playwright


class Sounding(Lantern):
    launch='Digit3'
    destination='sound'
    fighters=['orrik','sable','pip']
    link='Clock Post'

    def gauge(self):
        self.use('gauge')
        self.check(self.d['lock']=='balance','Gauge puzzle missing')
        self.shot('gauge')
        if self.opts.alternate:
            for _ in range(9):
                if self.mode!='lock':break
                self.puzzle('r');self.puzzle('e')
        else:
            if self.opts.all:
                self.press('e','e','w')
                self.check(self.d['progress']['tanks']==[8,0,0],'Gauge undo failed')
                self.tap('a')
            self.press('e','e','x')
            self.restore()
            self.use('gauge')
            self.check(self.d['progress']['tanks']==[3,5,0],'Saved pour lost')
            # The first pour was from bay to river. Complete the next six
            # pours without hints, starting from the left tank after reload.
            for key in 'dee'+'ee'+'dee'+'dee'+'ee'+'ee':
                self.puzzle(key)
        self.dialogue()
        self.check(self.d['progress']['primed'] and self.d['progress']['tanks']==[4,4,0],'Gauge puzzle failed')

    def fight(self,name):
        self.go(name)
        self.shot(name+'-field')
        self.tap('b');self.check(self.s['tab']==4,'Study unavailable')
        self.wait(8);self.shot(name+'-guide')
        self.press('b','e')
        self.check(self.d['heroes']==self.fighters,'Wrong battle order')
        self.shot(name+'-battle')
        for step in range(60):
            if self.mode=='win':break
            self.check(self.mode=='command','No battle command')
            if self.opts.paced:self.wait(29)
            self.tap('Digit5' if not step else 'e')
            if self.mode=='target':self.tap()
            if not step:
                self.check(self.d['link']==self.link,'Team attack missing')
                self.wait(13);self.shot(name+'-post')
            self.wait(400,['win','command','loss'])
        self.check(self.mode=='win','Lost '+name)
        self.wait(25);self.shot(name+'-win')
        self.battles[name]={'commands':self.d['commands'],'hp':self.d['party'],'reward':self.d['reward']}
        self.tap();self.dialogue()
        self.check(self.mode=='walk' and name in self.s['growth']['clears'],'Victory receipt '+name)

    def restore(self):
        p,room=self.s['growth'],self.d['room']
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(2)
        self.tap(self.launch)
        self.enter(self.destination)
        self.check(self.s['growth']==p and self.d['room']==room,'Save mismatch')

    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(4);self.shot('title');self.tap('Digit3');self.enter('sound')
        self.wait(25);self.shot('opening')
        self.dialogue();self.wait(10);self.shot('rill')
        self.check(self.s['growth']['coins']==155 and self.s['slot']==3,'Chapter purse')
        self.use('fish',(756,500));self.shot('fish')
        self.use('spring');self.shot('paper')
        self.check(self.d['lock']=='list','Manifest missing')
        for key in 'deee':self.puzzle(key)
        self.dialogue()
        self.check(self.d['progress']['list'],'Manifest order')
        if self.opts.all:self.use('oranges',(749,435))
        self.use('case',(724,458),(1030,458))
        self.use('packet',(1144,468),(1282,471));self.shot('harbor')
        if self.opts.all:self.use('bells',(1147,406),(1012,414),(920,457))
        else:self.go((1147,406),(1012,414),(920,457))
        self.use('tower',(705,457),(413,468))
        self.shot('loft')
        self.go('clock');self.shot('clock');self.tap();self.wait(24);self.shot('orrik');self.dialogue()
        if self.s['book']:self.tap('k')
        self.press('k','Digit3','e')
        self.check(self.s['growth']['lineup']==[4,1,2],'Orrik in lead')
        self.shot('lineup')
        self.press('Digit1','d','e','k')
        self.check(self.s['growth']['skills'][4]==2,'No Clock Post')
        if self.opts.all:
            self.use('bed')
            self.check(bool(self.s['flags'].get('rested'))!=self.opts.alternate,'Alarm clock')
            self.use('toy')
            self.go((840,676))
        self.use('down')
        self.use('stores',(465,465),(765,471),(774,775))
        self.shot('chandlery')
        self.use('nell');self.check(self.s['growth']['coins']==200,'Ticket delivery')
        self.press('Tab','Tab','Tab','Tab','s','s','s','e');self.shot('ratchet')
        self.press('e','x')
        self.check(self.s['growth']['pack']==[7] and self.s['growth']['weapon'][4]==0,'Ratchet purchase')
        self.restore()
        if self.opts.all:self.use('rope')
        self.use('oil');self.use('leave',(850,658))
        self.use('dive',(778,772),(805,444),(943,422),(1110,406),(1197,406))
        self.shot('salt')
        self.use('sea',(736,678))
        if not self.opts.alternate:self.fight('voyageWild0')
        self.use('river')
        if not self.opts.alternate:
            self.fight('voyageWild1')
            self.fight('latch')
        if self.opts.all:self.use('fossil',(834,451))
        self.use('arch',(836,410));self.shot('works')
        if self.opts.alternate:
            self.use('drain',(780,678),(483,638))
            self.use('bait',(748,603),(1125,612))
            self.check(self.d['progress']['prepared'],'Failed to distract patrol')
        self.fight('tidebell')
        self.gauge()
        self.use('south')
        self.use('shore')
        self.use('boat',(1198,404));self.shot('landing')
        self.use('sisters',(743,540))
        self.use('roll',(766,488))
        self.check(self.d['progress']['bow']!=self.opts.alternate,'Wrong door')
        self.use('steps')
        self.use('farewell',(761,669))
        self.check(self.mode=='complete','Ending missing')
        self.wait(14);self.shot('end')
        self.restore()
        self.check(self.mode=='complete' and self.d['progress']['completed'],'Ending lost on reload')
        self.tap('r')
        self.check(self.mode=='walk' and self.d['room']=='landing','Cannot revisit')
        self.check(self.s['growth']['coins']==(220 if self.opts.alternate else 295),'Lost rewards')
        return dict(seconds=self.time/20,words=sum(len(line['line'].split()) for line in self.lines),
                    fights=self.battles,completed=self.d['progress']['completed'],coins=self.s['growth']['coins'],
                    bow=self.d['progress']['bow'],reload=True)

def main(driver=Sounding):
    ap=argparse.ArgumentParser()
    ap.add_argument('--browsers',nargs='+',default=['chromium'])
    ap.add_argument('--html',type=Path,default=HTML)
    ap.add_argument('--out',required=True,type=Path)
    ap.add_argument('--alternate',action='store_true')
    ap.add_argument('--all',action='store_true',help='Visit optional side stops.')
    ap.add_argument('--paced',type=int,default=0)
    ap.add_argument('--shots',action='store_true')
    opts=ap.parse_args();opts.out.mkdir(exist_ok=True,parents=True)
    results=dict(sha256=hashlib.sha256(opts.html.read_bytes()).hexdigest(),prepared=opts.alternate,pace=opts.paced,all=opts.all,tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            browser=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
            p=browser.new_page(viewport=dict(width=960,height=540))
            errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
            p.on('request',lambda req:errs.append(req.url[:85]) if req.url.startswith('http') else None)
            p.add_init_script(CLOCK)
            w=driver(p,opts,opts.out if opts.shots and name==opts.browsers[0] else None)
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
