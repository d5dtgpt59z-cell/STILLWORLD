"""Check battle results in an ordinary fresh game with one roaming fight.
python3 -B tests/results.py --html index.html --out ../review/results --shots
"""
import sys
sys.dont_write_bytecode=True
from campaign import FirstRoad
from finish import Finale,run

class Results(FirstRoad):
    def shot(self,name):
        if name.startswith('result-'):super().shot(name)
    def wait(self,ticks=1,stop=()):
        before=self.mode
        super().wait(ticks,stop)
        if self.mode!='win' or before=='win':return
        start=self.d
        gain=start['reward']
        after=self.s['growth']
        self.check(gain['coins']>0 and gain['xp']>0 and gain['name'],'Missing victory payout')
        self.check(start['ending']<1.08,'Missed finishing hit')
        self.tap('e')
        self.check(self.mode=='win','Last attack input skipped victory')
        self.wait(84)
        self.tap('Digit1')
        self.tap('x')
        self.check(self.mode=='win' and self.s['growth']==after and self.d['reward']==gain,'Unconfirmed result changed')
        self.check(start['commands']==self.d['commands'] and start['party']==self.d['party'],'Fight continued')
        self.shot('result-'+(self.stage if self.stage!='east' else 'road'))
        self.results.append(dict(stage=self.stage,reward=gain,elapsed=round(self.d['ending'],2)))
    def play(self):
        self.results=[]
        self.opts.wild=True
        self.opts.all=False
        Finale.load_game(self)
        self.stages.clear()
        super().play()
        self.check([r['stage'] for r in self.results]==['east','bridge','copper','mine'],'Missing results')
        self.check(any(r['reward']['up'] for r in self.results),'No level gain')
        return dict(wins=self.results,stage=self.stage)
if __name__=='__main__':run(Results)
