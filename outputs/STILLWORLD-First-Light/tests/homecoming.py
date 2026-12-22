"""Play Chapter I from a clean Start through Pip using only keyboard controls.

  python3 -B tests/homecoming.py --html ../STILLWORLD-First-Light.html --out ../../work/towns/opening

Uses the campaign test clock. Each scenario has an empty, disposable profile.
No story, film, audio, or save state is injected. Captions and journal checks
read the text actually drawn by the game in addition to the public HUD state.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys
import traceback

sys.dont_write_bytecode = True
from run import CLOCK, HTML, Walk, sync_playwright


# Keep a transcript of the last sampled frame. RidgeType draws the same text
# multiple times for its outline. A set leaves one copy of each line.
INK = """() => {
    const draw = RidgeType.draw;
    let rows = new Set();
    RidgeType.draw = function(ctx, text, ...args) {
        const result = draw.call(this, ctx, text, ...args);
        if (ctx.canvas.id === 'view' || ctx.canvas.classList.contains('theater'))
            rows.add(text);
        return result;
    };
    window.readInk = () => {
        const captured = Array.from(rows);
        rows.clear();
        return captured;
    };
}"""
BEATS = [(2, 'Larkwell'), (6, 'Venn'), (10, 'letter'),
         (15.7, 'bell'), (21.4, 'sixth chime'), (31.35, 'everyone')]
SAVE = 'magnusoft.stillworld.minute.1'


class Opening(Walk):
    def shot(self, name):
        if self.shots:
            self.page.screenshot(path=self.shots/(name+'.jpg'), type='jpeg', quality=94)

    def load(self, fresh):
        if fresh:
            self.page.goto(self.opts.html.resolve().as_uri(), timeout=120000)
        else:
            self.page.reload(timeout=120000)
        self.page.wait_for_function('!!window.sliceReady', polling=40, timeout=90000)
        self.page.evaluate(INK)
        self.wait(6)
        self.enter('title')
        menu = self.s['titleMenu']
        self.check(menu['options']==['Start','Continue','Options'], 'Title commands')
        self.check(menu['selected']==('Start' if fresh else 'Continue'), 'Title cursor')
        self.check(menu['lastJourney']==(0 if fresh else 1), 'Title slot')
        self.check(self.s['checkpoint']==(None if fresh else 'ridge'), 'Title checkpoint')

    def ink(self):
        self.page.evaluate('window.readInk()')
        self.wait()
        return self.page.evaluate('window.readInk()')

    def cue(self, sec):
        f = self.s['film']
        self.check(f and sec >= f['time'], f'Passed {sec}s')
        self.wait(max(0, round(20*(sec-f['time']))-1))
        words = self.ink()
        self.check(self.mode=='cinema' and abs(self.s['film']['time']-sec) <= .1,
                   f'Film drift at {sec}s')
        self.check(self.page.locator('.theater').is_visible(), 'Hidden film surface')
        return words

    def watch(self, result):
        self.page.wait_for_function('window.sliceState().film?.voiced===true', polling=40, timeout=15000)
        self.check(self.s['film']['duration']==48, 'Unexpected opening length')
        result['captions'] = []
        for sec, hint in BEATS:
            words = self.cue(sec)
            line = self.s['line']
            self.shot('film-'+str(sec))
            result['captions'].append(dict(at=sec, speaker=self.s['speaker'], line=line, ink=words))
            self.check(hint.casefold() in line.casefold(), f'Missing "{hint}" at {sec}s')
            self.check(all(row in words for row in line.splitlines()), f'Caption not painted at {sec}s')
            self.check(line in self.page.locator('#live').text_content(), 'Missing live caption')
            if sec > 12:
                self.check(self.s['speaker']=='Venn' and self.s['film']['voiced'], 'Missing voice track')
        self.wait(round(20*(48-self.s['film']['time']))+2)
        result['playedThrough'] = True

    def stranger(self):
        self.check(self.mode=='ridge' and self.d.get('id')=='stranger' and self.s['line'],
                   'Missing first playable dialogue')
        self.check(not self.s['film'] and not self.page.locator('.theater').count(), 'Film stayed open')
        self.check(self.s['slot']==1 and self.s['checkpoint']=='ridge', 'Missing first save')

    def resume(self, result):
        self.wait(18)
        self.shot('stranger')
        first = self.d['line']
        read = 'key => JSON.parse(localStorage.getItem(key))'
        before = self.page.evaluate(read, SAVE)
        self.check(before['stage']=='ridge', 'Wrong saved stage')
        self.load(False)
        self.shot('continue')
        self.tap()
        self.enter('ridge')
        self.stranger()
        self.check(self.d['line']==first, 'Continue changed the first dialogue')
        after = self.page.evaluate(read, SAVE)
        for k in ('growth','flags','seed'):
            self.check(before[k]==after[k], 'Continue changed '+k)
        self.wait(18)
        self.shot('restored')
        result['continued'] = self.d['id']

    def journal(self, label):
        before = self.d['x'], self.d['y'], self.s['goal']
        self.tap('j',6)
        self.check(self.mode=='paused' and self.s['pause']['page']=='notes', 'Journal shortcut')
        notes = self.ink()
        self.shot(label+'-journal')
        self.check(any('Larkwell' in line for line in notes), 'No Larkwell note')
        self.tap('y',6)
        self.check(self.s['mapView']=='local', 'Missing local map')
        self.shot(label+'-local')
        self.tap('Tab',4)
        self.check(self.s['mapView']=='world', 'Missing world map')
        self.shot(label+'-world')
        self.tap('Tab',4)
        self.check(self.s['mapView']=='local', 'Cannot return to local map')
        self.tap('h',4)
        self.check((self.d['x'], self.d['y'], self.s['goal'])==before, 'Menu changed location or goal')
        return dict(goal=self.s['goal'], notes=notes, maps=['local','world'])

    def to_bay(self, result):
        ridge = []
        for _ in range(75):
            if self.stage!='ridge' or self.s['transition']:
                break
            page = self.d['id']
            ridge.append(page)
            self.page_line()
            if page in ('map','home','go'):
                self.shot('ridge-'+page)
            self.tap('e',3)
        self.check({'map','home'}.issubset(ridge), 'Missed home on Sable’s map')
        result['ridge'] = ridge
        self.enter('coast')
        self.dialogue()
        self.check(self.mode=='travel', 'No player control on west road')
        result['coast'] = self.journal('coast')
        self.road('coast')
        self.enter('bay')
        self.dialogue()
        self.check(self.mode=='town' and self.d['target']=='pip', 'First objective in Lantern Bay')
        result['bay'] = self.journal('bay')
        self.walk('w49 a44')
        self.use('pip')
        self.check(self.s['flags'].get('pip') and self.d['target']=='ferry', 'Pip did not direct us to the log')
        result['pip'] = self.journal('pip')
        result['dialogue'] = self.lines

    def play(self, case, result):
        self.load(True)
        if case=='full':
            self.shot('start')
        self.start_story()
        if case=='reduced':
            self.check(self.mode=='ridge' and self.d['id']=='ridge', 'Reduced motion opening')
            self.check(not self.s['film'] and not self.page.locator('.theater').count(), 'Film autoplay')
            self.shot('reduced')
            for _ in range(20):
                if self.d['id']=='stranger':
                    break
                self.tap('e',3)
            self.stranger()
            return
        self.check(self.mode=='cinema' and self.s['film']['id']=='ridge', 'Start did not play the ridge film')
        if case=='full':
            self.watch(result)
        else:
            self.cue(2 if case=='prologue' else 15)
            self.tap('e',3)
            self.check(self.mode=='cinema', 'E skipped the film')
            self.tap('h',3)
            t = self.s['film']['time']
            self.wait(10)
            self.check(self.mode=='paused' and self.s['film']['time']==t, 'Film advanced during pause')
            self.tap('h',3)
            self.tap('x',2)
            result['skipAt'] = t
        self.stranger()
        self.resume(result)
        if case=='full':
            self.to_bay(result)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browser', choices=['chromium','webkit','firefox'], default='chromium')
    parser.add_argument('--no-shots', action='store_true')
    parser.set_defaults(paced=None, alternate=False, wild=False)
    opts = parser.parse_args()
    opts.out.mkdir(parents=True, exist_ok=True)
    report = dict(sha256=sha256(opts.html.read_bytes()).hexdigest(), browser=opts.browser, cases={})
    with sync_playwright() as pw:
        browser = getattr(pw,opts.browser).launch(args=['--disable-audio-output'] if opts.browser=='chromium' else [])
        report['version'] = browser.version
        for case in ('full','prologue','voice','reduced'):
            page = browser.new_page(viewport={'width':960,'height':540}, offline=opts.browser!='webkit',
                                    reduced_motion='reduce' if case=='reduced' else 'no-preference')
            if opts.browser=='webkit':
                for url in ('http://**','https://**'):
                    page.route(url, lambda route:route.abort())
            result = report['cases'][case] = {'errors':[]}
            page.add_init_script(CLOCK)
            page.on('pageerror', lambda e:result['errors'].append(str(e)))
            page.on('requestfailed', lambda r:result['errors'].append(r.url[:120]))
            driver = Opening(page, opts, opts.out if case in ('full','reduced') and not opts.no_shots else None)
            try:
                driver.play(case, result)
            except Exception:
                result['errors'].append(traceback.format_exc())
                page.screenshot(path=opts.out/(case+'-failure.jpg'),type='jpeg')
            finally:
                page.close()
            print(case, result['errors'][0][:600] if result['errors'] else 'PASS', flush=True)
        browser.close()
    report['passed'] = all(not q['errors'] for q in report['cases'].values())
    (opts.out/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    if not report['passed']:
        raise SystemExit(1)


if __name__=='__main__':
    main()
