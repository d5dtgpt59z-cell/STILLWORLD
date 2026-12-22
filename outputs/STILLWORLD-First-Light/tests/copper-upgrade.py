"""Check one real pre-Copperworks journey at four points across an update.

STILLWORLD_PREVIOUS=/path/to/old.html python3 -B tests/copper-upgrade.py \
  --html /path/to/new.html --out ../review/copper-upgrade --clip-display

Each check gets a fresh Playwright profile and only the exact saved bytes
from the old game. The two standalone files run at the same temporary path.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import traceback
from unittest.mock import patch
sys.dont_write_bytecode=True
import run
from campaign import FirstRoad
from journey import win_battle
from lantern import Lantern

KEY='magnusoft.stillworld.minute.1'
STAGES='title ridge coast bay tide post east bridge register north works mine wire end'.split()

def digest(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source,'sha256').hexdigest()

def journal(page):
    return page.evaluate('k=>localStorage.getItem(k)',KEY)

class OldRoad(FirstRoad):
    def copperworks(self):
        # The old lift opens directly into Slagback's approach.
        pass

    def capture(self,label):
        raw=journal(self.page)
        snap=json.loads(raw)
        self.check(snap['stage']==self.stage and snap['growth']==self.s['growth']
                   and snap['flags']==self.s['flags'],'Unsaved '+label)
        self.check('copper' not in snap and 'stoker' not in snap['growth']['clears'],'Expected an earlier edition')
        self.records[label]=raw

    def use(self,name):
        if name=='lift':
            self.check(self.s['flags']['brake'] and self.d['near']=='lift','Brake not released')
            # Spend training, equip the Brass wheel and checkpoint at the gate.
            for key in ['k','e','Tab','e','Tab','e','Tab','w','e','w','e','k']:
                self.tap(key)
            g=self.s['growth']
            self.check(g['skills']==[1,1,1] and g['bag'][g['gear'][0]]==6,'Missing equipped wheel')
            self.capture('works')
        super().use(name)

    def wait(self,ticks=1,stop=()):
        super().wait(ticks,stop)
        if self.stage=='mine' and not self.s['transition']:
            if self.mode=='field' and 'mine' not in self.records:
                self.check(not self.d['field']['cleared'] and self.s['flags']['mineIntro'],'Missing approach')
                self.capture('mine')
            if self.mode=='win' and 'paid' not in self.records:
                self.check(self.d['reward']['xp']==55 and self.s['flags']['mineWon'],'No lift reward')
                self.capture('paid')

    def collect(self):
        self.records={}
        with patch.object(run,'STAGES',STAGES):
            self.play()
        self.check(self.s['growth']['xp']==199,'Prior Chapter I changed')
        trip=Lantern(self.page,self.opts,None)
        trip.tap()
        trip.enter('bough')
        trip.dialogue()
        trip.use('morrow',(747,664))
        if trip.s['book']:trip.tap('k')
        trip.press('k','Digit3','e','Digit1','d','e','k')
        trip.wait(8)
        trip.check(trip.s['growth']['lineup']==[3,1,2] and trip.s['growth']['skills'][3]&2,
                   'Morrow did not take the lead')
        self.records['bough']=journal(self.page)
        trip.check(json.loads(self.records['bough'])['grove']==trip.d['progress'],'Chapter II position unsaved')
        assert list(self.records)==['works','mine','paid','bough']
        return self.records

class Checkpoint(run.Walk):
    def resume(self,label,raw):
        snap=json.loads(raw)
        expected=snap['growth']
        self.wait(2)
        self.check(self.stage=='title' and self.s['titleMenu']['selected']=='Continue'
                   and self.s['chapterSelect'] is None,'Missing Continue')
        self.tap()
        self.enter(snap['stage'])
        saved=json.loads(journal(self.page))
        for k in ('stage','flags','growth','seed','tide','pos','grove'):
            self.check(saved.get(k)==snap.get(k),'Changed '+label+' '+k)
        self.check(self.s['slot']==1 and not self.s['quick'] and self.s['growth']==expected
                   and self.s['flags']==snap['flags'],'Wrong party or journal')
        self.shot(label+'-resume')
        if label=='works':
            self.check(self.mode=='town' and self.d['near']=='lift','Cannot enter the tunnel')
            self.tap()
            self.enter('copper')
            self.check(self.mode=='dialogue','Missing Copperworks opening')
            self.dialogue()
            self.check(self.mode=='walk' and self.s['growth']==expected,'Cannot walk into Copperworks')
            self.check(self.d['room']=='cwHall' and self.d['goal']=='pumpDoor','Wrong Copperworks entrance')
            arrival=json.loads(journal(self.page))
            self.check(arrival['stage']=='copper' and arrival['copper']==self.d['progress']
                       and arrival['growth']==expected,'Tunnel entry not saved')
        elif label=='bough':
            self.check(self.mode=='walk' and self.d['progress']==snap['grove'],'Lost Underbough progress')
            self.tap('k')
            self.check(self.s['book'],'Cannot inspect the party')
            self.tap('k')
            self.check(self.mode=='walk' and self.s['growth']==expected,'Party changed in Chapter II')
        else:
            self.check(self.mode=='field' and self.d['field']['cleared']==(label=='paid'),'Lift state changed')
            if label=='mine':
                self.walk('d27 w9')
                self.hold('w',27)
                win_battle(self,'mine')
                paid=self.s['growth']
                self.check(paid['coins']==expected['coins']+60 and paid['xp']==expected['xp']+55
                           and paid['bag']==expected['bag']+[7],'Incorrect lift award')
                expected=paid
                self.tap()
            self.check(self.d['field']['cleared'] and not self.d['field']['encounter'],'Lift still blocked')
            self.walk('w28 a25 w11')
            self.enter('wire')
            self.check(self.s['growth']==expected and self.s['growth']['xp']==145,'Lift paid twice')
        self.check(self.page.evaluate('k=>!localStorage.getItem(k+".grove")',KEY),'Touched shortcut')
        self.shot(label+'-after')
        return dict(resumed=snap['stage'],continued=self.stage,mode=self.mode,room=self.d.get('room'),xp=self.s['growth']['xp'],
                    coins=self.s['growth']['coins'],gear=self.s['growth']['gear'],lineup=self.s['growth'].get('lineup'))

def open_game(browser,path,opts,row,label,raw=None):
    context=browser.new_context(viewport=dict(width=960,height=540))
    page=context.new_page()
    page.on('pageerror',lambda e:row['errors'].append(label+': '+str(e)))
    page.on('request',lambda r:row['errors'].append(r.url[:160]) if r.url.startswith('http') else None)
    page.add_init_script(run.CLOCK)
    if raw:
        page.add_init_script('if(!localStorage.getItem('+json.dumps(KEY)+'))localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+')')
    if opts.clip_display:
        page.add_init_script('''addEventListener("DOMContentLoaded",()=>{
            document.querySelector("#view").getContext("2d").clip(new Path2D("M0 0H1V1H0Z"))
        },{once:true})''')
    try:
        page.goto(path.resolve().as_uri(),timeout=100000)
        page.wait_for_function('!!window.sliceReady',polling=50,timeout=90000)
        if raw is None:return OldRoad(page,opts,None).collect()
        return Checkpoint(page,opts,opts.out if opts.shots else None).resume(label,raw)
    except Exception:
        if not opts.clip_display:
            try:page.screenshot(path=opts.out/(label+'-failure.png'),timeout=5000)
            except Exception:pass
        raise
    finally:context.close()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--html',type=Path,default=run.HTML)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--previous',type=Path,default=os.environ.get('STILLWORLD_PREVIOUS'),required='STILLWORLD_PREVIOUS' not in os.environ)
    p.add_argument('--browsers',nargs='+',choices=['chromium','firefox','webkit'],default=['chromium'])
    p.add_argument('--alternate',action='store_true')
    p.add_argument('--capture-only',action='store_true',help='Check only the previous release')
    display=p.add_mutually_exclusive_group()
    display.add_argument('--clip-display',action='store_true')
    display.add_argument('--shots',action='store_true')
    p.set_defaults(paced=None,all=False,wild=False)
    opts=p.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    previous=digest(opts.previous)
    report=dict(sha256=None if opts.capture_only else digest(opts.html),tests=[])
    with run.sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
        game=Path(tmp)/'STILLWORLD-First-Light.html'
        for engine in opts.browsers:
            row=dict(browser=engine,errors=[],passed=False,previous=previous,clippedDisplay=opts.clip_display,
                     captureOnly=opts.capture_only,checkpoints={})
            browser=getattr(pw,engine).launch()
            try:
                shutil.copyfile(opts.previous,game)
                records=open_game(browser,game,opts,row,'previous')
                row['captured']=list(records)
                if not opts.capture_only:
                    # Source mode uses the original index to retain relative paths.
                    if opts.html.name=='index.html':current=opts.html
                    else:
                        shutil.copyfile(opts.html,game)
                        current=game
                    for label,raw in records.items():
                        print('Checking',label,flush=True)
                        row['checkpoints'][label]=open_game(browser,current,opts,row,label,raw)
                row['passed']=not row['errors']
            except Exception:row['errors'].append(traceback.format_exc())
            finally:browser.close()
            report['tests'].append(row)
            (opts.out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
            print(engine,row['passed'],*row['errors'][:3],flush=True)
    if not all(row['passed'] for row in report['tests']):raise SystemExit(1)

if __name__=='__main__':main()
