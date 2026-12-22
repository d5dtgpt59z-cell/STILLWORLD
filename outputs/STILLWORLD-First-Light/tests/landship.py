"""Walk every station on the mobile post office and reopen a real deck save."""
import argparse, hashlib, json, sys
from pathlib import Path
sys.dont_write_bytecode=True
from overland import Overland, CLOCK, HTML, sync_playwright

class Deck(Overland):
    def station(self, number):
        self.wait(2)
        self.check(self.travel['deck']['station']==number, 'Station '+str(number))
        self.tap()
        self.record(['bunks','chart','gear','mail','exit'][number])

    def expect_default_world(self):
        self.check(self.travel.get('mode')=='foot','Missing default tileset world')
        self.record('default-world')

    def west(self):
        self.title()
        self.start_story()
        self.film('ridge', [])
        for _ in range(75):
            if self.stage!='ridge' or self.s['transition']:
                break
            self.tap('e',3)
        self.enter('coast')
        self.expect_default_world()
        self.tap('Tab')
        self.dialogue()
        self.tap('v')
        self.hold('a',10)
        before=self.d['x'],self.d['y']
        self.record('road')
        self.tap('z')
        self.check(self.travel.get('cabin'),'Cannot board from a local road')
        self.tap('z')
        self.check(not self.travel and self.d['mounted'] and (self.d['x'],self.d['y'])==before,'Local return')
        self.tap('Tab')
        self.check(self.travel.get('mode')=='mount','Landship missing on the survey')
        for _ in range(60):
            if self.travel.get('near')=='bay':break
            self.hold('a',1)
        self.check(self.travel.get('near')=='bay','Bay approach')
        self.tap()
        self.dialogue()
        self.enter('bay')
        self.dialogue()
        self.check(self.s['flags'].get('coastStop') and self.d['target']=='pip','Missing orchard exchange')
        self.record('arrival')

    def walk_deck(self):
        self.depart(3,'sound')
        origin=self.position()
        self.record('east-pier')
        self.tap('v')
        self.expect('mount')
        self.tap('z')
        self.check(self.travel['cabin'],'Did not board')
        self.hold('w',14)
        self.hold('a',40)
        self.station(0)
        self.check(self.mode=='dialogue' and self.s['flags'].get('rested'),'No rest')
        self.dialogue()
        self.hold('d',27)
        self.station(1)
        self.check(self.travel['atlas'],'Missing map')
        self.tap('y')
        self.hold('d',26)
        self.station(2)
        self.check(self.mode=='paused' and self.s['book']['mode']=='gear','Gear menu')
        self.tap('h')
        self.hold('d',27)
        self.station(3)
        # Mail now has a browsable album. The deck must stay still.
        def paper():
            return self.page.evaluate('''()=>{const c=document.createElement("canvas");
                c.width=540;c.height=140;c.getContext("2d").drawImage(document.getElementById("view"),-210,-206);
                return c.toDataURL()}''')
        first=paper()
        pos=self.travel['deck']
        self.tap('a')
        self.check(self.travel['deck']==pos and paper()!=first,'Previous letter did not open')
        self.tap('d')
        self.check(paper()==first,'Next did not return to same letter')
        self.tap('x')
        d=self.travel['deck']
        self.resume('mount')
        self.check(self.travel['cabin'] and self.travel['deck']==d and self.s['flags']['rested'],'Cabin continue')
        self.hold('a',40)
        self.hold('s',20)
        self.station(4)
        self.check(not self.travel['cabin'] and self.position()==origin,'Parked position')
        self.tap('v')
        # Walk from the town onto both arms of the pier to board at its tip.
        self.hold('s',2)
        self.hold('d',16)
        self.hold('s',6)
        self.check(self.travel['nearAction']=='Board the packet','Could not walk to the pier tip')
        self.record('boarding')
        self.tap()
        self.expect('boat')
        self.tap('b')
        self.expect('foot')
        self.return_home('Tab')

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--html',type=Path,default=HTML)
    ap.set_defaults(paced=None,alternate=False,bypass=True)
    opts=ap.parse_args()
    opts.out.mkdir(exist_ok=True,parents=True)
    report={'sha256':hashlib.sha256(opts.html.read_bytes()).hexdigest(),'route':{},'errors':[]}
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--disable-audio-output'])
        page=b.new_page(viewport={'width':960,'height':540})
        page.add_init_script(CLOCK)
        page.on('pageerror',lambda e:report['errors'].append(str(e)))
        test=Deck(page,opts,opts.out)
        test.report=report
        try:
            test.west()
            test.walk_deck()
            assert not report['errors'],report['errors']
        except Exception:
            test.record('failure')
            raise
        finally:
            b.close()
    (opts.out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    print('PASS',list(report['route']))
if __name__=='__main__':main()
