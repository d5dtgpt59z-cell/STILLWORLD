"""Play through Chapter One, including both optional interiors.

  python3 tests/indoors.py --out ../../work/ii/handoff/indoors --shots
  python3 tests/indoors.py --out ../../review --browsers chromium webkit firefox

The original chapter walk handles the main story. All detours, sales, saves and
restores use game controls in a disposable browser context.
"""
import argparse
import hashlib
import json
import sys
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from run import CLOCK, HTML, Walk, sync_playwright


class Indoors(Walk):
    @property
    def room(self):
        return self.d.get('inside') or {}

    def town(self, name, route):
        if name == 'bay':
            route = 'w3 a26 !chandlery d26 s3 ' + route
        elif name == 'post':
            route = route.replace('s68', 's48 a26 !chandlery d26 s20')
        else:
            route = route.replace('!supper', '!supper w3 a23 w3 !house s3 d23 s3')
        super().town(name, route)

    def position(self):
        state = self.room or self.d
        return state['x'], state['y']

    def converse(self):
        self.check(self.mode == 'dialogue', 'Object did not start a conversation')
        xy = self.position()
        self.hold('d', 5)
        self.hold('s', 5)
        self.check(self.position() == xy, 'Moved during dialogue')
        self.dialogue()

    def approach(self, name):
        point = next(p for p in self.room['points'] if p['id'] == name)
        for _ in range(10):
            x, y = self.position()
            dx, dy = point['x'] - x, point['y'] - y
            if max(abs(dx), abs(dy)) <= 15:
                break
            if abs(dx) > 12:
                self.hold('d' if dx > 0 else 'a', round(abs(dx) / 9.5))
            if abs(dy) > 12:
                self.hold('s' if dy > 0 else 'w', round(abs(dy) / 9.5))
            if self.position() == (x, y):
                break
        self.wait(8)
        self.check(self.room['near'] == name, 'Could not approach ' + name)
        self.shot(self.stage + '-' + name)

    def reload_room(self):
        room, stage, before = self.room, self.stage, self.s['growth']
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=30000)
        self.wait(2)
        self.tap('e', 18)
        self.check(self.mode == 'interior' and self.stage == stage, 'Continued outside')
        self.check(self.s['growth'] == before, 'Purse or equipment changed on reload')
        for k in ['id', 'x', 'y', 'near', 'dir']:
            self.check(self.room[k] == room[k], 'Lost room state ' + k)

    def merchant(self):
        initial = self.stage == 'bay'
        self.check(self.s['growth']['coins'] == (45 if initial else 5), 'Search money paid incorrectly')
        self.tap()
        if initial:
            self.check(self.s['speaker'] == 'Nell', 'Missing Nell')
            self.converse()
        self.check(self.s['book']['mode'] == 'harbor', 'Wrong merchant')
        for expected in ([1, 0, 1] if initial else [1, 2]):
            self.tap('Tab')
            self.check(self.s['book']['hero'] == expected, 'Wrong shop roster')
        if initial:
            self.tap()
            self.check(self.s['book']['confirm'] and self.s['growth']['coins'] == 45, 'Charged at preview')
            self.shot('nell-weapon')
            self.tap()
            p = self.s['growth']
            self.check(p['coins'] == 5 and p['weapon'] == [-1, 0, -1] and p['pack'] == [0],
                       'Wrong price, item or owner')
            self.tap('d')
            self.tap()
            self.check(not self.s['book']['confirm'] and self.s['growth'] == p,
                       'Shop permits selling worn gear')
        else:
            self.tap('s')
            self.tap()
            self.check(not self.s['book']['confirm'] and self.s['growth']['coins'] == 5,
                       'Shop permits overspending')
        self.tap('x')
        self.check(self.mode == 'interior', 'Did not return to Nell’s counter')

    def use(self, name):
        if name not in ('chandlery', 'house'):
            return super().use(name)
        room = 'chandlery' if name == 'chandlery' else 'kitchen'
        self.check(self.d['near'] == name, 'Door out of reach')
        xy, target = self.position(), self.d['target']
        self.wait(10)
        self.shot(self.stage + '-door')
        self.tap('e', 15)
        self.check(self.mode == 'interior' and self.room.get('id') == room, 'Did not enter ' + room)
        self.shot(self.stage + '-inside')
        self.approach('desk')
        if room == 'chandlery':
            self.merchant()
        else:
            self.tap()
            self.converse()
        if self.stage != 'post':
            self.reload_room()
            for side in ('left', 'right'):
                self.approach(side)
                self.tap()
                self.converse()
            if room == 'kitchen':
                self.check(self.s['flags']['house'], 'Missing boots scene')
        self.approach('out')
        self.tap()
        self.check(self.mode == 'town' and not self.room, 'Could not go outside')
        self.check(self.position() == xy and self.d['target'] == target and self.d['near'] == name,
                   'Did not return to original door and objective')
        print('  PASS', self.stage, room, 'door, interactions, original objective', flush=True)

    def test(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=30000)
        self.play()
        self.tap()
        self.enter('bough')
        p = self.s['growth']
        self.check(p['chapter2'] and p['coins'] == 25 and p['weapon'] == [-1, 0, -1],
                   'Early purchase or search money changed at chapter handoff')
        return dict(doorVisits=3, roomReloads=2, carriedCoins=p['coins'], weapon=p['weapon'])


def check(engine, opts):
    result = dict(engine=engine.name, passed=False, errors=[])
    browser = engine.launch(**({'args': ['--disable-audio-output']} if engine.name == 'chromium' else {}))
    try:
        page = browser.new_page(viewport={'width': 960, 'height': 540})
        page.add_init_script(CLOCK)
        page.on('pageerror', lambda e: result['errors'].append(str(e)))
        shots = opts.out/'shots' if opts.shots and opts.browsers[0] == engine.name else None
        if shots:
            shots.mkdir(exist_ok=True)
        result.update(Indoors(page, opts, shots).test())
        result['passed'] = not result['errors']
    except Exception:
        result['errors'].append(traceback.format_exc())
        page.screenshot(path=opts.out/(engine.name+'-failure.png'))
    finally:
        browser.close()
    print(engine.name, 'PASS' if result['passed'] else 'FAIL', result, flush=True)
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--shots', action='store_true')
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.set_defaults(wild=False, paced=None, alternate=True, bypass=True)
    opts = parser.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    report = dict(htmlHash=hashlib.sha256(opts.html.read_bytes()).hexdigest(), tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            report['tests'].append(check(getattr(pw, name), opts))
            (opts.out/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    if not all(r['passed'] for r in report['tests']):
        raise SystemExit(1)
