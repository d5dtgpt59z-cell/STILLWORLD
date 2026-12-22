"""Travel Chapter Eight on the keyboard. A fresh profile per browser, real saves."""
import sys
sys.dont_write_bytecode = True
from crossing import Crossing, STAGE, CLOCK, HTML, sync_playwright
from pathlib import Path
import argparse, traceback, hashlib, json
STAGE[8] = 'round'

class Round(Crossing):
    def check(self, condition, message):
        if not condition:
            raise AssertionError((message, self.mode, self.stage, self.s.get('goal'), self.d.get('room'),
                                  self.d.get('x'), self.d.get('y'),self.d.get('near'), self.s.get('petMenu')))

    def buddy(self, name):
        self.check(self.s['growth']['companion']==name, 'Wrong buddy')
        self.tap('c',10)
        self.check(self.s['petMenu']['id']==name,'Pets page')
        self.shot(name)
        self.tap('s')
        self.tap('r')
        self.check(self.s['petMenu']['mode']=='browse','Premature evolution')
        self.tap('w')
        self.wait(16)
        self.shot(name+'-play')
        pattern=self.s['petMenu']['pattern']
        self.wait(74)
        self.check(self.s['petMenu']['mode']=='copy','No copy round')
        self.tap('s' if pattern[0]!='S' else 'w')
        self.check(self.s['petMenu']['cursor']==0,'Bad move rewarded')
        for button in pattern:self.tap(button,4)
        self.check(self.s['growth']['pets'][name]['games']==1,'Play reward')
        if self.opts.evolve:
            self.tap('w')
            self.wait(80)
            for button in self.s['petMenu']['pattern']:self.tap(button,3)
            self.tap('r')
            self.check(self.s['petMenu']['mode']=='evolve','No preview')
            self.shot(name+'-evolve')
            self.tap('x')
            self.check(not self.s['growth']['pets'][name]['evolved'],'Cancel failed')
            self.press('r','e')
            self.wait(25)
            self.shot(name+'-form')
            self.check(self.s['growth']['pets'][name]['evolved'],'No evolution')
            self.tap('e')
            self.shot(name+'-evolved')
        self.tap('x')

    def mail(self,*via):
        room=self.d['room']
        self.tap('q')
        self.check(self.d['goal']=='find','Lost mail point')
        self.use('find',*via)
        coins=self.s['growth']['coins']
        self.check('find_'+room in self.s['growth']['grants'],'Lost mail not paid')
        self.tap('q')
        self.check(self.d['goal']!='find' and self.s['growth']['coins']==coins,'Duplicate mail')

    def battle(self,slot,heroes,pet):
        self.go(slot)
        self.wait(4)
        self.shot(slot+'-field')
        self.tap('b',8)
        self.check(self.s['tab']==4, 'Study unavailable')
        self.shot(slot+'-guide')
        self.press('b','e')
        self.check(self.d['heroes']==heroes,'Unexpected fighters')
        if pet:
            self.check(self.d['pet']['id']==self.s['growth']['companion'],'Wrong default')
            self.shot(slot+'-battle')
            self.press('Digit6','x')
            self.check(not self.d['summon']['used'],'Cancel spent charge')
            self.tap('Digit6')
            for _ in range(6):
                if self.d['summon']['choice']==pet:break
                self.tap('d')
            self.check(self.mode=='summon' and self.d['summon']['choice']==pet,'Missing selection')
            self.shot(slot+'-picker')
            self.tap('e',17)
            self.check(self.d['pet']['id']==pet and self.d['summon']['used'],'No summon')
            self.shot(slot+'-summon')
            self.wait(400,['win','command','loss'])
        else:self.check(not self.d.get('pet'),'Unexpected pet')
        for _ in range(45):
            if self.mode=='win':break
            self.check(self.mode=='command','Missing command')
            self.tap()
            if self.mode=='target':self.tap()
            self.wait(400,['win','command','loss'])
        self.check(self.mode=='win','Could not win '+slot)
        self.wait(29)
        self.shot(slot+'-win')
        self.battles[slot]=dict(hp=self.d['party'],commands=self.d['commands'],pet=self.d['pet'])
        self.tap()
        self.dialogue()
        self.check(self.mode=='walk' and slot in self.s['growth']['clears'],'No victory receipt')

    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady',polling=40)
        self.wait(4)
        self.check(self.s['titleMenu']=={'options':['Start','Continue','Options'],'selected':'Start','lastJourney':0},'Fresh title')
        self.shot('title')
        self.press('w','e')
        self.check(self.s['tab']==5,'Options did not open')
        self.shot('options')
        self.press('d','a','x','s','c','d','w')
        self.check(self.s.get('chapterSelect')==8,'Cannot select chapter')
        self.shot('book')
        self.press('x','c','d','w','e')
        self.enter('round')
        self.wait(24)
        self.shot('opening')
        self.dialogue()
        self.check(self.s['growth']['voyage']==8 and self.s['slot']==8,'Wrong slot')
        self.press('k','Tab','Digit2','Tab')
        self.check(self.s['book']['hero']==2,'Missing Pip')
        self.shot('solo-gear')
        self.press('Digit3','k')
        if self.opts.all:
            self.use('desk')
            self.use('dew')
            self.buddy('dew')
            self.go((1002,537))
        self.use('gate',(690,549),(541,501))
        if self.opts.all:
            self.shot('cutting')
            self.use('nib')
            self.buddy('nib')
            self.mail((824,523))
            self.use('east',(551,558),(825,610))
            self.mail((619,518),(794,535))
            self.use('gate',(850,526),(541,501))
            self.battle('voyageWild10',['pip'],'nib')
            self.restore()
        self.use('cabin',(586,515))
        if self.opts.all:self.use('bag',(620,445))
        self.use('lamp',(802,422),(1335,455))
        self.use('lever',(815,435))
        self.check(self.d.get('lock')=='signal','Signal missing')
        self.shot('signals')
        self.press('d','e','a','e','x')
        if self.opts.all:self.restore()
        self.use('lever')
        self.check(self.d['work']==[0],'Signal progress lost')
        self.press('d','e','d','e')
        self.dialogue()
        self.use('tunnel',(712,403))
        self.shot('lane')
        if self.opts.all:
            self.use('sprig',(777,639))
            self.buddy('sprig')
            self.use('purl',(887,630))
            self.buddy('purl')
            self.use('lantern')
        self.use('door')
        if self.opts.all:self.mail()
        self.use('clock',(529,482))
        self.use('door',(545,459))
        self.check(self.d.get('lock')=='stamp','Postmark missing')
        self.press('e','a','s')
        self.shot('stamp')
        self.press('s','e')
        self.dialogue()
        if not self.opts.reduced:
            self.check(self.mode=='cinema','Missed the film')
            if self.opts.alternate:
                self.tap('x')
            else:
                for sec,frame in [(2,'pip'),(3.1,'slot'),(5,'venn'),(8,'door'),(10,'answer')]:
                    self.wait(max(1,round((sec-self.s['film']['time'])*20)))
                    self.shot('film-'+frame)
                self.wait(42)
        self.shot('reunited')
        self.dialogue()
        self.check(self.s['growth']['reunited'],'Venn never got the letter')
        self.press('k','Tab')
        self.check(self.s['book']['hero']==0,'Venn inaccessible')
        self.press('Tab','k')
        if self.opts.all:
            self.mail((679,658))
            self.use('kettle')
            self.use('cinder')
            self.buddy('cinder')
        self.use('bench')
        self.use('supper')
        self.use('street',(846,707))
        self.check(self.progress['scarf']==self.opts.alternate,'Message for Dad missing')
        self.restore()
        self.use('clock',(567,477))
        self.wait(39)
        self.shot('station')
        if self.opts.all:
            self.use('loft',(553,663))
            self.buddy('loft')
            self.mail()
            self.press('c','a','e','x')
            self.check(self.s['growth']['companion']=='purl','Switch failed')
            self.restore()
        if self.opts.alternate:
            self.use('bell',(513,586),(322,466))
            self.use('parcel',(821,482))
            self.use('box',(1366,647))
            self.shot('returns')
            self.press('d','e')
            self.dialogue()
            self.check(self.progress['prepared'] and 'postmaster' not in self.s['growth']['clears'],'Preparation failed')
            self.battle('postmaster',['pip','venn'],'cinder' if self.s['growth']['companion'] else None)
        else:
            self.battle('voyageWild11',['pip','venn'],'cinder')
            self.press('c','d','e','x')
            self.battle('postmaster',['pip','venn'],'loft')
        if self.opts.all:
            prior=self.s['growth']
            self.use('practice',(1152,614),(603,528),(305,474))
            if self.opts.alternate:self.check(self.mode=='walk','Could not decline practice')
            else:
                self.check(self.mode=='command','Missing sparring session')
                self.press('Digit6','d','e')
                for _ in range(45):
                    self.wait(400,['win','command','loss'])
                    if self.mode=='win':break
                    self.check(self.mode=='command','Lost the practice session')
                    self.tap()
                    if self.mode=='target':self.tap()
                self.check(self.mode=='win','Could not win practice')
                self.wait(28)
                self.tap()
                self.check(self.s['growth']==prior,'Practice changed rewards')
            self.use('station')
        else:self.use('station',(1106,519),(611,527))
        self.use('train')
        self.check(self.mode=='complete' and self.progress['reply'],'Ending missing')
        self.shot('ending')
        self.restore()
        self.check(self.mode=='complete','Ending restore')
        self.tap('r')
        self.check(self.mode=='walk' and self.d['room']=='platform','Revisit failed')
        p=self.s['growth']
        if self.opts.all:
            self.check(len(p['pets'])==6 and all(t['games'] and t['evolved']==self.opts.evolve for t in p['pets'].values()),'Pet bonding lost')
            self.check(sum(k.startswith('find_') for k in p['grants'])==5,'Lost mail count')
        self.check(all(not self.journal(n) for n in range(1,8)),'Other slot touched')
        self.press('h','r')
        self.enter('title')
        self.check(self.s['titleMenu']['selected']=='Continue' and self.s['titleMenu']['lastJourney']==8,'Wrong default')
        self.shot('continue')
        self.press('w','c','d','w','e')
        self.check(self.mode=='choice' and self.s['selection']==0,'Missing Resume choice')
        self.press('d','e')
        self.check(self.mode=='choice' and self.s['selection']==0,'No overwrite protection')
        self.tap('e')
        self.check(self.s['chapterSelect']==8,'Lost the bookmark')
        self.press('x','s','e')
        self.enter('round')
        self.check(self.s['slot']==8 and self.s['growth']==p and self.progress['completed'],'Continue mismatch')
        return dict(slot=self.s['slot'],pets=p['pets'],coins=p['coins'],fights=self.battles,
                    reloads=self.reloads,visits=self.visits,grants=p['grants'],ending=True)

def main():
    arg=argparse.ArgumentParser()
    arg.add_argument('--out',type=Path,required=True)
    arg.add_argument('--html',type=Path,default=HTML)
    arg.add_argument('--browsers',nargs='+',default=['chromium'])
    arg.add_argument('--evolve',action='store_true')
    arg.add_argument('--shots',action='store_true')
    arg.add_argument('--alternate',action='store_true')
    arg.add_argument('--reduced',action='store_true')
    arg.add_argument('--no-pets',action='store_true')
    opts=arg.parse_args()
    opts.chapter=8
    opts.all=not opts.no_pets
    opts.paced=False
    if opts.no_pets:opts.alternate=True
    opts.out.mkdir(exist_ok=True,parents=True)
    report=dict(sha256=hashlib.sha256(opts.html.read_bytes()).hexdigest(),alternate=opts.alternate,tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            result=dict(browser=name,errors=[],passed=False)
            browser=getattr(pw,name).launch(args=['--disable-audio-output'] if name=='chromium' else [])
            page=browser.new_page(viewport=dict(width=960,height=540),reduced_motion='reduce' if opts.reduced else 'no-preference')
            page.on('pageerror',lambda e:result['errors'].append(str(e)))
            page.on('request',lambda r:result['errors'].append(r.url[:100]) if r.url.startswith('http') else None)
            page.add_init_script(CLOCK)
            try:
                driver=Round(page,opts,opts.out if opts.shots and name==opts.browsers[0] else None)
                result.update(driver.play())
                result['passed']=not result['errors']
            except Exception:
                result['errors'].append(traceback.format_exc())
                page.screenshot(path=opts.out/(name+'-failure.png'))
            finally:
                browser.close()
            print(name,result['passed'],*result['errors'],flush=True)
            report['tests'].append(result)
            (opts.out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    if not all(r['passed'] for r in report['tests']):sys.exit(1)

if __name__=='__main__':main()
