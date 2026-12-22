"""Keyboard-only Copperworks campaign and detour checks. Run from the game folder.
python3 -B tests/copper.py --html index.html --out ../review/copper --shots
Use --alternate for the hidden spur, errands, service cage and cooling route.
"""
import sys,math
sys.dont_write_bytecode=True
from journey import win_battle

def expedition(g,expanded=False,checks=False):
    rooms=[];wins=[]; reloads=0
    def snap(name):
        if checks:g.shot('cu-'+name)
    def keys(seq):
        for key in seq:g.tap(key)
    def roam(x,y):
        for _ in range(20):
            g.check(g.mode=='walk','No control en route to '+str((x,y)))
            dx=x-g.d['x'];dy=y-g.d['y']
            if max(abs(dx),abs(dy))<=9:return
            codes=[]
            if abs(dx)>9:codes.append('d' if dx>0 else 'a')
            if abs(dy)>9:codes.append('s' if dy>0 else 'w')
            speed=151 if g.opts.paced else 250
            n=max(1,round(min(abs(d) for d in (dx,dy) if abs(d)>9)*math.sqrt(len(codes))*20/(.84*speed)))
            if not g.opts.paced:codes.append('ShiftLeft')
            for k in codes:g.input('down',k)
            g.wait(n)
            for k in codes:g.input('up',k)
            g.wait()
            if g.mode=='fall':
                g.wait(10);snap('collapse');g.wait(28);g.dialogue()
            elif g.mode=='dialogue' and g.d.get('room')=='cwSpan':g.dialogue()
        g.check(False,'Obstacle toward '+str((x,y)))
    def stop(id,*via):
        for pt in via:roam(*pt)
        xy=next(row[1:] for row in g.d['targets'] if row[0]==id)
        roam(*xy)
        g.wait(5)
        g.check(g.d['near']==id,'Expected '+id)
    def check_room():
        if g.stage!='copper' or g.s['transition'] or g.mode!='walk':return
        if g.d['room'] not in rooms:
            rooms.append(g.d['room'])
            g.wait(7)
            print('Copperworks',rooms[-1],round(g.time/20,2),flush=True)
            snap(rooms[-1])
    def use(id,*via):
        stop(id,*via)
        g.tap()
        g.dialogue()
        if g.mode=='cart':
            g.wait(43);snap('ride-'+g.d['room'])
            if checks and id=='cart':
                g.tap('h')
                g.check(g.mode=='paused','Ride pause')
                g.tap('h')
            g.wait(55)
            g.dialogue()
        check_room()
    def reload():
        nonlocal reloads
        room=g.d['room'];old=g.s['growth'];progress=g.d['progress']
        g.page.reload(timeout=110000)
        g.page.wait_for_function("!!window.sliceReady",polling=40,timeout=95000)
        g.wait(3);g.tap()
        for _ in range(30):
            if g.stage=='copper' and not g.s['transition']:break
            g.wait(2)
        g.dialogue()
        g.check(g.s['growth']==old and g.d['room']==room and g.d['progress']==progress,'Journal changed after reload')
        reloads+=1
    def fight(slot):
        stop(slot)
        snap(slot+'-field')
        g.tap('b',6);g.check(g.s['tab']==4,'Bestiary unavailable');snap(slot+'-guide')
        keys('be');g.wait(8)
        g.check(g.s['encounter']==('stoker' if slot=='stoker' else 'parasol' if slot.endswith('0') else 'coffin'),'Battle ID')
        snap(slot+'-fight')
        win_battle(g,slot)
        snap(slot+'-result')
        wins.append(dict(slot=slot,commands=g.d['commands'],reward=g.d['reward']))
        if slot=='stoker' and checks and expanded:
            g.page.reload(timeout=110000)
            g.page.wait_for_function("!!window.sliceReady",polling=40,timeout=95000)
            g.wait(3);g.tap();g.wait(24)
        else:g.tap()
        g.dialogue()
        g.check(g.mode=='walk' and slot in g.s['growth']['clears'],'Did not defeat '+slot)
        g.check(slot not in [q['slot'] for q in g.d['monsters']],'Dead enemy returned')
    g.enter('copper')
    g.dialogue()
    check_room()
    if checks:
        g.tap('y',5);snap('atlas-first');g.tap('h')
        g.tap('j',5);snap('notes');g.tap('h')
        use('tracks');g.check(g.d['room']=='cwHall','Bypassed pump')
    if expanded:
        use('clock');use('lampDoor')
        use('tag');use('purse')
        use('stairs',(416,342));use('scale');use('badge')
        use('return',(410,334));use('hall')
    use('pumpDoor');use('pump')
    g.check(g.d['lock']=='pump','No pressure puzzle')
    if checks:
        keys('eww')
        snap('pump')
        keys('x')
        reload()
        use('pump')
        g.check(g.d['work']==[6,5,1],'Partial pressure lost')
        keys('r')
    keys('wwwwdwwwe');g.dialogue()
    g.check(g.d['progress']['pump'],'Pumps did not start')
    use('hall');use('tracks')
    if expanded:
        fight('copperWild0')
        use('rail')
        keys('wdsdse')
        use('cart');fight('copperWild1');use('spring');use('back')
    use('rail')
    if checks:keys('wd');snap('rail');keys('r')
    keys('wdsdwe')
    use('cart')
    g.check(g.d['room']=='cwSpan','No trestle')
    use('pin')
    roam(232,260);roam(686,260)
    g.check(g.d['progress']['down'],'Bridge stayed in place')
    if checks:reload()
    use('east');use('winch')
    if expanded:
        use('assay',(412,336));use('return',(416,336));use('stairs');use('winding');
        use('winch');g.check(g.d['room']=='cwPump','Shortcut failed')
        use('cage');g.check(g.d['room']=='cwWind','Cannot return')
    use('grates')
    roam(302,319);roam(315,260);roam(516,260);roam(524,321);roam(706,321)
    use('fire')
    if expanded:
        use('channel')
        use('red');g.check(g.d['progress']['valves']==0,'Bypassed valves')
        use('blue');use('amber');use('red')
        use('lake');use('drain')
        g.check(g.d['room']=='cwValve','Drain link')
        use('foundry')
        g.tap('y',8);snap('atlas-full');g.tap('h')
    if checks:
        use('lift',(342,366),(629,370))
        g.check(g.d['room']=='cwFoundry','Bypassed Stoker')
        roam(626,375);roam(349,375)
    fight('stoker')
    if checks:reload()
    use('lift')
    g.copper_report=dict(rooms=rooms,wins=wins,reloads=reloads,treasures=list(g.s['growth'].get('copper',{})))
    if expanded:g.check(len(rooms)==11 and len(g.copper_report['treasures'])==3,'Incomplete tour')

if __name__=='__main__':
    from campaign import FirstRoad
    from finish import Finale,run
    class Tour(FirstRoad):
        def shot(self,name):
            if name.startswith('cu-'):super().shot(name)
        def copperworks(self):expedition(self,self.opts.alternate,True)
        def film(self,name,stills):
            if not self.opts.reduced:return super().film(name,stills)
            self.check(self.mode!='cinema','Film played with reduced motion')
            if name=='tide':
                for _ in range(50):
                    if self.mode!='ignite':break
                    self.wait(10)
            elif name=='wire':
                self.wait(65);self.dialogue();self.wait(52)
        def battle(self,name):
            if name=='mine':
                self.enter('mine');self.dialogue()
                before=self.s['growth']
                self.tap('x');self.enter('copper');self.dialogue()
                self.check(self.d['room']=='cwFoundry' and self.d['near']=='lift','Lift return')
                self.check(self.s['growth']==before,'Reward changed on return')
                self.tap()
                del self.stages[-2:]
            super().battle(name)
        def play(self):
            self.opts.wild=False
            self.opts.all=False
            Finale.load_game(self);self.stages.clear()
            super().play()
            self.check(self.stage=='end','Not on chapter card')
            g=self.s['growth']
            self.check(g['xp']==(294 if self.opts.alternate else 234),'Wrong chapter XP')
            self.tap();self.enter('bough');self.dialogue()
            self.check(g['bag']==self.s['growth']['bag'],'Lost the treasure')
            return dict(**self.copper_report,growth=g,stage=self.stage)
    run(Tour)
