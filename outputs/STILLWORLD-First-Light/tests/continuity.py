"""Continue a Chapter Two shortcut all the way through both next departures.

python3 tests/continuity.py --out ../review/continuity --browsers chromium webkit firefox
Use --alternate to change the wheel, shop, and ferry choices. The driver only
reads saved journals and game snapshots. All actions go through the keyboard.
"""
import argparse
import hashlib
import json
import sys
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from handoff import JOURNAL
from sounding import Sounding, Lantern, HTML, CLOCK, sync_playwright


class Continuity(Sounding):
    def journal(self, slot=2):
        suffix = {1: '', 2: '.grove', 3: '.sound', 4: '.cantor'}[slot]
        return self.page.evaluate('k => JSON.parse(localStorage.getItem(k))', JOURNAL + suffix)

    def load(self, slot, stage):
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(3)
        self.check(self.stage == 'title', 'Missing title after browser reload')
        self.tap('Digit' + str(slot))
        self.enter(stage)
        self.check(self.s['slot'] == slot, 'Selected wrong journal')

    def restore(self):
        before = self.journal()
        self.load(2, before['stage'])
        self.check(self.s['growth'] == before['growth'], 'Party or inventory changed after resume')
        self.check(self.s['flags'] == before['flags'], 'Story changed after resume')
        self.check(self.journal()['seed'] == before['seed'], 'World changed after resume')
        self.check(self.d['progress'] == before['grove'], 'Chapter checkpoint changed after resume')

    def cross(self, chapter, stage, additions):
        before = self.journal()
        self.check(self.mode == 'complete' and before['grove']['completed'], 'Missing chapter ending')
        self.check(self.s['growth'] == before['growth'], 'Current party not saved')
        self.check(self.s['flags'] == before['flags'], 'Current choices not saved')
        self.tap()
        self.enter(stage)
        self.check(self.mode == 'dialogue' and self.s['slot'] == 2, 'Wrong arrival or slot')
        self.shot(stage + '-arrival')
        self.dialogue()
        self.wait(10)
        p = self.s['growth']
        expected = dict(before['growth'], voyage=chapter, coins=before['growth']['coins'] + 90)
        self.check(p == expected, 'Inventory or travel purse changed on departure')
        self.check(self.s['flags'] == {**before['flags'], **additions}, 'Story choices not carried')
        self.check(self.journal()['seed'] == before['seed'], 'World seed not carried')
        self.check(self.mode == 'walk' and self.journal()['stage'] == stage, 'Arrival not saved')
        self.restore()
        self.check(self.mode == 'walk' and self.s['growth'] == expected, 'Arrival reward repeated')
        print('PASS transfer to', chapter, 'on slot 2', flush=True)
        return dict(stage=stage, slot=self.s['slot'], choices=additions, growth=p, reload=True)

    def passage(self):
        # Exercise a continuing party with Morrow in the lead. The shortcut
        # assumptions in Sounding.play (no prior trades or skills) don't apply.
        self.use('fish', (756, 500))
        self.use('spring')
        for k in 'deee':
            self.puzzle(k)
        self.dialogue()
        self.check(self.d['progress']['list'], 'Missing passenger list')
        self.use('case', (724, 458), (1030, 458))
        self.use('packet', (1144, 468), (1282, 471))
        self.use('tower', (1147, 406), (1012, 414), (920, 457), (705, 457), (413, 468))
        self.use('clock')
        if self.s['book']:
            self.tap('k')
        self.press('k', 'Digit3', 'e', 'Digit1', 'd', 'e', 'k')
        self.check(self.s['growth']['lineup'] == [4, 1, 2], 'Orrik did not replace Morrow')
        self.check(self.s['growth']['skills'][3:] == [2, 2], 'Lost a learned team skill')
        self.use('down')
        self.use('stores', (465, 465), (765, 471), (774, 775))
        prior = self.s['growth']
        self.use('nell')
        self.press('Tab', 'Tab', 'Tab', 'Tab', 's', 's', 's', 'e', 'e')
        if not self.opts.alternate:
            self.press('s', 's', 's', 's', 'e', 'e')
        self.tap('x')
        p = self.s['growth']
        purchases = [7] if self.opts.alternate else [7, 8]
        self.check(p['pack'] == prior['pack'] + purchases and p['weapon'][4] == len(prior['pack']),
                   'Orrik fitting not carried beside the existing purchase')
        self.check(p['weapon'][3] == prior['weapon'][3], 'Reserve lost equipment')
        if not self.opts.alternate:
            self.check(p['armor'][4] == len(p['pack']) - 1, 'Armor not equipped')
        self.restore()
        self.use('oil')
        self.use('leave', (850, 658))
        self.use('dive', (778, 772), (805, 444), (943, 422), (1110, 406), (1197, 406))
        self.use('sea', (736, 678))
        self.use('river')
        if not self.opts.alternate:
            self.fight('latch')
        self.use('arch', (836, 410))
        self.use('drain', (780, 678), (483, 638))
        self.use('bait', (748, 603), (1125, 612))
        self.gauge()
        self.use('south')
        self.use('shore')
        self.use('boat', (1198, 404))
        self.use('sisters', (743, 540))
        self.use('roll', (766, 488))
        self.check(self.d['progress']['bow'] != self.opts.alternate, 'Wrong ferry door')
        response = 'talking on the stairs' if self.opts.alternate else 'coming down that plank'
        self.check(any(response in row['line'].replace('\n', ' ').lower() for row in self.lines),
                   'The Chapter Two choice did not affect the landing')
        self.use('farewell', (761, 669))
        self.restore()
        self.check(self.mode == 'complete', 'Lost Chapter Three ending on reload')
        self.tap('r')
        self.check(self.mode == 'walk' and self.d['room'] == 'landing', 'Cannot revisit the landing')
        self.use('farewell')

    def independent(self):
        carried = self.journal()
        self.check(self.journal(1) == self.main and all(self.journal(i) is None for i in (3, 4)),
                   'Another slot was overwritten')
        for i, stage, purse in [(3, 'sound', 155), (4, 'cantor', 245)]:
            self.load(i, stage)
            self.check(self.s['growth']['coins'] == purse and not self.s['growth']['trades'],
                       'New shortcut inherited purchases')
            self.check(self.journal() == carried, 'New shortcut changed slot 2')
        self.check(self.journal(3)['stage'] == 'sound' and self.journal(4)['stage'] == 'cantor',
                   'Two shortcuts share a journal')
        others = [self.journal(i) for i in (3, 4)]
        self.restore()
        self.check(self.mode == 'walk' and self.journal(1) == self.main and
                   [self.journal(i) for i in (3, 4)] == others, 'Resuming slot 2 affected other saves')

    def test(self):
        # Occupy the campaign journal before the independent journey starts.
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(4)
        self.start_story()
        self.main = self.journal(1)
        self.check(self.main['stage'] == 'ridge' and self.s['slot'] == 1, 'Campaign not saved')
        grove = Lantern(self.page, self.opts, None)
        grove.play()
        # Lantern.play already reloaded the end card and pressed R to revisit.
        grove.press('k', 'Digit2', 's', 's', 'e', 'w', 'e', 'k')
        grove.check(any(k >= 0 for k in grove.s['growth']['gear']), 'No accessory equipped')
        grove.use('pier')
        self.wait(2)
        b = self.d['progress']
        self.check(b['north'] != self.opts.alternate, 'Wrong wheel choice')
        third = self.cross(3, 'sound', dict(ferryNorth=b['north'], boots=bool(b.get('boots')),
                                           picnic=bool(b.get('picnic'))))
        self.passage()
        fourth = self.cross(4, 'cantor', dict(bowFirst=self.d['progress']['bow'], findTicket=True))
        opening = 'Teo gave me this' if self.opts.alternate else 'the bag Hal handed me'
        self.check(any(row['stage'] == 'cantor' and opening in row['line'].replace('\n', ' ')
                       for row in self.lines), 'The ferry choice did not affect the abbey arrival')
        self.independent()
        return dict(transfers=[third, fourth], independent=True, reload=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.add_argument('--alternate', action='store_true')
    parser.add_argument('--shots', action='store_true')
    parser.set_defaults(all=False, paced=0)
    opts = parser.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    data = dict(sha256=hashlib.sha256(opts.html.read_bytes()).hexdigest(), alternate=opts.alternate, tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            row = dict(browser=name, errors=[], passed=False)
            browser = getattr(pw, name).launch(**({'args': ['--disable-audio-output']} if name == 'chromium' else {}))
            page = browser.new_page(viewport=dict(width=960, height=540))
            page.add_init_script(CLOCK)
            page.on('pageerror', lambda e: row['errors'].append(str(e)))
            try:
                driver = Continuity(page, opts, opts.out if opts.shots and name == opts.browsers[0] else None)
                row.update(driver.test())
                row['passed'] = not row['errors']
            except Exception:
                row['errors'].append(traceback.format_exc())
                page.screenshot(path=opts.out/(name+'-failure.png'))
            finally:
                browser.close()
            print(name, 'PASS' if row['passed'] else 'FAIL', *row['errors'], flush=True)
            data['tests'].append(row)
            (opts.out/'report.json').write_text(json.dumps(data, indent=2) + '\n')
    if not all(row['passed'] for row in data['tests']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
