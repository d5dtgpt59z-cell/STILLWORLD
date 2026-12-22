"""Play to the first patrol, freeze in the journal and let it catch up."""
from campaign import FirstRoad, run
from journey import win_battle
import math

class Chase(FirstRoad):
    def play(self):
        self.page.add_init_script("crypto.getRandomValues=a=>a.fill(5)")
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function("!!window.sliceReady",polling=50)
        self.opts.wild=False
        try:super().play()
        except StopIteration:return self.result
        raise AssertionError('Missed the post road')

    def road(self,name):
        if name!='east':return super().road(name)
        self.enter(name)
        self.tap('Tab')
        self.dialogue()
        self.input('down','s')
        self.wait(40,['wild'])
        self.input('up','s')
        self.check(self.s['wildNear'],'Missing alert')
        self.input('down','s')
        self.wait(5)
        self.hold("d",8)
        self.input('up','s')
        before=self.s['monsters'][0]
        hero=(self.d['x'],self.d['y'])
        def gap():return math.dist(hero,tuple(self.s['monsters'][0][k] for k in ('x','y')))
        start=gap()
        self.shot('alert')
        self.tap('h')
        self.wait(80)
        self.check(self.mode=='paused' and before==self.s['monsters'][0],'Moved during pause')
        self.tap('h')
        self.wait(13)
        self.shot('chase')
        mid=gap()
        self.check(start>mid>16,'No pursuit')
        self.wait(50,['transition','command','charging'])
        self.check(self.s['encounter']==before['kind'],'No automatic encounter')
        self.shot('contact')
        self.wait(22,['command'])
        self.shot('battle')
        win_battle(self,before['slot'])
        self.tap()
        self.wait(60)
        self.check(self.mode=='travel' and before['slot'] in self.s['growth']['clears'] and
                   not any(m['slot']==before['slot'] for m in self.s['monsters']),'Patrol returned')
        self.result=dict(start=start,mid=mid,contact=before['kind'],victories=len(self.victories))
        raise StopIteration

if __name__=='__main__':run(Chase)
