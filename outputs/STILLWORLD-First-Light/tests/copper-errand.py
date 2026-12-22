"""Carry the envelope back to the kitchen, reload and return to the mine.

python3 -B tests/copper-errand.py --html index.html --out ../review/errand --shots
Add --alternate to visit the boots before finding the envelope.
"""
import sys
sys.dont_write_bytecode=True
from campaign import FirstRoad
from finish import Finale,run
from indoors import Indoors


class Delivered(Exception):
    """Stop the Chapter I driver at the verified return to Shift Hall."""


class Mail(FirstRoad):
    room=Indoors.room
    approach=Indoors.approach
    position=Indoors.position

    def shot(self,name):
        if name.startswith('mail-'):
            super().shot(name)

    def town(self,name,route):
        if name=='works' and self.opts.alternate:
            route=route.replace('!supper','!supper w3 a23 w3 !house s3 d23 s3')
        super().town(name,route)

    def use(self,name):
        if name=='house':
            self.kitchen(False)
        else:
            super().use(name)

    def restore(self):
        before=self.room
        self.page.reload(timeout=110000)
        self.page.wait_for_function('!!window.sliceReady',polling=30,timeout=95000)
        self.wait(3)
        self.check(self.s['titleMenu']['selected']=='Continue','Missing Continue')
        self.tap()
        self.enter('works')
        self.check(self.mode=='interior' and self.room['id']=='kitchen'
                   and self.room['near']==before['near'],'Lost kitchen position')

    def kitchen(self,delivery):
        self.check(self.d['near']=='house','Missed the kitchen door')
        self.tap('e',15)
        self.check(self.mode=='interior' and self.room['id']=='kitchen','Kitchen locked')
        self.approach('right')
        if delivery:
            self.restore()
            self.check(not self.s['flags'].get('cwDelivered'),'Mail delivered without input')
            self.shot('mail-boots')
        start=len(self.lines)
        self.tap()
        self.dialogue()
        script=' '.join(q['line'] for q in self.lines[start:])
        self.check(('Those boots are still laced.' in script)==(not delivery or not self.opts.alternate),
                   'Original boots dialogue did not respect prior visit')
        self.check(('I put the drawing in' in script)==delivery,'Wrong delivery dialogue')
        self.check(self.s['flags']['house'] and bool(self.s['flags'].get('cwDelivered'))==delivery,
                   'Wrong kitchen flags')
        if delivery:
            self.restore()
            self.check(self.s['flags']['cwDelivered'],'Lost delivery after reload')
            again=len(self.lines)
            self.tap()
            self.dialogue()
            self.check(all('I put the drawing in' not in q['line'] for q in self.lines[again:]),
                       'Repeated delivery')
        self.approach('out')
        self.tap()
        self.check(self.mode=='town' and self.d['near']=='house','Wrong return door')

    def copperworks(self):
        self.enter('copper')
        self.dialogue()
        starting=self.s['growth']
        for path,target in [('d28 w23','clock'),('s10 a81','lampDoor'),('d26 w7','tag'),
                            ('d17 s31','stairs'),('w15','scale'),('s26','return'),
                            ('a54 w9','hall'),('d41 s22','town')]:
            self.walk(path)
            if target=='town':
                self.check(self.d['progress']['cwLetter'],'Lost drawing')
            self.use(target)
        self.enter('works')
        self.dialogue()
        self.check(self.mode=='town' and self.d['near']=='lift','Shift Hall exit misplaced')
        self.walk('a18 s41 a120 w6')
        self.kitchen(True)
        self.walk('s6 d120 w41 d18')
        self.use('lift')
        self.enter('copper')
        self.dialogue()
        self.check(self.mode=='walk' and self.d['room']=='cwHall','Missing reentry')
        self.check(all(self.d['progress'][k] for k in ('cwClock','cwTag','cwLetter'))
                   and self.s['flags']['cwDelivered'],'Lost errand state')
        self.check(self.s['growth']==starting,'Errand changed the inventory')
        self.tap('j',8)
        self.shot('mail-notes')
        self.tap('h')
        self.walk('w13 d54')
        self.use('pumpDoor')
        self.check(self.d['room']=='cwPump' and self.mode=='walk','Cannot continue to the pump')
        raise Delivered()

    def play(self):
        self.opts.wild=False
        self.opts.all=False
        Finale.load_game(self)
        try:
            super().play()
        except Delivered:
            return dict(priorBoots=self.opts.alternate,reloads=2,delivered=True,
                        stage=self.stage,room=self.d['room'],xp=self.s['growth']['xp'])
        raise AssertionError('Missed the drawing')


if __name__=='__main__':
    run(Mail)
