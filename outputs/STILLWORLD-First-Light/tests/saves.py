"""Exercise real saves and settings through keyboard input and reloads.

Run from the chapter folder with Python, Playwright and its browser engines.
  python3 tests/saves.py --out ../../review/saves --browsers chromium webkit firefox

Each browser gets an isolated nonpersistent context. Only the game writes saves.
The test uses the same frame clock and keyboard driver as run.py.
"""
import argparse
import hashlib
import json
import sys
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from playwright.sync_api import sync_playwright
from run import HTML, CLOCK, Walk


class Checkpoints(Walk):
    def __init__(self, page, opts, shots, log):
        super().__init__(page, opts, shots)
        self.log = log

    def passed(self, message):
        self.log.append(message)
        print('  PASS', message, flush=True)

    def load(self, reload=False):
        if reload:
            self.page.reload()
        else:
            self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=50, timeout=30000)
        self.wait(2)
        self.enter('title')

    def preference_check(self):
        self.check(self.s['zoom'] == 2 and self.s['mute'] and self.s['timing']=='active',
                   'View, mute or timing preference did not persist')

    def request_new_game(self):
        self.check(self.s['titleMenu']['selected'] == 'Continue' and
                   self.s['titleMenu']['lastJourney'] == 1, 'Main journey not selected')
        self.tap('w')
        self.check(self.s['titleMenu']['selected'] == 'Start', 'Cannot reach Start')
        self.tap()
        self.check(self.mode == 'choice' and self.s['selection'] == 0,
                   'Overwrite did not require separate confirmation with Cancel selected')

    def return_to(self, stage, reload=False, cancel_new=False):
        before = self.s['flags']
        if reload:
            self.load(True)
        else:
            self.tap('h')
            self.tap('r')
            self.enter('title')
        self.check(self.s['checkpoint']==stage, 'Checkpoint lost on title screen')
        self.preference_check()
        if cancel_new:
            self.request_new_game()
            self.shot('cancel-new')
            self.tap()
            self.check(self.mode=='title' and self.s['chapterSelect'] is None and self.s['checkpoint']==stage,
                       'Cancel replaced the checkpoint')
        self.check(self.s['titleMenu']['selected']=='Continue', 'Could not resume at title')
        self.tap()
        self.enter(stage)
        self.preference_check()
        self.check(self.s['flags']==before, 'Flags changed on resume')

    def test(self):
        self.load()
        self.check(self.s['checkpoint'] is None and self.s['zoom']==1 and
                   not self.s['mute'] and self.s['timing']=='wait','Unexpected fresh title')
        self.tap('m')
        self.tap('Equal')
        self.tap('t')
        self.preference_check()
        self.start_story()
        self.check(self.s['checkpoint']=='ridge','First checkpoint not created')
        self.passed('Fresh title, preferences and first checkpoint')
        self.check(self.mode=='cinema','Opening did not play')
        self.tap('h')
        t0=self.s['film']['time']
        self.wait(15)
        self.check(self.s['film']['time']==t0,'Film did not pause')
        self.tap('h')
        self.tap('x')
        self.check(self.mode=='ridge' and self.d['id']=='stranger','Opening skip missed the stranger')
        self.passed('Cutscene pause, resume and skip')
        for _ in range(75):
            if self.stage!='ridge' or self.s.get('transition'):
                break
            self.tap('e',3)
        self.road('coast')
        self.enter('bay')
        self.dialogue()
        self.check(self.mode=='town','Town input unavailable')
        start=(self.d['x'],self.d['y'])
        self.page.mouse.click(430,100)
        self.hold('ArrowUp',10)
        self.check(start==(self.d['x'],self.d['y']), 'Click or arrow moved the hero')
        self.input('down','w')
        self.wait(5)
        self.tap('h')
        frozen=(self.d['x'],self.d['y'],self.s['elapsed'])
        self.check(self.mode=='paused' and self.s['tab']==0,'Journal did not open')
        self.hold('d',18)
        self.tap('y')
        self.check(self.mode=='paused' and self.s['tab']==1,'Map did not open')
        self.shot('world')
        self.tap('j')
        self.check(self.mode=='paused' and self.s['tab']==2,'Notes did not open')
        self.shot('notes')
        self.tap('x')
        self.check(self.mode=='paused' and self.s['tab']==0,'Notes did not close')
        self.check(frozen==(self.d['x'],self.d['y'],self.s['elapsed']),
                   'Walking or clock continued during pause')
        self.tap('Escape',8)
        self.input('up','w')
        self.check(self.mode=='town' and frozen[:2]==(self.d['x'],self.d['y']),
                   'Stuck movement after resume')
        self.passed('Keyboard-only movement, pause, map, notes, release on resume')
        self.walk('w44 a44')
        self.use('pip')
        self.check(self.s['flags'].get('pip') and self.d['target']=='ferry',
                   'Meeting Pip did not unlock the log')
        saved=(self.d['x'],self.d['y'])
        self.walk('d20')
        self.return_to('bay', reload=True, cancel_new=True)
        self.check((self.d['x'],self.d['y'])==saved and self.d['near']=='pip'
                   and self.d['target']=='ferry','Town position or goal did not resume')
        self.shot('bay-resumed')
        self.passed('File reload, stored settings, new game cancellation, position and next objective')
        self.walk('d60 w10 d104')
        self.use('ferry')
        self.walk('a59 s27')
        self.use('boats')
        self.walk('w27 a63 s9 a46')
        self.use('pip')
        self.walk('a29')
        self.use('lighthouse')
        self.enter('tide')
        self.walk('w21')
        self.use('book')
        self.check(self.mode=='dial','Missing clock')
        for _ in range(7):
            self.tap('a')
        self.tap('e',40)
        self.check(self.mode=='explore' and self.d['solved'],'Dial did not resolve')
        self.return_to('tide')
        self.check(self.d['read'] and self.d['solved'] and not self.d['heard']
                   and self.d['minute']==53,'Clock puzzle lost on return from title')
        self.passed('Solved clock restored before the bell')
        self.walk('s1 d53 w23')
        self.check(self.d['near']=='bell','Red rope not within reach')
        self.tap('e',176)
        self.check(self.mode=='cinema','Missing chimes')
        self.tap('x')
        self.check(self.mode=='dialogue' and self.d['page']==0,'Skip lost the clue')
        self.dialogue()
        self.check(self.d['heard'] and self.d['strokes']==6,'Recording not heard')
        self.return_to('tide',reload=True)
        self.check(self.d['heard'] and self.d['strokes']==6 and self.d['solved'],
                   'Recording lost on reload')
        self.shot('tide-resumed')
        self.passed('Recording restored by reload')
        self.walk('s16')
        self.use('stairs')
        self.enter('post')
        self.walk('d33')
        self.use('pip')
        self.check(self.s['flags'].get('joined') and self.s['flags'].get('taken'),
                   'Letter decision missing')
        self.return_to('post',reload=True)
        self.check(self.d['target']=='exit' and self.d['near']!='pip',
                   'Courier remained at the sorting shed after joining')
        self.passed('Letter choice and Pip’s recruitment persisted')
        self.walk('d44 s68')
        self.use('exit')
        self.enter('east')
        monsters=self.s['monsters']
        self.check(monsters,'No visible road encounters')
        self.return_to('east',reload=True)
        self.check(monsters==self.s['monsters'],'Road encounters changed on reload')
        self.passed('Road encounters preserved on reload')
        self.tap('h')
        self.tap('r')
        self.enter('title')
        self.request_new_game()
        self.tap('d')
        self.tap()
        self.enter('ridge')
        self.check(self.s['checkpoint']=='ridge' and not self.s['flags'],
                   'New game kept old story flags')
        self.preference_check()
        self.passed('Explicit new game resets story and preserves preferences')


def verify(engine,opts):
    browser=engine.launch()
    folder=opts.out/engine.name
    folder.mkdir(exist_ok=True,parents=True)
    page=browser.new_page(viewport={'width':960,'height':540})
    log,errors=[],[]
    result=dict(browser=engine.name,version=browser.version,checks=log,errors=errors,passed=False)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('request',lambda req:errors.append('External request '+req.url[:120])
            if req.url.startswith('http') else None)
    page.add_init_script(CLOCK)
    try:
        Checkpoints(page,opts,folder,log).test()
        result['passed']=not errors
    except Exception:
        errors.append(traceback.format_exc())
        print(errors[-1],flush=True)
        page.screenshot(path=folder/'failure.png')
    finally:
        browser.close()
    return result


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html',type=Path,default=HTML)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--browsers',nargs='+',default=['chromium'],choices=['chromium','webkit','firefox'])
    opts=parser.parse_args()
    opts.alternate=True
    opts.paced=None
    opts.wild=False
    report=dict(htmlHash=hashlib.sha256(opts.html.read_bytes()).hexdigest(),tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            print(name,flush=True)
            report['tests'].append(verify(getattr(pw,name),opts))
            (opts.out/'report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    if not all(test['passed'] for test in report['tests']):
        raise SystemExit(1)
