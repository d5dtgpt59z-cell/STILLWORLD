"""Test all preview entries with visible patrols, chests, discoveries and return trips.
FIELD_CHAPTERS=2 python3 -B tests/field-preview.py --html FieldPreview.html --shots --out ../review/fields
"""
import os,sys
sys.dont_write_bytecode=True
from campaign import FirstRoad
from finish import run
from fields import walk
from journey import win_battle

class Tour(FirstRoad):
    def restore(self):
        before=self.d
        self.page.reload(timeout=110000)
        self.page.wait_for_function('!!window.sliceReady',polling=50,timeout=90000)
        self.wait(4)
        self.check(self.s['titleMenu']['selected']=='Continue','No preview save')
        self.tap()
        self.enter(self.chapter_stage)
        self.check(all(before[k]==self.d[k] for k in ('x','y','under','progress')),'Changed field after reload')
        self.reloads+=1

    def excursion(self,n,field):
        tag=f'field-{n:02}-'
        self.tap('y',4)
        self.shot(tag+'plan')
        self.check(self.s['mapView']=='local','Missing local chart')
        self.tap('Tab',2)
        self.check(self.s['mapView']=='world','Missing world atlas')
        self.tap('Tab',2)
        self.check(self.s['mapView']=='local','Local chart lost')
        self.tap('h')
        pos='start'
        def visit(point):
            nonlocal pos
            walk(self,field,pos,point)
            pos=point
        visit('find')
        if n==2:
            self.check(self.d.get('under'),'Walked on the bridge instead of under it')
        self.wait(6)
        self.shot(tag+'trace')
        self.tap()
        self.dialogue()
        self.check(self.d['progress']['field'].get('found'),'Missing discovery')
        if n==2:self.restore()
        if 2<=n<=15:
            for stop in ('chest','coins'):
                visit(stop)
                self.tap()
                after=self.s['growth']
                self.tap()
                self.check(after==self.s['growth'],'Repeatable treasure')
            visit('patrol')
            self.wait(9)
            self.shot(tag+'patrol')
            self.tap('b',3)
            self.check(self.s['tab']==4,'Missing study')
            self.tap('h')
            old=self.s['growth']
            self.tap()
            win_battle(self,'deep'+str(n))
            self.shot(tag+'result')
            self.tap()
            self.check(self.mode=='walk' and not self.d.get('monsters'),'Patrol still present')
            self.check(self.s['growth']['xp']==old['xp'] and self.s['growth']['coins']>old['coins'],'Patrol payout')
            visit('exit')
            self.tap()
            self.check(self.d.get('field')==n,'Escaped without mechanism')
        visit('lever')
        self.tap()
        self.check(self.d['progress']['field'].get('link'),'No link')
        self.tap(ticks=18)
        self.shot(tag+'shortcut')
        self.wait(26)
        self.check(self.d.get('near')=='landing','Shortcut failed')
        self.tap(ticks=43)
        self.check(self.d.get('near')=='lever','Reverse shortcut failed')
        self.tap('y',3)
        self.shot(tag+'explored')
        self.tap('j',4)
        self.shot(tag+'journal')
        self.tap('h')
        if n in (1,2,8,16):self.restore()
        return pos

    def play(self):
        main='magnusoft.stillworld.minute.1'
        self.page.add_init_script("if(location.protocol==='file:'&&!localStorage.getItem('"+main+"'))localStorage.setItem('"+main+"','campaign-sentinel')")
        chapters=list(map(int,os.environ.get('FIELD_CHAPTERS',','.join(map(str,range(1,17)))).split(',')))
        self.reloads=0
        for n in chapters:
            self.page.goto('about:blank')
            self.page.goto(self.opts.html.resolve().as_uri()+('#'+str(n) if n!=2 else ''),timeout=110000)
            self.page.wait_for_function('!!window.sliceReady',polling=50,timeout=90000)
            self.wait(4)
            self.check(self.s['titleMenu']['selected']=='Start','Preview inherited a save')
            self.tap()
            self.wait(28)
            self.check(self.d.get('field')==n,'Wrong map')
            self.chapter_stage=self.stage
            goal=self.page.evaluate('n=>FieldPassages[n][1]',n)
            self.dialogue()
            self.check(self.d.get('room')==goal,'Wrong arrival')
            self.wait(10)
            self.tap('y',2)
            self.check(self.s['mapView']=='local','Arrival has no chart')
            self.shot(f'field-{n:02}-destination')
            self.tap('h')
            self.tap('x')
            self.check(self.d.get('field')==n and self.d.get('near')=='exit','Wrong return')
            self.tap()
            self.wait(10)
            self.check(self.d.get('room')==goal,'Bad re-entry')
            self.check(self.page.evaluate('k=>localStorage.getItem(k)',main)=='campaign-sentinel','Campaign save changed')
            print('Verified',n,goal,flush=True)
        return dict(chapters=chapters,separate=True,reloads=self.reloads,wins=len(self.victories))

if __name__=='__main__':run(Tour)
