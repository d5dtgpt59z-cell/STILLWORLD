"""Keyboard playthrough for IX–XI. Imports route(g, chapter) into longer campaigns.

python3 tests/early.py --out ../../work/finish/early/direct --all --shots
python3 tests/early.py --chapter 10 --alternate --out ../../work/finish/early/parents
python3 tests/early.py --out ../../work/finish/early/fights
"""
import argparse
import json
from pathlib import Path
import sys
import traceback

sys.dont_write_bytecode = True
from crossing import Crossing, STAGE, CLOCK, sync_playwright

STAGE.update({8: 'round', 9: 'soundings', 10: 'branches', 11: 'depths', 12: 'station'})
DECISION = {9: 'chartPublic', 10: 'childrenFirst', 11: 'carFirst'}
HOME = {9: [1], 10: [3], 11: [4, 5]}
LAST = {9: 'platform', 10: 'families', 11: 'rail'}


def route(g, n, full=False, combat=None):
    """From arrival scene or initial field to the end slate, no slot assumptions."""
    g.chapter = n
    g.enter(STAGE[n])
    g.dialogue()
    g.wait(10)
    g.shot(STAGE[n])
    use = g.use
    combat = combat or g.fight

    def puzzle(point, lock, seq):
        use(point)
        g.check(g.mode == 'lock' and g.d['lock'] == lock, 'Missing ' + lock)
        g.shot('bench-' + lock)
        if full:
            # Reject an empty confirmation, then save a real partial move.
            g.tap()
            g.check(g.mode == 'lock' and g.d['msg'], 'No error on premature ' + lock)
            g.tap('r')
            g.press(*{'free': 'ae', 'drain': 'de', 'baskets': 'aeae'}.get(lock, 'w'))
            prior = g.d['work']
            g.check(any(prior) and g.mode == 'lock', 'No partial input for ' + lock)
            g.tap('x')
            g.restore()
            use(point)
            g.check(g.d['lock'] == lock and g.d['work'] == prior, 'Mechanism lost')
            g.tap('r')
        g.press(*seq)
        g.dialogue()
        g.check(g.mode == 'walk', 'Still at ' + lock)

    def trade(point):
        use(point)
        g.check(g.s['book'] and g.s['book']['mode'] == 'shop', 'Closed ' + point)
        g.shot('shop-' + point)
        g.tap('x')

    if n == 9:
        if full:
            use('outfitter')
            trade('kit')
            use('screw')
            use('supper')
            use('out', (838, 706))
            use('upperBell')
        use('office')
        use('coil')
        puzzle('crane', 'winch', 'wwdwe')
        if full:
            combat('voyageWild12')
        use('steps')
        g.shot('saltmead')
        if full:
            use('oven')
        if full:
            combat('voyageWild13')
        if g.opts.alternate:
            use('capstan')
            puzzle('lowerBell', 'free', 'aedede')
        combat('leviathan')
        use('survey')
    elif n == 10:
        use('workshop', (747, 710), (603, 530))
        use('tansy')
        if full:
            trade('tansy')
            use('armor')
            use('parcel')
        use('out', (843, 696))
        if full:
            use('inn', (609, 494))
            use('rag')
            g.go((625, 525), (383, 481))
        use('west', (128, 479))
        puzzle('pool', 'marks', 'wdse')
        if full:
            use('stone', (230, 667))
            use('cache', (304, 281), (837, 256))
            combat('voyageWild14')
        use('treeDoor', (831, 668))
        g.shot('crossing')
        if full:
            combat('voyageWild15')
        if g.opts.alternate:
            use('amber', (824, 655))
            puzzle('blue', 'baskets', 'aeaedede')
        combat('briar')
        use('families')
        use('lamps')
    else:
        g.go((1191, 412))
        if full:
            combat('voyageWild16')
            use('stores', (854, 419), (794, 563), (754, 740))
            trade('nell')
            use('rope')
            use('oil')
            use('leave', (840, 698))
            g.go((785, 612))
        use('bells')
        use('tower')
        puzzle('clock', 'wheel', 'dwwdwe')
        if full:
            use('bed')
        use('toy')
        use('down', (833, 707))
        use('dive', (683, 453), (1193, 414))
        use('vesper', (834, 752))
        g.shot('pressure')
        if full:
            combat('voyageWild17')
        if g.opts.alternate:
            use('red')
            puzzle('blue', 'drain', 'deaedede')
        combat('diver')
        use('cylinder')
    g.check(g.progress[DECISION[n]] == (not g.opts.alternate), 'Wrong decision')
    for i in HOME[n]:
        g.check(g.progress['joined' + str(i)] and i in g.s['growth']['recovered'], 'Missing traveler')
    if full:
        g.check('cache' + str(n) in g.s['growth']['grants'], 'Missing purse')
    g.check(g.progress['won'], 'Missing boss victory')
    g.check(('prep' + str(n) in g.s['growth']['grants']) == g.opts.alternate, 'Preparation mismatch')
    use(LAST[n])
    g.check(g.mode == 'complete', 'Missing ending')
    g.shot(STAGE[n] + '-end')


class Early(Crossing):
    def check(self, condition, message):
        if not condition:
            raise AssertionError((message, self.stage, self.mode, self.s.get('goal'),
                                  self.d.get('room'), self.d.get('x'), self.d.get('y'),
                                  self.d.get('near'), self.d.get('lock'), self.d.get('work')))

    def restore(self):
        previous = self.journal(self.slot)
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(3)
        self.check(self.s['titleMenu']['lastJourney'] == self.slot, 'Wrong slot')
        self.tap()
        self.enter(STAGE[self.chapter])
        self.check(self.s['growth'] == previous['growth'], 'Growth or purse changed')
        self.check(self.s['flags'] == previous['flags'], 'Decisions changed')
        self.check(self.progress == previous['grove'], 'Chapter changed')
        self.reloads += 1

    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(3)
        self.press('c', 'd', *('s' * (self.slot - 9)))
        self.check(self.s['chapterSelect'] == self.slot, 'Book opened on wrong page')
        self.tap()
        from late import Late

        def fight(slot):
            Late.late_fight(self, slot)
            self.battles[slot] = self.s['growth']['clears'][slot]
        for n in range(self.slot, self.slot + 1 if self.opts.chapter else 12):
            route(self, n, self.opts.all, fight)
            self.restore()
            self.check(self.mode == 'complete', 'Ending lost')
            self.tap('r')
            self.check(self.mode == 'walk', 'Revisit failed')
            self.use(LAST[n])
            self.check(self.mode == 'complete', 'Revisit cannot end')
            previous = self.s['growth']
            self.tap()
            self.enter(STAGE[n+1])
            self.check(self.s['slot'] == self.slot, 'Changed slot')
            self.check(self.s['flags'][DECISION[n]] == (not self.opts.alternate), 'Choice lost')
            for key in ('recovered', 'pack', 'grants', 'lineup', 'weapon', 'armor'):
                self.check(self.s['growth'][key] == previous[key], 'Changed ' + key)
        self.check(not any(self.journal(n) for n in range(1, 13) if n != self.slot), 'Other slot touched')
        return dict(slot=self.slot, through=self.stage, reloads=self.reloads, visits=self.visits, battles=self.battles,
                    choices=self.s['flags'], received=self.s['growth']['recovered'], grants=self.s['growth']['grants'])


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument('--out', type=Path, required=True)
    arg.add_argument('--html', type=Path, default=Path(__file__).resolve().parents[1] / 'index.html')
    arg.add_argument('--chapter', type=int, choices=[0, 9, 10, 11], default=0)
    arg.add_argument('--all', action='store_true')
    arg.add_argument('--alternate', action='store_true')
    arg.add_argument('--combat', action='store_true', help=argparse.SUPPRESS)  # Legacy invocation. Bosses always fight.
    arg.add_argument('--shots', action='store_true')
    arg.add_argument('--browser', default='chromium')
    opts = arg.parse_args()
    opts.paced = False
    opts.out.mkdir(exist_ok=True, parents=True)
    continuous = not opts.chapter
    if continuous:
        opts.chapter = 9
    report = dict(errors=[], passed=False, browser=opts.browser)
    with sync_playwright() as pw:
        browser = getattr(pw, opts.browser).launch(args=['--disable-audio-output'] if opts.browser == 'chromium' else [])
        page = browser.new_page(viewport=dict(width=960, height=540))
        page.on('pageerror', lambda e: report['errors'].append(str(e)))
        page.add_init_script(CLOCK)
        try:
            game = Early(page, opts, opts.out if opts.shots else None)
            if continuous:
                opts.chapter = 0
            report.update(game.play())
            report['passed'] = not report['errors']
        except Exception:
            report['errors'].append(traceback.format_exc())
            page.screenshot(path=opts.out / 'failure.png')
        finally:
            browser.close()
    (opts.out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(report['passed'], *report['errors'])
    if not report['passed']:
        sys.exit(1)


if __name__ == '__main__':
    main()
