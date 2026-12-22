"""Keyboard-only review of STILLWORLD's training, gear, reserves and outfitter.

python3 tests/wardrobe.py --out ../review/wardrobe --browsers chromium webkit firefox
Use --html index.html to review the editable source. Each browser starts fresh.
The frame driver advances time and the game owns the party, RNG and checkpoints.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
from crossing import Crossing, TRAVELERS, CLOCK, HTML, sync_playwright


class Wardrobe(Crossing):
    @property
    def party(self):
        return self.s['growth']

    def book(self, mode, **fields):
        b = self.s['book']
        self.check(self.mode == 'paused' and b and b['mode'] == mode, 'Expected ' + mode)
        for name, value in fields.items():
            self.check(b[name] == value, f'{mode} expected {name} = {value}')
        return b

    def capture(self, name):
        self.wait(10)
        self.shot(name)

    def recruit(self):
        self.tap('Digit2')
        self.enter('bough')
        self.dialogue()
        self.wait(9)
        self.use('morrow', (747, 664))
        self.book('lineup', row=0, bench=0)
        self.capture('first-reserve')
        self.tap()
        self.check(self.party['lineup'] == [3, 1, 2], 'First reserve not on the field')
        self.capture('first-swap')
        self.tap()
        self.check(self.party['lineup'] == [0, 1, 2], 'Cannot undo first swap')
        self.tap('k')
        self.check(self.mode == 'walk', 'Recruitment did not return to the field')
        self.press('h', 'r')
        self.enter('title')

    def outfitter(self):
        self.tap('Digit7')
        self.enter('spire')
        self.dialogue()
        self.wait(8)
        self.check(len(self.party['skills']) == len(TRAVELERS), 'Missing a traveler')
        self.use('kitBoat', (813, 697))
        self.use('kit')
        self.book('shop', side=0, hero=0, row=0)
        self.capture('outfitter')
        initial = self.party
        self.tap()
        self.book('shop', confirm=True)
        self.capture('offer')
        self.press('Tab', 's', 'd', 'Digit2')
        self.book('shop', confirm=True, row=0, hero=0, side=0)
        self.tap('x')
        self.book('shop', confirm=False)
        self.check(self.party == initial, 'Purchase preview charged coins')
        # Buy a grip and armor. Sell selection must target the grip owner
        # even after Tab changes the active buyer.
        self.press('e', 'e', *(['s'] * 9), 'e', 'e')
        bought = self.party
        self.check(bought['coins'] == initial['coins'] - 105 and bought['pack'] == [0, 4]
                   and bought['weapon'][0] == 0 and bought['armor'][0] == 1, 'Wrong goods')
        self.press('Tab', 'd', 'e')
        self.book('shop', side=1, confirm=False, row=0, hero=1)
        self.check(self.party == bought, 'Worn item sold')
        self.capture('sale-blocked')
        self.tap('Digit2')
        self.book('gear', hero=0, row=0)
        self.capture('owner')
        self.press('e', 'w')
        self.book('gear', bag=-1)
        self.capture('remove')
        self.press('e', 'x')
        self.book('shop', side=1, row=0)
        spare = self.party
        self.check(spare['weapon'][0] == -1, 'Did not remove weapon')
        self.tap()
        self.book('shop', confirm=True)
        self.capture('sale-confirm')
        self.tap('x')
        self.check(self.party == spare, 'Canceled sale removed gear')
        self.press('e', 'e')
        p = self.party
        self.check(p['pack'] == [4] and p['armor'][0] == 0 and p['coins'] == bought['coins'] + 20,
                   'Sale price or armor index changed')
        self.capture('sold')
        # The end of Kit's stock contains the Sun lance. Buy that for Venn,
        # the Swift braid for Pip, and an extra tonic flask for every battle.
        self.press('a', *(['s'] * 7), 'e')
        self.book('shop', confirm=True, row=7, hero=0)
        self.capture('sun-lance')
        self.press('e', 'Tab', 'Tab', *(['w'] * 6), 'e', 'e', 'w', 'w')
        self.capture('flask')
        self.press('e', 'e', 'x')
        p = self.party
        self.check(self.mode == 'walk' and p['pack'] == [4, 15, 1] and p['stock'] == 1
                   and p['weapon'][:3] == [1, -1, 2] and p['coins'] == initial['coins'] - 385,
                   'Unexpected pack, weapon owner or wallet')
        return p['coins']

    def equipment(self):
        before = self.s
        self.press('h', 's', 'e', 'Digit2')
        self.book('gear', hero=2, row=0)
        self.press('a', 'a')
        self.book('gear', hero=0, row=0)
        self.press('e', 's')
        self.book('gear', hero=0, bag=2)
        self.capture('compare-weapon')
        self.tap('x')
        self.check(self.party == before['growth'], 'Preview swapped a weapon')
        self.press('s', 'e')
        self.book('gear', row=1, bag=0)
        self.capture('compare-armor')
        self.press('x', 's', 'e', 's', 'e')
        # Equip a second accessory, then swap those two in one action.
        self.press('Tab', 'e', 's', 's', 'e', 'e', 'w')
        self.book('gear', hero=1, row=2, bag=0)
        self.check(self.party['gear'][:2] == [0, 1], 'Accessory preview changed ownership')
        self.capture('swap-accessories')
        self.tap()
        self.check(self.party['gear'][:2] == [1, 0], 'Previous accessory did not transfer')
        self.press('a', 'Digit1', 's', 'e')
        self.check(self.party['skills'][0] == 0, 'Prerequisite bypassed')
        self.capture('prerequisite')
        self.press('w', 'e', 'd', 'e')
        self.check(self.party['skills'][0] == 1, 'Overspent the one training point')
        self.capture('spent')
        self.press('a', 'e', 'd', 'e')
        self.check(self.party['skills'][0] == 2, 'Training refund or team skill failed')
        self.press('a', 'w', 'e')
        self.book('training', bag=1)
        self.capture('training-bag')
        self.press('x', 'Digit1')
        for i, name in enumerate(TRAVELERS):
            self.book('training', hero=i)
            self.tap('d')
            self.capture('training-' + name)
            self.tap('Digit2')
            self.book('gear', hero=i)
            self.capture('equipment-' + name)
            self.press('Tab', 'Digit1')
        self.book('training', hero=0)
        self.tap('x')
        self.check(self.s['pause']['page'] == 'home' and self.s['pause']['selected'] == 'party',
                   'Party left pause unexpectedly')
        self.tap('h', 0)
        self.check(self.mode == before['mode'] and self.s['elapsed'] == before['elapsed'],
                   'Game time advanced in equipment')

    def reserves(self):
        self.press('k', 'Digit3')
        self.book('lineup', row=0, bench=0)
        self.capture('reserves')
        before = self.party
        for bench, hero in enumerate(range(7, 2, -1)):
            self.book('lineup', bench=bench)
            self.tap()
            self.check(self.party['lineup'] == [hero, 1, 2], 'Wrong reserve entered')
            self.capture('lead-' + TRAVELERS[hero])
            self.tap()
            self.check(before == self.party, 'Undo changed roster or personal gear')
            self.tap('s')
        self.press('e', 'd', 's', 's', 'e')
        self.check(self.party['lineup'] == [7, 5, 2], 'Could not select another slot')
        self.capture('lineup')
        self.tap('k')
        self.restore()
        self.check(self.party['lineup'] == [7, 5, 2] and self.d['room'] == 'kitBoat',
                   'Outfitter checkpoint did not persist')

    def battle(self):
        self.use('supper')
        self.use('out', (835, 675))
        self.use('horn', (828, 544))
        self.use('lock')
        self.go((822, 664), 'voyageWild8')
        self.tap()
        self.check(self.mode == 'command' and self.d['heroes'] == ['hush', 'vesper', 'pip']
                   and self.d['tonics'] == 5, 'Formation or flask lost before battle')
        self.press('t', 'Digit1')
        if self.mode == 'target':
            self.tap()
        self.wait(4)
        self.check(self.mode == 'action' and self.s['timing'] == 'active', 'No active action')
        before = self.s
        self.press('k', 'e')
        self.book('training', readOnly=True)
        self.capture('locked-training')
        self.press('Digit2', 'e')
        self.book('gear', readOnly=True, bag=None)
        self.capture('locked-equipment')
        self.press('Digit3', 'e')
        self.book('lineup', readOnly=True)
        self.capture('locked-lineup')
        self.tap('k', 0)
        self.check(self.party == before['growth'] and self.s['elapsed'] == before['elapsed']
                   and self.d == before['detail'], 'Action advanced or equipment changed during ATB pause')
        self.wait(3)
        self.check(self.d['time'] > before['detail']['time'], 'Action failed to resume')
        return self.d['heroes']

    def review(self):
        self.page.add_init_script(CLOCK)
        self.page.goto(self.opts.html.resolve().as_uri(), timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=75, timeout=90000)
        self.wait(3)
        self.recruit()
        coins = self.outfitter()
        self.equipment()
        self.reserves()
        return dict(travelers=TRAVELERS, reserveSwaps=5, coinsAfterShop=coins,
                    reloads=self.reloads, activeBattle=self.battle())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.set_defaults(chapter=7, alternate=False, paced=None, all=False)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with args.html.open('rb') as stream:
        report = dict(htmlHash=hashlib.file_digest(stream, 'sha256').hexdigest(), tests=[])
    with sync_playwright() as pw:
        for engine in args.browsers:
            browser = getattr(pw, engine).launch()
            shots = args.out / engine
            shots.mkdir(exist_ok=True)
            errors = []
            try:
                page = browser.new_page(viewport={'width': 960, 'height': 540})
                page.on('pageerror', lambda exc: errors.append(str(exc)))
                page.on('request', lambda req: errors.append(req.url[:130]) if req.url.startswith('http') else None)
                summary = Wardrobe(page, args, shots).review()
                assert not errors, errors
                report['tests'].append(dict(browser=engine, passed=True, errors=errors, **summary))
                (args.out / 'wardrobe.json').write_text(json.dumps(report, indent=2) + '\n')
                print(engine, 'PASS', summary, flush=True)
            except Exception:
                print('Browser errors', errors, flush=True)
                page.screenshot(path=shots / 'failure.png')
                raise
            finally:
                browser.close()
