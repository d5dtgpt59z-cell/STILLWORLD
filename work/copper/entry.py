import sys,json
from pathlib import Path
sys.path.insert(0, 'tests')
from campaign import FirstRoad
from finish import Finale,run
class Capture(FirstRoad):
    def copperworks(self):
        self.enter('copper')
        data=self.page.evaluate("JSON.parse(localStorage.getItem('magnusoft.stillworld.minute.1'))")
        self.check(data['stage']=='copper' and data['growth']['xp']==90,'Unexpected preview entry')
        data['elapsed']=0
        (self.opts.out/'entry.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
        raise StopIteration
    def play(self):
        self.opts.wild=self.opts.all=False
        Finale.load_game(self);self.stages.clear()
        try:super().play()
        except StopIteration:return dict(stage=self.stage)
        raise AssertionError('No entry')
run(Capture)
