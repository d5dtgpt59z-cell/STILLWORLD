"""Replace only a test copy of the VIII release and follow Pip's journal to IX.
STILLWORLD_PREVIOUS=/path/to/eight.html python3 -B tests/upgrade.py --html new.html --out ../review/upgrade
"""
import sys,os,tempfile,hashlib,shutil
sys.dont_write_bytecode=True
from pathlib import Path
from campaign import Campaign,run

class Upgrade(Campaign):
    def eighth(self):
        self.use('gate',(690,549),(541,501))
        self.use('cabin',(586,515))
        self.use('lamp',(802,422),(1335,455))
        self.use('lever',(815,435))
        self.press(*'deaex')
        self.use('lever')
        self.press(*'dede')
        self.dialogue()
        self.use('tunnel',(712,403))
        self.use('door')
        self.use('clock',(529,482))
        self.use('door',(545,459))
        self.press(*'easse')
        self.dialogue()
        if self.mode=='cinema':self.tap('x')
        self.dialogue()
        self.use('cinder')
        self.use('bench')
        self.use('supper')
        self.use('street',(846,707))
        self.use('clock',(567,477))
        self.use('bell',(513,586),(322,466))
        self.use('parcel',(821,482))
        self.use('box',(1366,647))
        self.press('d','e')
        self.dialogue()
        self.use('station',(1106,519),(611,527))
        self.use('train')
        self.check(self.mode=='complete' and self.s['growth']['companion']=='cinder','Lost Cinder')

    def play(self):
        previous=Path(os.environ["STILLWORLD_PREVIOUS"])
        latest=self.opts.html
        with tempfile.TemporaryDirectory() as tmp:
            game=Path(tmp)/'STILLWORLD-First-Light.html'
            shutil.copyfile(previous,game)
            self.opts.html=game
            self.opts.alternate=True
            self.load_game()
            self.tap('Digit8')
            self.enter('round')
            self.dialogue()
            self.eighth()
            before=self.s
            self.page.goto('about:blank')
            shutil.copyfile(latest,game)
            self.load_game()
            self.check(self.s['titleMenu']['selected']=='Continue' and self.s['chapterSelect'] is None,'Wrong title')
            self.tap()
            self.enter('round')
            journal=dict(before['detail']['progress'])
            if journal.pop('quiet',False):journal['prepared']=True
            self.check(self.mode=='complete' and self.s['slot']==8 and self.progress==journal,'Missing VIII ending')
            self.check(self.s["growth"]==dict(before["growth"],steps=16,xp=1685) and self.s['flags']==before['flags'],'Legacy choices or growth changed')
            self.tap()
            self.enter('soundings')
            self.dialogue()
            self.check(self.s['slot']==8 and self.d['room']=='pilgrim' and self.s['flags']['scarf'],'Missing IX transfer')
            self.check(self.s['growth']['companion']=='cinder' and self.s['growth']['pets']==before['growth']['pets'],'Pet not carried')
            self.check(self.page.evaluate("!localStorage.getItem('magnusoft.stillworld.minute.1')"),'Touched main slot')
            self.shot('pilgrim')
            self.page.goto('about:blank')
            with previous.open('rb') as f:old=hashlib.file_digest(f,'sha256').hexdigest()
            return dict(previous=old,slot=8,companion='cinder',choice='scarf',stage=self.stage,arrival=self.d['room'])

if __name__=='__main__':run(Upgrade)
