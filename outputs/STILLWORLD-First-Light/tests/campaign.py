"""One keyboard, one main save, from Start to the final credits.
python3 -B tests/campaign.py --out ../review/direct
python3 -B tests/campaign.py --alternate --out ../review/expanded
Use --html PATH for a standalone build. The default is index.html.
"""
import sys
sys.dont_write_bytecode=True
from finish import Finale,run,Walk
from journey import CombatLog, Report, win_battle

from late import Late

class FirstRoad(CombatLog, Walk):
    def film(self, name, stills):
        self.check(self.mode=='cinema' and self.s['film']['id']==name,'Expected film '+name)
        self.tap('x',2)

    def battle(self, name):
        self.enter(name)
        self.dialogue()
        bridge = name == 'bridge'
        self.walk('w19' if bridge else 'd27 w9')
        self.hold('w',40 if bridge else 27)
        win_battle(self,name)
        self.tap()
        self.check(self.mode=='field' and self.d['field']['cleared'],'Victory did not clear '+name)
        self.walk('w35' if bridge else 'w28 a25 w11')


class Campaign(Report, CombatLog, Late, Finale):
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
        if self.stage in ('quay','spire'):
            old=self.s['growth']
            self.press(*('s'*self.chapter),'e','e')
            self.check(len(self.s['growth']['pack'])==len(old['pack'])+1,'Equipment purchase missing')
        self.tap('x')

    def fight(self, slot):
        if slot.startswith('voyageWild') and not (self.opts.alternate and slot in ('voyageWild4','voyageWild7')):
            return
        if slot in ('trawl','watch','escort') and not self.opts.alternate:
            return
        self.late_fight(slot)

    def late_fight(self, slot):
        if slot in self.s['growth']['clears']:return
        print('Battle',slot,flush=True)
        if slot in ('warden','grove'):
            self.go((831,675) if slot=='warden' else (864,590))
            if slot in self.s['growth']['clears']:return
            self.check(self.d['near']==slot,'Missing '+slot)
        else:
            self.go(slot)
        if slot in self.s['growth']['clears']:return
        self.shot(slot+'-field')
        self.tap()
        win_battle(self,slot,summon=True)
        self.shot(slot+'-won')
        self.tap()
        self.dialogue()
        self.check(slot in self.s['growth']['clears'],'Missing receipt '+slot)

    def second(self):
        self.use('morrow',(747,664))
        self.formation()
        self.press('k','Digit3','e','Digit1','d','e','k')
        self.check(self.s['growth']['lineup']==[3,1,2] and self.s['growth']['skills'][3]&2,
                   'Morrow swap or team skill failed')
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
        self.check(self.s['growth']['stock'] and self.s['growth']['pack'],'Missing purchases')
        self.use('out')
        self.use('olin')
        self.use('west')
        self.use('pool',(782,716),(602,682))
        self.press('e','a','e')
        self.dialogue()
        if self.opts.alternate:
            self.go((684,666),(804,606))
            self.fight('grove')
            self.use('cache')
            self.use('treeDoor',(1090,296),(831,269))
        else:
            self.use('treeDoor',(290,667),(201,560),(201,380),(347,270),(625,252),(831,269))
        for point,keys in [('tree','ae'),('star','e'),('flower','de')]:
            self.use(point)
            self.press(*keys)
            self.dialogue()
        self.use('lower')
        if self.opts.alternate:
            self.use('westLight',(764,719),(449,617))
            self.use('eastLight',(537,608),(829,667),(1118,588))
        self.fight('warden')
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
        if self.opts.alternate:
            self.press('k','Digit3','e','Digit1','d','e','k')
            self.check(self.s['growth']['lineup'][0]==4 and self.s['growth']['skills'][4]&2,
                       'Orrik swap or skill failed')
        self.use('down')
        self.use('stores',(465,465),(765,471),(774,775))
        if self.opts.alternate:
            self.use('nell')
            self.press('s','s','s','e','e','x')
        self.use('oil')
        self.use('leave',(850,658))
        self.use('dive',(778,772),(805,444),(943,422),(1110,406),(1197,406))
        self.use('sea',(736,678))
        self.use('river')
        if self.opts.alternate:self.fight('latch')
        self.use('arch',(836,410))
        if self.opts.alternate:
            self.use('drain',(780,678),(483,638))
            self.use('bait',(748,603),(1125,612))
        self.fight('tidebell')
        self.use('gauge')
        self.press(*('ee'+'ee'+'ee'+'dee'+'dee'+'ee'+'ee'))
        self.dialogue()
        self.check(self.progress['primed'],'Tanks not primed')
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
        if self.opts.alternate:
            self.use('wind',(797,688),(374,650))
            self.use('chain')
        self.fight('chorus')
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
        if self.opts.alternate:self.buddy('cinder')
        self.use('bench')
        self.use('supper')
        self.use('street',(846,707))
        self.use('clock',(567,477))
        if self.opts.alternate:
            self.late_fight('voyageWild11')
            self.use('bell',(513,586),(322,466))
            self.use('parcel',(821,482))
            self.use('box',(1366,647))
            self.press('d','e')
            self.dialogue()
        self.late_fight('postmaster')
        self.use('station',(1106,519),(611,527))
        self.use('train')
        self.check(self.mode=='complete' and self.s['growth']['companion']=='cinder','Lost Cinder')

    def opening(self):
        self.begin_reports()
        self.opts.all=self.opts.wild=False
        self.load_game()
        first=FirstRoad(self.page,self.opts,None)
        first.victories=self.victories
        first.play()
        self.wait()
        self.record_chapter()
        self.time+=first.time
        self.lines+=first.lines
        self.stages+=first.stages[1:]
        for n,(stage,play) in enumerate([('bough',self.second),('sound',self.third),('cantor',self.fourth),
                ('quay',self.quay),('city',self.city),('spire',self.spire),('round',self.eighth)],2):
            self.chapter=n
            self.arrival_main(stage)
            play()
            self.record_chapter()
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
            if n==10 and self.opts.alternate:
                self.press('k','Digit1','e','s','e','k')
                self.check(self.s['growth']['skills'][0]&5==5,'Venn second tier training failed')
            route(self,n,combat=self.fight)
            self.record_chapter()
        self.arrival_main('station')
        self.play_late()
        self.check(self.stage=='doorway' and self.mode=='complete','Missing household gate')
        self.tap()
        self.finish_road(False)
        g=self.s['growth']
        self.check(self.s['slot']==1 and self.s['flags']['scarf']==self.opts.alternate and 'cinder' in g['pets'],'Changed save')
        self.check(len(self.journey)==16,'Missing end cards')
        self.check(g['trades'][:len(souvenirs)]==souvenirs,'Changed receipts')
        return dict(ending=True,slot=1,chapters=16,stages=[q['stage'] for q in self.stages],
                    elapsed=self.s['elapsed'],choices=self.s['flags'],companions=list(g['pets']),
                    party=g['recovered'],receipts=g['trades'],lines=len(self.lines),
                    route='expanded' if self.opts.alternate else 'direct',progression=self.journey,
                    battles=len(self.cleared),reloads=self.reloads)

if __name__=='__main__':run(Campaign)
