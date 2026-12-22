"""Walk the chapter with real keyboard events. The driver never edits game state.

  python3 tests/run.py --out ../../review
  python3 tests/run.py --out ../../wild --wild
  python3 tests/run.py --out ../../paced --wild --paced 160 --no-shots
  python3 tests/run.py --out ../../left-approach --bypass --alternate --browsers chromium webkit firefox
  python3 tests/record.py --route ../../review/route.json --out ../../review/gameplay.mp4

The standalone HTML is the default. Use --html index.html for the source build.
Route time counts 50 ms for each animation tick, including any pauses. Fast
dialogue advance is the default. --paced WPM instead models a known route,
reading each dialogue page at WPM (whitespace-separated words, minimum 0.7 s)
plus 0.25 s to confirm. Allow 1.25 s per Wait command and 0.7 s per puzzle
input. Round up to whole ticks, including existing screenshot holds in these
budgets. Movement, animations and battles still run normally. This includes
the title and ending holds and scripted checks, with no allowance for getting
lost, solving a puzzle from scratch or retries. Paced runs fix the road seed
to 1 at the browser random source so the same animal appears every run.
The first successful browser supplies route.json for the optional video tool.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import traceback

from playwright.sync_api import sync_playwright

HTML = Path(__file__).resolve().parents[1].with_suffix('.html')
STAGES = 'title ridge coast bay tide post east bridge register north works copper mine wire end'.split()
BAY = 'w49 a44 !pip d60 w10 d104 !ferry a59 s27 !boats w27 a63 s9 a46 !pip a29 !lighthouse'
POST = 'd33 !pip d44 s68 !exit'
WORKS = ('w19 a60 !supper d115 w10 !cart d32 w10 !forge s11 a54 w26 a16 !wheel '
         's14 a38 w22 !mill s22 d55 w9 d24 w13 !lift')
# Same animation clock as record.py at 20 fps. No extra frames between inputs.
CLOCK = """(() => {
  let id=0, frame=0, age=0, last;
  const callbacks=new Map();
  window.requestAnimationFrame=fn=>(callbacks.set(++id,fn), id);
  window.cancelAnimationFrame=id=>callbacks.delete(id);
  window.__walkSlice=([count,stop,paced])=>{
    let n=0,s;
    while(n<count){
      if(!callbacks.size)throw Error('Missing animation frame '+(frame+1));
      const now=++frame*50;
      for(const [key,fn] of [...callbacks])if(callbacks.delete(key))fn(now);
      n++;
      if(stop.length||paced){
        s=window.sliceState();
        if(paced){
          if(!last || last.stage!==s.stage || last.mode!==s.mode ||
             last.transition!==s.transition || last.line!==s.line ||
             last.detail?.id!==s.detail?.id)age=0;
          age++;last=s;
        }
        if(stop.includes(s.mode)||stop.includes('contact')&&s.encounter)break;
        if(stop.includes('wild') && s.wildNear && !['stop','end'].includes(s.detail?.near))break;
      }
    }
    return [n,s||window.sliceState(),age];
  };
})()"""


class Walk:
    def __init__(self, page, opts, shots):
        self.page, self.opts, self.shots = page, opts, shots
        self.route, self.stages, self.lines, self.battles, self.clips = [], [], [], {}, []
        self.s, self.time, self.age, self.recording = {}, 0, 0, None
        self.last_input = 0
        self.held = set()

    @property
    def d(self):
        return self.s.get('detail') or {}

    @property
    def mode(self):
        return self.s.get('mode')

    @property
    def stage(self):
        return self.s.get('stage')

    def check(self, condition, message):
        if not condition:
            raise AssertionError(f'{message} at {self.time/20:.2f}s. {self.s}')

    def wait(self, ticks=1, stop=()):
        walking=self.mode in ('travel','walk') and not getattr(self,'tapping',False) and not self.s.get('encounter') and not {'transition','command','loss'}.intersection(stop)
        if walking:stop=[*stop,'contact']
        n, self.s, self.age = self.page.evaluate('a => window.__walkSlice(a)', [ticks, stop, bool(self.opts.paced)])
        if n:
            self.time += n
            if self.route and self.route[-1][0] == 'wait':
                self.route[-1][1] += n
            else:
                self.route.append(['wait', n])
        if walking and self.s.get('encounter'):
            from journey import win_battle
            keys=sorted(self.held)
            for k in keys:self.input('up',k)
            name=self.s['encounter']
            print('Contact',self.stage,name,flush=True)
            self.shot('caught-'+name)
            win_battle(self,name)
            self.tap()
            self.check(self.mode in ('walk','travel'),'Failed to resume after contact')
            for k in keys:self.input('down',k)
            if ticks>n:self.wait(ticks-n,stop)

    def input(self, action, key):
        self.last_input = self.time
        if action=='down':self.held.add(key)
        if action=='up':self.held.discard(key)
        code = 'Key' + key.upper() if len(key)==1 and key.isalpha() else key
        self.route.append([action, code])
        getattr(self.page.keyboard, 'press' if action=='tap' else action)(code)

    def tap(self, key='e', ticks=1):
        self.input('tap', key)
        self.tapping=True
        try:self.wait(ticks)
        finally:self.tapping=False

    def dwell(self, ticks):
        # Existing holds count, but only while this page or command is visible.
        if self.opts.paced:
            remaining = ticks - min(self.age, self.time-self.last_input)
            if remaining > 0:
                self.wait(remaining)

    def read(self, line):
        if self.opts.paced and line:
            words = len(line.split())
            self.dwell(max(14, math.ceil(1200*words/self.opts.paced)) + 5)

    def puzzle(self, key='e', ticks=1):
        self.dwell(14)
        self.tap(key, ticks)

    def hold(self, key, ticks):
        self.input('down',key)
        self.wait(ticks)
        self.input('up',key)

    def shot(self, name):
        if self.shots:
            self.page.screenshot(path=self.shots/(name+'.png'))

    def clip(self, name=None):
        if name:
            self.check(not self.recording, 'Overlapping clips')
            self.recording = (name, self.time)
            self.route.append(['start', name])
        else:
            name, start = self.recording
            self.clips.append(dict(name=name, startTick=start, ticks=self.time-start))
            self.recording = None
            self.route.append(['end'])

    def enter(self, stage):
        for _ in range(45):
            if self.stage == stage and not self.s.get('transition'):
                break
            self.wait(2)
        self.check(self.stage == stage and not self.s.get('transition'), 'Expected '+stage)
        print(f'{self.time/20:7.2f}s   {stage}   {self.mode}', flush=True)
        self.stages.append(dict(stage=stage, tick=self.time))

    def page_line(self):
        line = self.s.get('line') or self.d.get('line') or ''
        if line:
            self.lines.append(dict(stage=self.stage, speaker=self.s.get('speaker') or self.d.get('speaker'), line=line))
        return line

    def film(self, name, stills):
        self.check(self.mode=='cinema' and self.s['film']['id']==name,'Expected film '+name)
        if self.opts.bypass:
            self.tap('x',2)
        else:
            self.page.wait_for_function('window.sliceState()?.film?.voiced === true', polling=50, timeout=9000)
            for sec,shot in stills:
                self.wait(max(1,round((sec-self.s['film']['time'])*20)))
                self.shot(shot)
                self.page_line()
            self.wait(round((self.s['film']['duration']-self.s['film']['time'])*20)+2)
        self.check(self.mode!='cinema','Did not resume after film')

    def dialogue(self):
        for _ in range(90):
            if self.mode=='cinema' and self.s['film']['id'].startswith(('post','home_')):
                print('Film',self.s['film']['id'],flush=True)
                if getattr(self.opts,'skip_films',False) or getattr(self.opts,'bypass',False):self.tap('x')
                else:self.wait(round(self.s['film']['duration']*20)+2)
                continue
            if type(self.d.get('field')) is int and not getattr(self,'walking_field',False):
                from fields import traverse
                self.walking_field=True
                try:
                    traverse(self)
                finally:
                    self.walking_field=False
                continue
            if self.s.get('transition') or self.mode not in ('dialogue','choice'):
                return
            if self.mode == 'choice':
                self.wait(9)
                self.shot(self.stage+'-choice')
                if self.opts.alternate:
                    self.puzzle('d')
                self.puzzle()
                continue
            line = self.page_line()
            self.read(line)
            reveal = self.s.get('reveal')
            if reveal is None or self.stage == 'tide':
                reveal = self.d.get('reveal',reveal)
            if line and isinstance(reveal,(int,float)) and reveal < len(line):
                self.tap(ticks=5 if self.opts.paced else 1)
            self.tap()
        self.check(False, 'Conversation did not end')

    def road(self, name):
        self.enter(name)
        if self.s.get('travel'):
            self.check(self.s['travel']['mode']=='foot','Expected tileset travel')
            self.tap('Tab')
        else:
            self.check(getattr(self,'previous_build',False),'Missing default tileset world')
        self.dialogue()
        seq = {
          'coast': ['a98 wa7 a44','a49'],
          'east': ['s30 as40 s12 sd15 d38 sd13 d38 sd10 d48','w19 aw23 w62 d39 sd13 d75'],
          'north': ['a78 aw13 a40 w36','w24 aw19 a18']
        }
        for i, goal in enumerate(('stop','end')):
            for part in seq[name][i].split():
                held = part.rstrip('0123456789')
                ticks = int(part[len(held):])
                for k in held:
                    self.input('down', k)
                if name=='coast' and part=='a98':
                    self.clip('West road')
                    self.wait(39)
                    self.shot('road')
                    self.clip()
                    ticks -= 39
                if self.opts.wild and name=='east' and 'wild' not in self.battles:
                    before = self.time
                    self.wait(ticks,['wild'])
                    ticks -= self.time-before
                    if self.s.get('wildNear') and self.d.get('near') not in ('stop','end'):
                        for k in held:
                            self.input('up', k)
                        self.wild_battle()
                        for k in held:
                            self.input('down', k)
                if ticks:
                    self.wait(ticks)
                for k in held:
                    self.input('up', k)
            self.check(self.d.get('near')==goal, 'Missed '+name+' '+goal)
            self.tap()
            if goal=='stop':
                self.dialogue()

        if self.opts.wild and name=='east':
            self.check('wild' in self.battles,'No visible road encounter found')

    def wild_battle(self):
        name = self.s['wildNear']
        self.clip('A traveler on the road')
        self.shot('wild-alert')
        self.tap()
        self.wait(40,['command'])
        self.check(self.mode=='command','No wild command menu')
        self.shot('wild-open')
        for turn in range(16):
            if self.mode=='win':
                break
            self.check(self.mode=='command','No road battle command')
            self.dwell(25)
            self.tap('Digit1' if self.d['disabled'][1] else 'Digit2')
            self.wait(400,['command','win','loss'])
            if turn==2:
                self.clip()
        if self.recording:
            self.clip()
        self.check(self.mode=='win','Road battle was not won')
        self.battles['wild'] = dict(name=name, result='win', commands=self.d['commands'], hp=self.d['party'])
        self.wait(28)
        self.shot('wild-win')
        self.tap()
        self.check(self.stage=='east' and self.mode=='travel','No return to road after victory')

    def walk(self, pieces):
        for part in pieces.split():
            self.hold(part[0],int(part[1:]))

    def use(self, name):
        self.check(self.d.get('near')==name, 'Expected interaction '+name)
        self.wait(5)
        self.shot(self.stage+'-'+name)
        self.tap()
        self.dialogue()

    def town(self, name, route):
        self.enter(name)
        self.dialogue()
        self.check(self.mode=='town','Expected town controls')
        if name=='bay':
            # Verify journal and lens controls without moving Venn.
            self.tap('h',5)
            self.shot('journal')
            self.tap('h',6)
            self.check(self.mode=='town','Journal did not close')
            self.tap('Equal',10)
            self.shot('bay-close')
            self.tap('Minus',10)
            self.clip('Lantern Bay')
        if name=='works':
            self.clip('Cinderwick')
        for part in route.split():
            if part[0]!='!':
                self.walk(part)
                continue
            target = part[1:]
            if target in ('pip','supper') and self.recording:
                self.wait(8)
                self.clip()
            self.use(target)
            if target=='mill':
                self.check(self.mode=='signal','Mill signal did not open')
                self.shot('signal')
                for k in 'aeaeae':
                    self.puzzle(k,5)
                self.wait(30)
                self.dialogue()
                self.check(self.mode=='town','Mill brake still on')

    def tide(self):
        self.enter('tide')
        self.dialogue()
        self.walk('w21')
        self.use('book')
        self.check(self.mode=='dial','Missing dial')
        self.puzzle()
        self.check(self.d.get('attempts')==1,'Incorrect time accepted')
        self.puzzle('x')
        self.check(self.mode=='explore','Cannot leave dial')
        self.puzzle()
        self.clip('Five fifty-three')
        for _ in range(7):
            self.puzzle('a',4)
        self.wait(10)
        self.shot('dial')
        self.check(self.d.get('minute')==53,'Wrong harbor time')
        self.puzzle('e',40)
        self.check(self.mode=='explore','Dial did not settle')
        self.clip()
        self.walk('s16 d53')
        self.clip('Six strokes')
        self.walk('w23')
        self.check(self.d.get('near')=='bell','Missed red rope')
        self.wait(5)
        self.puzzle('e')
        self.film('tide',[(.31,'rope'),(4.15,'recording'),(9.45,'recording-reply'),(12.7,'ring')])
        self.check(self.d.get('strokes')==6,'Expected six recorded strokes')
        self.clip()
        self.dialogue()
        self.check(self.d.get('heard'),'Did not hear the reply')
        self.walk('s41 a49')
        self.use('stairs')

    def copperworks(self):
        from copper import expedition
        expedition(self)
        for fight in self.copper_report['wins']:
            self.battles[fight['slot']]=dict(result='win',commands=fight['commands'],reward=fight['reward'])

    def battle(self, name):
        self.enter(name)
        self.dialogue()
        self.check(self.mode=='field','No field control')
        bridge = name=='bridge'
        self.shot(name+'-entrance')
        self.clip('Bell Bridge' if bridge else 'The Copper Lift')
        if self.opts.bypass:
            self.walk('a13 w80' if bridge else 'a33 w53 d33 w14')
            self.wait(50,['command'])
        else:
            self.walk('w19' if bridge else 'd27 w9')
            self.shot(name+'-alert')
            self.hold('w',40 if bridge else 27)
        self.check(self.mode=='command','Did not enter battle')
        self.shot(name+'-menu')
        phases = set()
        for step in range(64):
            d = self.d
            if self.mode=='win':
                break
            self.check(self.mode=='command','Expected a ready hero')
            phases.add(d['phase'])
            actor = d['actor']
            if step==3:
                self.check(d['best']>=243 and d['relays']==1 if bridge else d['enemies']==[490,0],
                           'Unexpected opening exchange')
                self.wait(5)
                self.clip()
            if self.recording:
                self.wait(13)
            if not bridge and step<3:
                cmd = 2 if actor==1 else 1
            elif d['intent']=='toll' and actor!=0 and not d['disabled'][2]:
                cmd = 3
            else:
                cmd = 1 if d['disabled'][1] else 2
            self.dwell(25)
            self.tap('Digit'+str(cmd))
            if self.mode=='target':
                if not bridge and step<3 and self.d.get('foe')!=1:
                    self.tap('d',8)
                    self.shot('tinwhistle')
                if self.recording:
                    self.wait(6)
                self.dwell(5)
                self.tap()
            self.check(self.mode=='action','No action after command')
            if bridge and step==2:
                # Inspect the return blow at the first impact with 243 damage.
                for _ in range(72):
                    self.wait()
                    if self.d.get('best',0)>=243:
                        self.wait(3)
                        self.shot('relay')
                        break
            self.wait(400,['command','win','loss'])
        self.check(self.mode=='win' and min(self.d['party'])>0,'Party did not survive')
        if bridge:
            self.check(phases=={1,2},'Keeper phase missing')
        self.battles[name] = dict(result='win', hp=self.d['party'], commands=self.d['commands'], best=self.d['best'])
        self.wait(26)
        if bridge:
            self.clip('Clear crossing')
            self.wait(39)
            self.clip()
        self.shot(name+'-win')
        self.tap()
        self.check(self.mode=='field' and self.d['field']['cleared'],'Victory did not clear field')
        self.walk('w35' if bridge else 'w28 a25 w11')

    def start_story(self):
        self.check(self.stage == 'title' and self.s['titleMenu']['selected'] == 'Start',
                   'Start must be selected on a fresh title')
        self.tap()
        self.enter('ridge')
        if self.mode=='cinema' and self.s['film']['id']=='severance':self.tap('x',2)
        if self.mode=='childhood':self.tap('x',2)
        self.check(self.s['chapterSelect'] is None, 'Start opened chapter select')

    def play(self):
        self.wait(2)
        self.enter('title')
        self.clip('The Seventh Minute')
        self.wait(43)
        self.shot('title')
        self.start_story()
        self.film('ridge',[(2,'prologue-town'),(6,'prologue-venn'),(10,'prologue-letter'),
                           (15.7,'ridge'),(21.4,'arch'),(26.6,'missing'),(31.35,'reaction'),
                           (36,'hands'),(43.6,'logo')])
        self.clip()
        for _ in range(75):
            if self.stage!='ridge' or self.s.get('transition'):
                break
            line = self.page_line()
            if 'I draw maps' in line:
                self.clip('Sable')
                self.wait(58)
                self.shot('sable')
                self.clip()
            self.read(line)
            if not line:
                self.dwell(14 if self.d.get('id')=='map' else 40)
            self.tap('e',3)
        self.road('coast')
        self.town('bay',BAY)
        self.tide()
        self.town('post',POST)
        self.road('east')
        self.battle('bridge')
        self.enter('register')
        self.dialogue()
        self.check(self.mode=='sort','Missing mail puzzle')
        self.clip('The last round')
        self.shot('sort')
        for k in 'aeaeae':
            self.puzzle(k,8)
        self.wait(16)
        self.clip()
        self.dialogue()
        self.road('north')
        self.town('works',WORKS)
        self.copperworks()
        self.battle('mine')
        self.enter('wire')
        self.dialogue()
        self.check(self.mode=='knock','Missing wire')
        self.clip('The wire')
        self.shot('wire')
        self.puzzle('e',10)
        self.puzzle('e')
        self.film('wire',[(3.53,'wire-answer'),(4.77,'one'),(6.09,'minute'),(7.82,'map-call'),
                          (11.3,'lit-window'),(12.9,'kitchen'),(14.2,'pip-reply'),(16.33,'lamp')])
        self.clip()
        self.dialogue()
        self.enter('end')
        self.clip('End')
        self.wait(65)
        self.shot('end')
        self.clip()
        self.check([row['stage'] for row in self.stages]==STAGES,'Unexpected stage order')


def check(browser_type, opts, first):
    browser = browser_type.launch()
    page = browser.new_page(viewport={'width':960,'height':540})
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: errors.append('External request '+r.url[:128]) if r.url.startswith('http') else None)
    page.add_init_script(CLOCK)
    if opts.paced:
        page.add_init_script("""(() => {
          const random = crypto.getRandomValues.bind(crypto);
          crypto.getRandomValues = a =>
            a instanceof Uint32Array && a.length===1 ? a.fill(1) : random(a);
        })()""")
    out = opts.out
    shots = out/'shots' if first and not opts.no_shots else None
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
    walk = Walk(page,opts,shots)
    report = dict(engine=browser_type.name,version=browser.version,errors=errors,passed=False)
    try:
        page.goto(opts.html.resolve().as_uri())
        page.wait_for_function('!!window.sliceReady',polling=40,timeout=30000)
        walk.play()
        walk.check(not errors,'Browser errors')
        report['passed']=True
    except Exception:
        errors.append(traceback.format_exc())
        page.screenshot(path=out/(browser_type.name+'-failure.png'))
        print(errors[-1],flush=True)
    finally:
        browser.close()
    seconds = sum(c['ticks'] for c in walk.clips)/20
    report.update(stages=walk.stages,battles=walk.battles,clips=walk.clips,videoSeconds=seconds,
                  gameSeconds=walk.time/20,chapterSeconds=round(walk.s.get('elapsed',0),2),
                  words=sum(len(x['line'].split()) for x in walk.lines),
                  pages=len(walk.lines),flags=walk.s.get('flags'))
    if first or not report['passed']:
        suffix='' if report['passed'] else '-'+browser_type.name+'-failed'
        for name,data in [('route',walk.route),('dialogue',walk.lines)]:
            (out/(name+suffix+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
    print(browser_type.name,'PASS' if report['passed'] else 'FAIL',seconds,'seconds of highlights',flush=True)
    if opts.paced and report['passed']:
        print(f"{opts.paced} wpm, {report['words']} words on {report['pages']} pages, "
              f"{report['chapterSeconds']:.2f}s on the chapter clock, "
              f"{report['gameSeconds']:.2f}s including title, transitions and ending", flush=True)
    return report


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--html',type=Path,default=HTML)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--browsers',nargs='+',choices=('chromium','webkit','firefox'),default=['chromium'])
    parser.add_argument('--bypass',action='store_true',help='Skip films and test the old side paths. Both fights are required.')
    parser.add_argument('--wild',action='store_true',help='Fight a visible traveler on the post road')
    parser.add_argument('--paced',type=int,metavar='WPM',help='Pace dialogue, puzzle inputs and Wait commands')
    parser.add_argument('--alternate',action='store_true',help='Select the other letter choice')
    parser.add_argument('--no-shots',action='store_true')
    opts=parser.parse_args()
    if opts.paced is not None and opts.paced<=0:
        parser.error('--paced requires a positive reading speed')
    opts.out.mkdir(parents=True,exist_ok=True)
    data=dict(htmlHash=hashlib.sha256(opts.html.read_bytes()).hexdigest(),
              pacedWpm=opts.paced,roadSeed=1 if opts.paced else None,
              bypass=opts.bypass,alternate=opts.alternate,wild=opts.wild,tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            first=not any(t['passed'] for t in data['tests'])
            data['tests'].append(check(getattr(pw,name),opts,first))
            (opts.out/'report.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    if not all(t['passed'] for t in data['tests']):
        raise SystemExit(1)
