"""Reopen a late save from the release before personal quests were added.
Pass STILLWORLD_PREVIOUS and --html paths. Only a temporary copy is replaced.
"""
import hashlib, os, sys, shutil, tempfile
sys.dont_write_bytecode=True
from pathlib import Path
from finish import Finale,run

class Upgrade(Finale):
    def play(self):
        previous=Path(os.environ['STILLWORLD_PREVIOUS'])
        latest=self.opts.html
        with tempfile.TemporaryDirectory() as tmp:
            game=Path(tmp)/'STILLWORLD-First-Light.html'
            shutil.copyfile(previous,game)
            self.opts.html=game
            self.load_game()
            self.from_book(15)
            self.enter('minutes')
            self.dialogue()
            self.invitation()
            self.use(self.d['goal'])
            self.use(self.d['goal'])
            self.use('shop')
            self.use('kit')
            self.press('w','w','e','e')
            for _ in range(11):self.tap('w')
            self.press('e','e')
            self.check(self.s['growth']['pack'][-2:]==[22,21],'Missing purchases')
            self.tap('x')
            self.use('supper')
            self.use('out')
            self.check('quests' not in self.s['growth'],'Expected pre-quest save')
            before=self.s
            self.page.goto('about:blank')
            shutil.copyfile(latest,game)
            self.again()
            self.check(self.s['slot']==15 and self.s['growth']['companion']=='nib','Upgrade lost Nib')
            self.press('l','w')
            self.check(self.s['questMenu']['hero']=='Hush','No quest for Hush')
            self.tap()
            self.dialogue()
            self.check(self.s['quest']==7 and self.s['growth']['lineup'][0]==7,'Wrong leader')
            self.tap('x')
            self.again()
            g=self.s['growth'].copy()
            self.check(g.pop('quests')['7']['opened'] and g==before['growth'],'Journey changed after returning')
            self.check(self.page.evaluate("!localStorage.getItem('magnusoft.stillworld.minute.1')"),'Touched main slot')
            self.page.goto('about:blank')
            with previous.open('rb') as f:old=hashlib.file_digest(f,'sha256').hexdigest()
            return dict(previous=old,slot=15,companion='nib',stage=self.stage,pack=g['pack'],resumed='Hush',reloads=self.reloads)
if __name__=='__main__':run(Upgrade)
