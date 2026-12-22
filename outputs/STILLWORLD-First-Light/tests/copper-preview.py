"""Start the isolated local preview, finish the dungeon and check save isolation.
python3 -B tests/copper-preview.py --html Copperworks.html --out ../review/preview --alternate --clip-display
"""
import sys
sys.dont_write_bytecode=True
from campaign import FirstRoad
from copper import expedition
from finish import Finale,run

class Preview(FirstRoad):
    def play(self):
        main='magnusoft.stillworld.minute.1'
        # Only the disposable test browser receives this sentinel.
        self.page.add_init_script("if(!localStorage.getItem('"+main+"'))localStorage.setItem('"+main+"','campaign-sentinel')")
        Finale.load_game(self)
        self.check(self.s['titleMenu']['selected']=='Start','Preview inherited a save')
        self.tap()
        expedition(self,self.opts.alternate,True)
        self.enter('mine')
        self.dialogue()
        self.check(self.mode=='field','Preview missed the lift')
        self.check(self.s['growth']['xp']==(185 if self.opts.alternate else 125),'Preview reward drift')
        self.check(self.page.evaluate("k=>localStorage.getItem(k)",main)=='campaign-sentinel','Campaign changed')
        keys=self.page.evaluate('Object.keys(localStorage)')
        self.check(all(k==main or k.startswith('magnusoft.stillworld.preview.copper.1') for k in keys),'Unexpected journal')
        self.check(self.page.evaluate("JSON.parse(localStorage.getItem('magnusoft.stillworld.preview.copper.1')).stage")=='mine','Preview checkpoint missing')
        return dict(**self.copper_report,separate=True,stage=self.stage)
if __name__=='__main__':run(Preview)

