"""Play the overland routes via title shortcuts 3 and 9 in a new browser profile.

python3 -B tests/overland.py --html index.html --out ../../work/overland/test
Only the clock is controlled. No fixture saves, fixed encounters or state writes.
"""
import argparse
from hashlib import sha256
import json
from math import dist
from pathlib import Path
import sys
import traceback

sys.dont_write_bytecode = True
from journey import win_battle
from run import CLOCK, HTML, Walk, sync_playwright


class Overland(Walk):
    @property
    def travel(self):
        return self.s.get('travel') or {}

    def position(self):
        return self.travel['x'], self.travel['y']

    def expect(self, mode):
        self.check(self.travel.get('mode') == mode and self.travel['chapter'] == self.slot
                   and self.s['slot'] == self.slot and self.stage == self.home['stage'],
                   'Expected ' + mode + ' on the original journey')

    def record(self, label):
        fields = 'chapter mode x y heading near atlas local cabin'.split()
        self.report['route'][label] = {k:self.travel[k] for k in fields if k in self.travel}
        self.report['route'][label]['compass'] = self.s['compass']
        if self.shots:
            self.page.screenshot(path=self.shots/(label+'.jpg'), type='jpeg', quality=92)

    def title(self):
        if self.s:
            self.page.reload(timeout=90000)
        else:
            self.page.goto(self.opts.html.resolve().as_uri(), timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=50, timeout=90000)
        self.wait(4)
        self.enter('title')

    def depart(self, slot, stage):
        self.title()
        self.tap('Digit'+str(slot))
        self.enter(stage)
        if self.mode == 'cinema':
            self.tap('x', 2)
        self.dialogue()
        self.check(self.mode == 'walk' and not self.travel, 'Expected town controls')
        self.slot, self.home = slot, self.s
        self.tap('Tab', 3)
        self.expect('foot')

    def resume(self, mode):
        self.wait(15)
        pos, growth = self.position(), self.s['growth']
        self.title()
        self.check(self.s['titleMenu']['selected'] == 'Continue', 'Continue missing')
        self.tap()
        self.enter(self.home['stage'])
        self.expect(mode)
        self.check(dist(self.position(), pos) < 1 and self.s['growth'] == growth,
                   'Overland position or earnings changed on Continue')
        self.record(mode+'-resumed')

    def return_home(self, key):
        self.tap(key, 3)
        self.check(not self.travel and self.mode == 'walk' and self.stage == self.home['stage']
                   and self.d['progress'] == self.home['detail']['progress']
                   and self.d['goal'] == self.home['detail']['goal'], 'Lost chapter position or objective')

    def steer(self, mode):
        for key in 'da':
            before = self.travel['heading']
            self.hold(key, 4)
            self.expect(mode)
            self.check(self.travel['heading'] != before, mode + ' steering failed')

    def sea(self):
        self.depart(3, 'sound')
        self.tap('i')
        self.expect('foot')
        self.check(self.s['compass'], 'Minimap missing by default')
        self.record('foot')
        self.tap('g')
        self.check(not self.s['compass'], 'Minimap still enabled')
        self.record('minimap-off')
        self.tap('g')
        self.check(self.s['compass'], 'Minimap did not reopen')
        approach=self.position()
        self.tap()
        self.check(not self.travel and self.mode=='walk' and self.d['room']=='rill', 'Rillport must reopen its story square')
        self.check(self.d['goal']==self.home['detail']['goal'] and self.d['progress']==self.home['detail']['progress'],'Arrival changed the story')
        self.check(abs(self.d['x']-self.home['detail']['x'])<1 and abs(self.d['y']-self.home['detail']['y'])<1,'Town position lost')
        self.record('fish-market')
        self.tap('x')
        self.expect('foot')
        self.check(not self.travel['local'] and dist(approach,self.position())<1, 'Lost the Rillport gate')
        self.tap('y')
        self.check(self.travel['atlas'], 'Atlas missing')
        self.record('atlas')
        origin = self.position()
        self.hold('w', 5)
        self.check(self.position() == origin, 'Moved while reading atlas')
        self.tap('y')
        self.check(not self.travel['atlas'], 'Atlas did not close')
        previous = 0
        for mode in ('foot', 'mount'):
            if mode == 'mount':
                self.tap('v')
            self.expect(mode)
            origin = self.position()
            self.hold('d', 3)
            step = dist(self.position(), origin)
            self.check(step > previous, mode+' speed check failed')
            previous = step
            self.record(mode+'-moving')
            self.hold('a', 3)
        parked = self.position()
        self.tap('z', 5)
        self.check(self.travel.get('cabin'), 'Missing landship cabin')
        self.record('landship-cabin')
        self.hold('d', 5)
        self.hold('a', 5)
        self.tap('z', 2)
        self.expect('mount')
        self.check(not self.travel['cabin'] and self.position() == parked, 'Landship moved while aboard')
        self.tap('v')
        self.expect('foot')
        self.tap('b')
        self.expect('boat')
        self.tap('b')
        self.expect('foot')
        self.tap('b')
        self.expect('boat')
        self.steer('boat')
        # Clear the Rillport headland, then sail west across uninterrupted water.
        dock = self.position()
        self.hold('w', 14)
        ahead = self.position()
        self.hold('s', 2)
        self.check(dist(self.position(), dock) < dist(ahead, dock), 'No reverse thrust')
        self.hold('d', 17)
        self.record('boat')
        before = self.s['growth']
        self.input('down', 'ShiftLeft')
        self.input('down', 'w')
        for _ in range(130):
            self.wait(1,['command','loss'])
            self.check(not self.s.get('encounter'),'Battle before visible contact')
            if self.travel.get('patrols'):break
        self.check(self.travel.get('patrols'),'No visible sea encounter')
        self.record('sea-patrol')
        self.wait(45,['command','loss'])
        self.input('up', 'w')
        self.input('up', 'ShiftLeft')
        self.check(not self.s.get('encounter'), 'Open water should be safe')
        self.hold('d',6)
        self.input('down','w')
        self.wait(45,['command','loss'])
        self.input('up','w')
        self.check(self.mode == 'command' and self.s['encounter'], 'Sailing into the visible ray should start combat')
        self.record('battle')
        encounter = self.s['encounter']
        win_battle(self, encounter)
        after, reward = self.s['growth'], self.d['reward']
        for key in ('xp', 'coins'):
            self.check(after[key] - before[key] == reward[key] > 0, 'Incorrect '+key+' payout')
        if 'item' in reward:
            self.check(after['bag'] == before['bag']+[reward['item']], 'Battle drop missing')
        self.report['battle'] = dict(encounter=encounter, commands=self.d['commands'], reward=reward)
        self.record('reward')
        self.tap()
        self.expect('boat')
        self.check(self.s['growth'] == after, 'Reward changed when battle closed')
        self.resume('boat')
        self.return_home('Tab')

    def sky(self):
        self.depart(9, 'soundings')
        self.tap('i')
        self.check(self.s['film'] and self.s['film']['id']=='home_flight','Missing first flight')
        self.wait(36)
        self.record('first-flight')
        self.tap('x')
        self.expect('air')
        self.tap('i')
        self.expect('mount')
        self.tap('i')
        self.tap('z')
        self.check(self.travel['cabin'], 'No cabin in flight')
        self.resume('air')
        self.check(self.travel['cabin'], 'Lost airborne cabin')
        self.record('flying-deck')
        self.tap('z')
        self.expect('air')
        self.tap('i')
        self.expect('mount')
        self.tap('z')
        self.check(self.travel['cabin'], 'No cabin after touchdown')
        self.tap('z')
        self.tap('i')
        self.expect('air')
        self.steer('air')
        start = self.position()
        self.hold('w', 10)
        cruise = dist(self.position(), start)
        start = self.position()
        self.input('down', 'ShiftLeft')
        self.hold('w', 10)
        fast = dist(self.position(), start)
        self.check(fast > cruise > 0, 'Shift did not increase flight speed')
        self.record('air')
        latitude = self.position()[1]
        self.hold('w', 100)
        self.input('up', 'ShiftLeft')
        self.expect('air')
        wrapped = round((10*fast + self.position()[1] - latitude)/640)
        self.check(not self.s['encounter'] and self.position()[1] > latitude and wrapped >= 1,
                   'Northbound flight did not cross the map edge')
        self.report['flight'] = dict(cruise=cruise, fast=fast, crossings=wrapped)
        self.resume('air')
        self.return_home('x')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browser', choices=['chromium','webkit','firefox'], default='chromium')
    parser.add_argument('--no-shots', action='store_true')
    parser.set_defaults(paced=None, alternate=False, bypass=True)
    opts = parser.parse_args()
    opts.out.mkdir(parents=True, exist_ok=True)
    report = dict(browser=opts.browser, sha256=sha256(opts.html.read_bytes()).hexdigest(),
                  route={}, errors=[])
    with sync_playwright() as pw:
        browser = getattr(pw, opts.browser).launch(args=['--disable-audio-output'] if opts.browser == 'chromium' else [])
        report['version'] = browser.version
        page = browser.new_page(viewport={'width':960, 'height':540})
        page.add_init_script(CLOCK)
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('requestfailed', lambda req: report['errors'].append(req.url[:150]))
        driver = Overland(page, opts, None if opts.no_shots else opts.out)
        driver.report = report
        try:
            driver.sea()
            driver.sky()
        except Exception:
            report['errors'].append(traceback.format_exc())
            page.screenshot(path=opts.out/'failure.jpg', type='jpeg')
        finally:
            browser.close()
    report.update(passed=not report['errors'], ticks=driver.time)
    (opts.out/'report.json').write_text(json.dumps(report, indent=2)+'\n')
    if not report['passed']:
        raise SystemExit(report['errors'][0])
    print('PASS', report['battle'], report['flight'])


if __name__ == '__main__':
    main()
