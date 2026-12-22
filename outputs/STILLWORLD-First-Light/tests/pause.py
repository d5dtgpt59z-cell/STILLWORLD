"""Exercise pause with real keyboard input in fresh, offline desktop profiles.

python3 tests/pause.py --out ../review/pause --browsers chromium webkit firefox
Use --html index.html for the editable source. Only the frame clock is replaced.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
from lantern import CLOCK, HTML, Lantern, sync_playwright


class PauseWalk(Lantern):
    def menu(self, page='home'):
        state = self.s.get('pause')
        self.check(self.mode == 'paused' and state and state['page'] == page, 'Expected ' + page)
        return state

    def select(self, name):
        menu = self.menu()
        self.check(name in menu['items'], 'Missing ' + name)
        for _ in menu['items']:
            if self.menu()['selected'] == name:
                return
            self.tap('s')
        self.check(False, 'Cannot reach ' + name)

    def open_item(self, name):
        self.select(name)
        self.tap('e', 8)
        self.menu(name)

    def resume(self, key, mode):
        # Inspect the first frame before any new game time can elapse.
        self.tap(key, 0)
        self.check(self.s['pause'] is None and self.mode == mode, 'Did not resume ' + mode)

    def capture(self, name):
        self.wait(10)
        self.shot(name)

    def title(self):
        self.check(self.s['titleMenu']['options'] == ['Start', 'Continue', 'Options'],
                   'Unexpected title commands')
        self.tap('s')
        self.check(self.s['titleMenu']['selected'] == 'Options', 'Empty Continue was selectable')
        self.tap()
        self.menu('settings')
        self.capture('title-options')
        self.resume('x', 'title')
        self.tap('w')
        self.tap('h')
        self.check(self.stage == 'title', 'Left the title')
        self.check(self.menu()['items'] == ['resume', 'settings', 'controls'], 'In-game actions on title')
        self.capture('title')
        self.resume('h', 'title')

    def story_film(self):
        self.start_story()
        self.wait(245)
        self.check(self.mode == 'cinema' and self.s['film']['id'] == 'ridge', 'Missing story film')
        at = self.s['film']['time']
        self.tap('Escape')
        self.check('party' not in self.menu()['items'], 'Party during intro film')
        self.capture('film')
        self.check(not self.page.locator('.theater').is_visible(), 'Film covers the menu')
        self.wait(24)
        self.check(self.s['film']['time'] == at, 'Film advanced under pause')
        self.resume('e', 'cinema')
        self.check(self.s['film']['time'] == at, 'Film restarted or jumped on resume')
        self.wait(4)
        self.check(self.s['film']['time'] > at and self.page.locator('.theater').is_visible(),
                   'Film did not restart playback')
        self.press('x', 'h', 'r')
        self.enter('title')

    def settings(self):
        self.press('e', 's', 'd', 's', 'a')
        self.check(self.s['mute'] and self.s['timing'] == 'active' and self.s['zoom'] == 0,
                   'Sound, battle timing or walking view did not change')
        self.capture('changed')
        self.press('m', 't', 'Equal')
        self.check(not self.s['mute'] and self.s['timing'] == 'wait' and self.s['zoom'] == 1,
                   'Legacy shortcuts failed')
        self.press('Equal', 'Minus')
        self.check(self.s['zoom'] == 1, 'Zoom keys changed the wrong setting')

    def grove(self):
        self.tap('Digit2')
        self.enter('bough')
        self.check(self.mode == 'dialogue', 'Missing conversation')
        line = self.s['line'], self.s['reveal']
        self.tap('p')
        self.capture('dialogue')
        self.resume('p', 'dialogue')
        self.check(line == (self.s['line'], self.s['reveal']), 'Lost the current line')
        self.dialogue()
        self.wait(6)
        self.check(self.mode == 'walk', 'Expected Underbough')
        self.input('down', 'w')
        self.wait(3)
        self.tap('h')
        self.input('up', 'w')
        self.check(self.menu()['selected'] == 'resume', 'Resume not selected')
        self.capture('underbough')
        before = self.s
        self.tap('s')
        self.check(self.menu()['selected'] == 'party', 'Down did not select Party')
        self.capture('formation')
        self.tap('w')
        self.check(self.menu()['selected'] == 'resume', 'Up did not reverse down')

        for name in ('notes', 'map', 'party', 'controls', 'settings'):
            self.open_item(name)
            self.capture(name)
            if name == 'settings':
                self.settings()
            self.tap('x')
            self.menu()
        self.select('resume')
        self.resume('e', 'walk')
        for key in ('stage', 'elapsed', 'flags', 'growth', 'zoom', 'mute', 'timing', 'slot', 'checkpoint'):
            self.check(self.s[key] == before[key], 'Paused value changed for ' + key)
        self.wait(5)
        self.check(all(self.d[k] == before['detail'][k] for k in ('x', 'y', 'room')),
                   'Held movement continued on resume')
        for key, name in [('j', 'notes'), ('y', 'map'), ('k', 'party')]:
            self.tap(key)
            self.menu(name)
            self.resume('h', 'walk')
        self.tap('h')
        self.open_item('title')
        self.capture('confirm')
        self.tap('x')
        self.menu()
        self.check(self.stage == 'bough', 'Cancel discarded the current scene')
        self.open_item('title')
        self.tap()
        self.enter('title')

    def spire(self):
        self.tap('Digit7')
        self.enter('spire')
        self.dialogue()
        self.wait(8)
        self.tap('h')
        self.menu()
        self.capture('spire')
        self.resume('Escape', 'walk')
        self.use('kitBoat', (813, 697))
        self.use('kit')
        self.check(self.s['book']['mode'] == 'shop', 'Expected the outfitter')
        self.resume('x', 'walk')
        self.use('supper')
        self.use('out', (835, 675))
        self.use('horn', (828, 544))
        self.use('lock')
        self.go((822, 664), 'voyageWild8')
        self.tap('b')
        self.menu('guide')
        self.resume('b', 'walk')
        self.tap()
        self.check(self.mode == 'command', 'Expected ATB commands')
        self.press('t', 'Digit1')
        if self.mode == 'target':
            self.tap()
        self.wait(4)
        self.check(self.mode == 'action' and self.s['timing'] == 'active', 'No active ATB action')
        before = self.s
        self.tap('h')
        self.capture('battle')
        self.select('party')
        self.capture('health')
        self.open_item('guide')
        self.capture('guide')
        self.tap('x')
        self.menu()
        self.open_item('party')
        self.check(self.s['book']['readOnly'], 'Lineup unlocked mid-attack')
        self.tap('x')
        self.menu()
        self.wait(25)
        self.resume('h', 'action')
        self.check(self.s['elapsed'] == before['elapsed'] and self.d == before['detail'],
                   'Attack, health, command or gauge changed while paused')
        self.wait(4)
        self.check(self.d['time'] > before['detail']['time'], 'ATB did not restart')
        return {'enemy': self.d['id'], 'attack': before['detail']['action'], 'time': before['detail']['time']}

    def play(self):
        self.page.add_init_script(CLOCK)
        self.page.goto(self.opts.html.resolve().as_uri(), timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=50, timeout=90000)
        self.wait(3)
        self.title()
        self.story_film()
        self.grove()
        return self.spire()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--html', type=Path, default=HTML)
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--browsers', nargs='+', default=['chromium'], choices=['chromium', 'webkit', 'firefox'])
    cli.set_defaults(paced=False, alternate=False)
    opts = cli.parse_args()
    with opts.html.open('rb') as stream:
        report = {'htmlHash': hashlib.file_digest(stream, 'sha256').hexdigest(), 'tests': []}
    with sync_playwright() as pw:
        for name in opts.browsers:
            shots = opts.out / name
            shots.mkdir(parents=True, exist_ok=True)
            browser = getattr(pw, name).launch()
            errors = []
            try:
                page = browser.new_page(viewport={'width': 960, 'height': 540})
                page.on('pageerror', lambda err: errors.append(str(err)))
                page.on('request', lambda req: errors.append(req.url[:100]) if req.url.startswith('http') else None)
                walk = PauseWalk(page, opts, shots)
                battle = walk.play()
                assert not errors, errors
                report['tests'].append(dict(browser=name, passed=True, errors=errors,
                                            stages=walk.stages, activePause=battle))
                (opts.out / 'pause.json').write_text(json.dumps(report, indent=2) + '\n')
                print(name, 'PASS', battle, flush=True)
            finally:
                browser.close()
