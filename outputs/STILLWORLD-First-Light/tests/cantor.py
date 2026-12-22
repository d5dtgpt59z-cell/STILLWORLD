"""Keyboard playthrough of The Long Rest, from the title through the last exposure.
Run python3 tests/cantor.py --out ../review/cantor --shots --all
Use --alternate for a second run with both preparations.
"""
import sys
sys.dont_write_bytecode=True
from sounding import Sounding, main


class Cantor(Sounding):
    fighters=['vesper','orrik','pip']
    link='Duet'
    launch='Digit4'
    destination='cantor'

    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(6);self.tap(self.launch);self.enter(self.destination)
        self.wait(24);self.shot('map')
        self.dialogue();self.wait(10);self.shot('court')
        self.check(self.s['growth']['coins']==245 and self.s['slot']==4,'Chapter purse')
        self.go('vesper');self.shot('musician');self.tap('e',32);self.shot('vesper')
        self.dialogue()
        if self.s['book']:self.tap('k')
        self.press('k','Digit3','e','d','s','e')
        self.check(self.s['growth']['lineup']==[5,4,2],'Vesper and Orrik')
        self.shot('six')
        self.press('Digit1','Tab','d','e','k')
        self.check(self.s['growth']['skills'][5]==2,'No Duet')
        if self.opts.all:self.use('washing',(600,518))
        self.use('shop',(425,513),(341,499),(243,482))
        self.go('linnet');self.shot('shop')
        self.use('linnet')
        self.press('Tab','Tab','Tab','Tab','Tab','s','s','s','s','e')
        self.shot('songsteel');self.press('e','x')
        self.check(self.s['growth']['weapon'][5]==0 and self.s['growth']['coins']==95,'Songsteel')
        if self.opts.all:self.use('violin')
        self.use('reeds');self.use('out',(835,699))
        self.use('east',(245,482),(340,498),(1107,523),(1272,519),(1408,483))
        self.shot('cloister')
        self.use('rug')
        if not self.opts.alternate:self.fight('voyageWild2')
        self.use('sun');self.use('moon')
        self.restore()
        self.check(self.d['progress']['peal']==['sun','moon'],'Bell sequence lost')
        if not self.opts.alternate:
            self.fight('voyageWild3')
            self.fight('echo')
        self.use('sun');self.use('door',(828,414));self.shot('hall')
        if self.opts.alternate:
            self.use('wind',(797,688),(374,650))
            self.use('chain')
            self.check(self.d['progress']['prepared'],'Unable to distract the Warden')
        self.fight('chorus')
        self.use('keys')
        self.check(self.d['lock']=='organ','Organ keyboard missing')
        self.tap('s',20);self.shot('organ');self.wait(64)
        self.press('e','d','d','d','d','e','x')
        self.restore();self.use('keys')
        self.check(self.d['progress']['song']==[1,5],'Failed to save phrase')
        self.press('d','e','e');self.shot('rest')
        self.check(self.d['progress']['song']==[1,5,2],'Missing rest accepted')
        self.press('w','a','e');self.wait(19);self.shot('answer');self.dialogue()
        self.check(self.d['progress']['played'],'Phrase not accepted')
        self.use('exit');self.use('path')
        self.use('hill',(1421,483),(1296,500),(837,534))
        self.shot('sky')
        self.use('mail',(541,628),(883,531),(1126,439))
        if self.opts.all:self.use('seat',(1128,605))
        self.use('dial',(1116,596))
        self.use('dome',(857,538));self.shot('dome')
        self.use('tray',(851,583))
        self.use('camera')
        self.shot('negative')
        self.press('e','a','s','x')
        self.restore();self.use('camera')
        self.check(self.d['progress']['offset']==[2,-1],'Camera position lost')
        self.press('a','a','s','e');self.dialogue()
        self.go('glass');self.tap('e',35);self.shot('glass');self.dialogue()
        self.check(self.mode=='complete' and self.d['progress']['stay']!=self.opts.alternate,'Wrong ending')
        self.wait(20);self.shot('ending');self.restore()
        self.check(self.mode=='complete' and self.d['progress']['completed'],'Lost ending')
        self.tap('r');self.check(self.mode=='walk' and self.d['room']=='lens','Cannot revisit')
        return dict(seconds=self.time/20,words=sum(len(q['line'].split()) for q in self.lines),
                    fights=self.battles,completed=self.d['progress']['completed'],coins=self.s['growth']['coins'],
                    stay=self.d['progress']['stay'],reload=True)

if __name__=='__main__':main(Cantor)
