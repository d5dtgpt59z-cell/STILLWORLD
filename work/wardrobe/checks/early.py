from indoors import Indoors
from run import CLOCK,BAY,POST,sync_playwright
from types import SimpleNamespace
from pathlib import Path
import json,sys

class Harbor(Indoors):
    def play(self):
        self.wait(3)
        self.tap()
        self.enter('ridge')
        self.tap('x',2)
        for _ in range(75):
            if self.stage!='ridge' or self.s['transition']:break
            self.tap('e',3)
        self.road('coast')
        if self.opts.shop:
            self.enter('bay')
            self.dialogue()
            self.walk('w3 a26')
            self.tap('e',15)
            self.approach('desk')
            self.tap()
            self.check(self.s['speaker']=='Nell','no Nell')
            self.converse()
            for i,name in enumerate(['venn','sable']):
                self.wait(10)
                self.check(self.s['book']['hero']==i,'wrong buyer')
                self.shot('harbor-'+name)
                self.tap('s',10)
                self.shot('vest-'+name)
                self.tap('w')
                if i==0:self.tap('Tab')
            self.tap('e',10)
            self.shot('harbor-confirm')
            self.tap()
            self.check(self.s['growth']['weapon']==[-1,0,-1],'wrong purchase')
            self.tap('x')
            self.tap('k',10)
            self.shot('two-travelers')
            self.check(self.s['book']['mode']=='gear','gear missing')
            self.tap('Tab',10)
            self.shot('two-venn')
            self.tap('e',10)
            self.tap('s',10)
            self.shot('two-transfer')
            self.tap()
            self.check(self.s['growth']['weapon']==[0,-1,-1],'two party transfer failed')
            self.tap('x')
            self.check(self.mode=='interior','gear did not return to shop floor')
        else:
            super(Indoors,self).town('bay',BAY)
            self.tide()
            self.enter('post')
            self.dialogue()
            self.walk('d33')
            self.use('pip')
            self.check(self.s['flags']['joined'],'Pip missing')
            self.tap('k',10)
            for name in ['venn','sable','pip']:
                self.shot('early-'+name)
                self.check(self.s['book']['mode']=='training','training missing')
                self.tap('Tab',10)
            self.tap('w',10)
            self.tap('e',10)
            self.tap('s',10)
            self.shot('early-bag')
            self.tap()
            self.check(self.s['growth']['gear']==[0,-1,-1],'initial accessory not equipped')
            self.tap('k')
            self.check(self.mode=='town','gear did not return to field')
        print('Harbor' if self.opts.shop else 'Accessory','PASS',flush=True)

out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for shop in [True,False]:
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script(CLOCK)
        page.goto(Path(sys.argv[1]).resolve().as_uri(),timeout=90000)
        page.wait_for_function('window.sliceReady',polling=50,timeout=90000)
        t=Harbor(page,SimpleNamespace(paced=None,wild=False,alternate=True,bypass=True,shop=shop),out)
        t.play()
        assert not errors,errors
        page.close()
    browser.close()
