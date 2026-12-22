"""One keyboard, one main save, from Start to the final credits.
Run from the source folder with python3 -B tests/campaign.py --out ../review/campaign.
"""
import sys
sys.dont_write_bytecode=True
from finish import Finale,run,Walk
from pathlib import Path

from late import Late

class Campaign(Late, Finale):
    def arrival_main(self,stage):
        self.check(self.mode in ('complete','end'),'Prior chapter incomplete')
        self.tap()
        self.enter(stage)
        self.check(self.s['slot']==1 and self.s['chapterSelect'] is None,'Left main journey')
        self.dialogue()

    def formation(self):
        if self.s["book"]:self.tap('k')

    def shop(self,merchant):
        self.use(merchant)
        self.check(self.s['book']['mode']=='shop','Missing inventory')
        self.tap('x')

    def second(self):
        self.use('morrow',(747,664))
        self.formation()
        self.press('k','Digit3','e','Digit1','d','e','k')
        self.use('ledger',(1020,472),(1174,461),(1301,503))
        self.use('rue')
        self.use('officeOut')
        self.use('pantry',(1297,505),(1194,463),(1050,471),(929,505))
        self.use('moss')
        self.use('innOut')
        self.use('picnic',(918,527),(993,628))
        self.use('shop',(895,645),(657,561))
        self.use('parcel')
        self.use('tansy')
        self.press('Tab','Tab','Tab','e','e','w','e','e','x')
        self.use('out')
        self.use('olin')
        self.use('west')
        self.use('pool',(782,716),(602,682))
        self.press('e','a','e')
        self.dialogue()
        self.use('treeDoor',(290,667),(201,560),(201,380),(347,270),(625,252),(831,269))
        for point,keys in [('tree','ae'),('star','e'),('flower','de')]:
            self.use(point)
            self.press(*keys)
            self.dialogue()
        self.use('lower')
        self.use('westLight',(764,719),(449,617))
        self.use('eastLight',(537,608),(829,667),(1118,588))
        self.use('gate')
        for _ in range(12):
            if self.mode!='lock':break
            self.tap('r')
        self.dialogue()
        self.use('stairs')
        self.use('shop',(856,523))
        self.use('tansy')
        self.use('out')
        self.use('pier',(721,658))

    def third(self):
        self.use('fish',(756,500))
        self.use('spring')
        self.press(*'deee')
        self.dialogue()
        self.use('case',(724,458),(1030,458))
        self.use('packet',(1144,468),(1282,471))
        self.use('tower',(1147,406),(1012,414),(920,457),(705,457),(413,468))
        self.use('clock')
        self.formation()
        self.use('down')
        self.use('stores',(465,465),(765,471),(774,775))
        self.use('oil')
        self.use('leave',(850,658))
        self.use('dive',(778,772),(805,444),(943,422),(1110,406),(1197,406))
        self.use('sea',(736,678))
        self.use('river')
        self.use('arch',(836,410))
        self.use('drain',(780,678),(483,638))
        self.use('bait',(748,603),(1125,612))
        self.gauge()
        self.use('south')
        self.use('shore')
        self.use('boat',(1198,404))
        self.use('sisters',(743,540))
        self.use('roll',(766,488))
        self.use('farewell',(761,669))

    def fourth(self):
        self.use('vesper')
        self.formation()
        self.use('shop',(425,513),(341,499),(243,482))
        self.shop('linnet')
        self.use('reeds')
        self.use('out',(835,699))
        self.use('east',(245,482),(340,498),(1107,523),(1272,519),(1408,483))
        for q in ('rug','sun','moon','sun'):self.use(q)
        self.use('door',(828,414))
        self.use('wind',(797,688),(374,650))
        self.use('chain')
        self.use('keys')
        self.tap('s',20)
        self.wait(64)
        self.press(*'eddddex')
        self.use('keys')
        self.press(*'deewae')
        self.wait(19)
        self.dialogue()
        self.use('exit')
        self.use('path')
        self.use('hill',(1421,483),(1296,500),(837,534))
        self.use('mail',(541,628),(883,531),(1126,439))
        self.use('dial',(1116,596))
        self.use('dome',(857,538))
        self.use('tray',(851,583))
        self.use('camera')
        self.press(*'easx')
        self.use('camera')
        self.press(*'aase')
        self.dialogue()
        self.use('glass')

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
    def opening(self):
        self.opts.alternate=self.opts.bypass=True
        self.opts.all=self.opts.wild=False
        self.load_game()
        first=Walk(self.page,self.opts,None)
        first.play()
        self.wait()
        self.lines+=first.lines
        self.stages+=first.stages[1:]
        for n,(stage,play) in enumerate([('bough',self.second),('sound',self.third),('cantor',self.fourth),
                ('quay',self.quay),('city',self.city),('spire',self.spire),('round',self.eighth)],2):
            self.chapter=n
            self.arrival_main(stage)
            play()
            self.check(self.mode=='complete' and self.s['slot']==1,'Incomplete chapter '+str(n))
        self.again()

    def play(self):
        self.opening()
        return self.homeward()

    def homeward(self):
        self.check(self.s["growth"]["pack"] and self.s["growth"]["pets"],"Missing gear or pets")
        souvenirs=self.s["growth"]["trades"].copy()
        for n,stage in enumerate(('soundings','branches','depths'),9):
            from early import route
            self.chapter=n
            self.arrival_main(stage)
            route(self,n)
        self.arrival_main('station')
        self.play_late()
        self.check(self.stage=='doorway' and self.mode=='complete','Missing household gate')
        self.tap()
        self.finish_road(False)
        g=self.s['growth']
        self.check(self.s['slot']==1 and self.s['flags']['scarf'] and 'cinder' in g['pets'],'Changed save')
        self.check(g['trades'][:len(souvenirs)]==souvenirs,'Changed receipts')
        return dict(ending=True,slot=1,chapters=16,stages=[q['stage'] for q in self.stages],
                    elapsed=self.s['elapsed'],choices=self.s['flags'],companions=list(g['pets']),
                    party=g['recovered'],receipts=g['trades'],lines=len(self.lines))

if __name__=='__main__':run(Campaign)

