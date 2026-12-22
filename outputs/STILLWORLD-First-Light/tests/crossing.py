"""Play Lost Property, The Night Clerk and One Good Evening using the keyboard.

python3 tests/crossing.py --out ../review/party --chapter 0 --all --shots
python3 tests/crossing.py --out ../review/transfer --chapter 4 --alternate
python3 tests/crossing.py --out ../review/prepared --chapter 7 --all --alternate
python3 tests/crossing.py --out ../review/clock --chapter 6 --paced 160

Chapter 4 tests the handoff at Skyglass, stopping on the next arrival.
Chapter 0 launches the Chapter Five shortcut and keeps that journal, equipment
and lineup through both transfers. A single chapter starts on its own title key.
All runs are in a fresh browser profile. The driver reads checkpoints and the
in-game snapshot. It never supplies a save, moves an actor or edits game state.
"""
import argparse
import hashlib
import json
import sys
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from sounding import Sounding, HTML, CLOCK, sync_playwright
from cantor import Cantor
from handoff import JOURNAL

STAGE = {5: 'quay', 6: 'city', 7: 'spire'}
TRAVELERS = ('venn', 'sable', 'pip', 'morrow', 'orrik', 'vesper', 'noll', 'hush')
FIGHTS = {5: ('trawl', 'winch'), 6: ('watch', 'clerk'), 7: ('escort', 'governor')}
PRICES = {5: 175, 6: 200, 7: 225}
PAYMENTS = {
    5: {'freight': 55, 'salvage': 90},
    6: {'pension': 65, 'register': 100},
    7: {'provisions': 70, 'regulator': 120},
}
# A saved choice should affect the next conversation as well as the journal.
# Each pair contains the second option's reply followed by the first option's.
REPLIES = {
    5: ('I kept drawing till the light went out.', 'He heard me.'),
    6: ('I gave the roll to the gate watch.', 'The box was empty by the third street.'),
    7: ('Somebody’s getting the short bed.', 'Hush, may I see your signature again?'),
}


class Crossing(Sounding):
    def __init__(self, page, opts, shots):
        super().__init__(page, opts, shots)
        self.root = shots
        self.slot = opts.chapter or 5
        self.launch = 'Digit' + str(self.slot)
        self.chapter = self.slot
        self.lead = 6 if self.slot == 5 else 7
        self.lineup = [self.lead, self.lead - 2, 2]
        self.fighters = [TRAVELERS[i] for i in self.lineup]
        self.link = 'Flotsam' if self.lead == 6 else 'Shadow Play'
        self.reloads = 0
        self.transfers = []
        self.visits = []
        self.purchases = []

    @property
    def progress(self):
        return self.d['progress']

    def shot(self, name):
        if self.shots and self.mode == 'dialogue':
            # Keep complete subtitles in review stills, even during fast playback.
            remaining = len(self.s['line']) - self.s['reveal']
            if remaining > 0:
                self.wait((remaining * 20 + 48) // 49 + 1)
        super().shot(name)

    def journal(self, slot):
        suffix = {1: '', 2: '.grove', 3: '.sound', 4: '.cantor', **{k: '.' + v for k, v in STAGE.items()}}
        return self.page.evaluate('k => JSON.parse(localStorage.getItem(k))', JOURNAL + suffix[slot])

    def restore(self):
        saved = self.journal(self.slot)
        self.check(saved and saved['stage'] == self.stage and saved['growth'] == self.s['growth'],
                   'Missing party checkpoint')
        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(2)
        self.tap(self.launch)
        self.enter(STAGE[self.chapter])
        self.check(self.s['slot'] == self.slot and self.s['growth'] == saved['growth'],
                   'Wrong journal, equipment, training or purse after reload')
        self.check(self.progress == saved['grove'] and self.s['flags'] == saved['flags'],
                   'Route or decisions lost on reload')
        self.check(self.journal(self.slot)['seed'] == saved['seed'], 'Population changed on reload')
        self.reloads += 1

    def use(self, point, *via):
        self.go(*via, point)
        print(self.d['room'], point, round(self.time / 20, 1), flush=True)
        self.visits.append(point)
        if self.opts.paced:
            self.wait(25)
        self.tap()
        if self.mode == 'dialogue':
            self.wait(32)
            self.shot(point + '-line')
        self.dialogue()
        if self.mode == 'walk':
            self.wait(12)

    def page_line(self):
        line = super().page_line()
        if self.shots and self.chapter == 7:
            shot = {'The bridge has gone. Where’s the rest of the sea?': 'crack',
                    'Anybody?': 'lost'}.get(' '.join(line.split()))
            if shot:
                self.wait(18)
                self.shot(shot)
        return line

    def formation(self):
        if self.s['book']:
            self.tap('k')
        p = self.s['growth']
        self.check(len(p['skills']) == min(self.chapter + 2, 8), 'Missing traveler')
        if self.chapter == self.slot:
            self.press('k', 'Digit3', 'e', 'd', 's', 's', 'e')
            self.check(self.s['growth']['lineup'] == self.lineup, 'Wrong reserve selected')
            self.shot('lineup')
            self.press('Digit1', 'Tab', 'Tab', 'd', 'e')
            self.shot('training')
            self.tap('k')
        p = self.s['growth']
        self.check(p['lineup'] == self.lineup and p['skills'][self.lead] == 2,
                   'Lost the leader or team attack')

    def shop(self, merchant):
        self.go(merchant)
        self.shot('shop')
        self.use(merchant)
        self.check(self.s['book'] and self.s['book']['mode'] == 'shop', 'Counter closed')
        old = self.s['growth']
        self.press(*(['Tab'] * self.lead + ['s'] * self.chapter + ['e']))
        self.check(self.s['book']['confirm'] and self.s['book']['hero'] == self.lead, 'Wrong buyer')
        self.shot('purchase')
        self.press('e', 'x')
        new = self.s['growth']
        self.check(new['pack'] == old['pack'] + [2*self.chapter + 1] and
                   new['weapon'][self.lead] == len(old['pack']) and
                   new['coins'] == old['coins'] - PRICES[self.chapter], 'Wrong purchase or change')
        self.purchases.append(dict(chapter=self.chapter, merchant=merchant, traveler=self.fighters[0],
                                   price=PRICES[self.chapter], coins=new['coins']))
        self.restore()

    def fight(self, slot):
        if self.opts.alternate and slot != FIGHTS[self.chapter][1]:
            return
        self.go(slot)
        enemy = next(m for m in self.d['monsters'] if m['slot'] == slot)
        print('Battle', slot, enemy['kind'], round(self.time / 20, 1), flush=True)
        self.shot(slot + '-field')
        self.tap('b')
        self.check(self.s['tab'] == 4, 'No field guide')
        self.wait(8)
        self.shot(slot + '-guide')
        self.press('b', 'e')
        self.check(self.d['heroes'] == self.fighters and self.d['id'] == enemy['kind'],
                   'Wrong fighters or encounter')
        self.shot(slot + '-battle')
        old = self.s['growth']
        moves = []
        for turn in range(80):
            if self.mode == 'win':
                break
            self.check(self.mode == 'command', 'Missing battle command')
            if self.opts.paced:
                self.wait(29)
            actor = self.d['heroes'][self.d['actor']]
            if not turn:
                self.check(actor == self.fighters[0], 'Field leader did not act first')
                key = 'Digit5'
            elif self.d['tonics'] and min(self.d['party']) <= 67:
                key = 'Digit4'
            elif not self.d['disabled'][1] and (actor != 'vesper' or self.d['enemyTimes'][0] > .24):
                key = 'Digit2'
            else:
                key = 'Digit1'
            self.tap(key)
            if self.mode == 'target':
                if self.d['foe'] == 0 and any(self.d['enemies'][1:]):
                    self.tap('d')
                self.tap()
            if not turn:
                self.check(self.d['link'] == self.link, 'Team attack missing')
                self.wait(13)
                self.shot(slot + '-post')
            move = self.d['action']
            if move in ('salvage', 'mimic') and move not in moves:
                self.wait(10)
                self.shot(slot + '-' + move)
            moves.append(move)
            self.wait(400, ['win', 'command', 'loss'])
        self.check(self.mode == 'win', 'Lost ' + slot)
        self.wait(25)
        self.shot(slot + '-win')
        reward = self.d['reward']
        self.battles[slot] = dict(commands=self.d['commands'], hp=self.d['party'], reward=reward,
                                  heroes=self.fighters, link=self.link, moves=sorted(set(moves)))
        self.tap()
        self.dialogue()
        p = self.s['growth']
        self.check(self.mode == 'walk' and p['clears'].get(slot) == enemy['kind']
                   and p['coins'] == old['coins'] + reward['coins'] and p['xp'] == old['xp'] + reward['xp'],
                   'Lost battle receipt for ' + slot)
        self.check(all(m['slot'] != slot for m in self.d['monsters']), 'Defeated patrol still visible')

    def solve(self, point, lock, sequence, hints='re' * 14, *, destination=None):
        self.use(point)
        self.check(self.mode == 'lock' and self.d.get('lock') == lock, 'Missing ' + lock)
        self.shot(lock)
        # Each of these starts at the left dial or weight. Its first move
        # changes the saved pieces while leaving the cursor on the left.
        if self.opts.all and not self.opts.paced and lock in ('ballast', 'twins', 'gears'):
            self.puzzle('r' if self.opts.alternate else sequence[0])
            if self.opts.alternate and lock != 'twins':
                self.puzzle()
            saved = self.progress['work'][lock]
            self.tap('x')
            self.restore()
            self.use(point)
            self.check(self.mode == 'lock' and self.progress['work'][lock] == saved, 'Lost ' + lock)
            sequence = sequence[1:]
            if lock == 'twins':
                hints = hints[1:]
        for key in (hints if self.opts.alternate else sequence):
            if self.mode != 'lock':
                break
            self.puzzle(key)
        self.check(self.mode != 'lock', 'Could not solve ' + lock)
        self.dialogue()
        self.check(self.mode == 'walk', 'Did not return from ' + lock)
        if destination:
            self.check(self.d['room'] == destination, 'Wrong destination after ' + lock)

    def quay(self):
        self.use('noll', (752, 751))
        self.formation()
        self.go((746, 748), (679, 619), (668, 596))
        if self.opts.all:
            self.use('crate')
        self.use('store', (663, 606), (667, 351))
        self.shop('kit')
        if self.opts.all:
            self.use('bottle')
        self.use('hose')
        self.use('out', (835, 675))
        self.go((668, 343))
        if self.opts.all:
            self.use('lunch')
        self.use('dock', (1120, 341))
        self.shot('dock')
        self.go((834, 712))
        self.fight('voyageWild4')
        self.solve('winchLock', 'ballast', 'ededde')
        if self.opts.all:
            self.use('old')
        self.fight('voyageWild5')
        self.fight('trawl')
        self.use('chain')
        self.use('bell')
        self.shot('wreck')
        if self.opts.alternate:
            self.use('blue', (832, 716))
            self.use('red')
            self.check(self.progress['prepared'], 'Boss preparation did not register')
        self.fight('winch')
        if self.opts.all:
            self.use('chest')
        self.solve('spool', 'splice', 'eddeaede')
        self.use('up', (838, 700))
        self.use('pier', (832, 714))
        self.use('coach', (1080, 345), (820, 348))
        return 'owner'

    def city(self):
        self.use('hush')
        self.formation()
        if self.opts.all:
            self.use('clock')
        self.use('paper')
        self.shop('ivo')
        if self.opts.all:
            self.use('pen')
        self.use('parcel')
        self.use('out', (835, 675))
        if self.opts.all:
            self.use('widow', (823, 546))
        self.use('stairs', (1300, 530))
        self.shot('arcade')
        self.go((833, 614))
        self.fight('voyageWild6')
        self.use('west')
        self.use('east')
        self.fight('voyageWild7')
        if self.opts.all:
            self.use('view')
        self.fight('watch')
        self.solve('noon', 'twins', 'wwdse', 'rrre')
        self.use('hall')
        self.shot('hall')
        if self.opts.alternate:
            self.use('seal', (830, 721))
            self.use('flag')
            self.check(self.progress['prepared'], 'Boss preparation did not register')
        self.fight('clerk')
        if self.opts.all:
            self.use('pension')
        self.use('roll')
        self.solve('desk', 'press', 'deaedde')
        self.use('arch', (830, 710))
        self.use('return')
        self.use('night', (1300, 530), (830, 622))
        return 'name'

    def spire(self):
        self.formation()
        self.use('kitBoat', (813, 697))
        self.shop('kit')
        if self.opts.all:
            self.use('screw')
        self.use('supper')
        self.use('out', (835, 675))
        if self.opts.all:
            self.use('tide', (534, 576))
        self.use('horn', (828, 544))
        self.use('lock')
        self.shot('gears-floor')
        self.go((822, 664))
        if self.opts.all:
            self.use('catwalk')
        self.fight('voyageWild8')
        self.use('ivory')
        self.fight('voyageWild9')
        self.use('jade')
        self.fight('escort')
        self.solve('scarlet', 'gears', 'edeede')
        self.use('north', (839, 414))
        self.shot('engine')
        if self.opts.alternate:
            self.use('brake', (835, 709))
            self.use('cut')
            self.check(self.progress['prepared'], 'Boss preparation did not register')
        self.fight('governor')
        delivery = len(self.lines)
        self.solve('wind', 'load', 'deaedde', destination='lane')
        self.check('We’re all on the delivery sheet too.' in ' '.join(' '.join(row['line'].split()) for row in self.lines[delivery:]), 'Missing reason for group return')
        self.wait(14)
        self.shot('lane')
        self.use('fenn', (836, 686))
        if self.opts.all:
            self.use('pie')
        self.use('home')
        self.shot('home')
        visit = len(self.lines)
        self.use('dad')
        kitchen = ' '.join(' '.join(row['line'].split()) for row in self.lines[visit:])
        self.check('The ferry went without me. I heard it go.' in kitchen, 'Missed the reply at the bench')
        if self.opts.all:
            self.use('kettle')
        self.use('soup')
        self.shot('supper')
        self.use('street', (838, 702))
        self.shot('street')
        before = len(self.lines)
        self.use('tower', (569, 509), (308, 494))
        self.check(self.d['room'] == 'red' and self.s['flags'].get('broken'), 'World did not change')
        self.check_reply(before, self.progress['warn'], ('All hands out of the lower works.', 'All boats clear.'))
        self.wait(20)
        self.shot('pip')
        self.tap('y')
        self.check(self.s['tab'] == 1, 'Missing post-disaster atlas')
        self.shot('after-map')
        self.tap('h')
        self.use('letters', (805, 543), (1078, 550))
        if self.opts.all:
            self.use('box')
        self.use('westGate', (1080, 552), (835, 529), (541, 501))
        return 'warn'

    def check_reply(self, first, selected, pair):
        spoken = ' '.join(' '.join(row['line'].split()) for row in self.lines[first:])
        self.check(pair[selected] in spoken and pair[not selected] not in spoken,
                   'Missing reply to the player’s decision: ' + pair[selected])

    def arrival(self, chapter):
        self.chapter = chapter
        first_line = len(self.lines)
        if self.root and not self.opts.chapter:
            self.shots = self.root / str(chapter)
            self.shots.mkdir(exist_ok=True)
        if chapter == self.slot:
            self.tap(self.launch)
            prior = None
        else:
            prior = self.journal(self.slot)
            self.tap()
        self.enter(STAGE[chapter])
        self.check(self.s['slot'] == self.slot, 'Changed save slot')
        self.wait(25)
        self.shot('opening')
        self.dialogue()
        self.wait(9)
        self.shot('arrival')
        p = self.s['growth']
        self.check(p['voyage'] == chapter and self.mode == 'walk', 'Arrival failed')
        if prior is None:
            base_xp = self.page.evaluate('n => TrailGrowth.thresholds[2*(n-1)]', chapter)
            self.check(p['coins'] == 65 + (chapter - 2) * 90 and p['xp'] == base_xp and not p['pack'],
                       'Wrong shortcut purse or story progress')
        else:
            before = prior['growth']
            self.check(p == dict(before, voyage=chapter, coins=before['coins'] + 90),
                       'Gear or training lost on chapter change')
            choice, key = {5: ('voice', 'stay'), 6: ('owner', 'owner'), 7: ('name', 'name')}[chapter]
            selected = prior['grove'][key]
            self.check(self.s['flags'][choice] == selected, 'Story choice changed on departure')
            self.check(self.journal(self.slot)['seed'] == prior['seed'], 'World seed lost')
            self.check_reply(first_line, selected, REPLIES[chapter])
            self.transfers.append(dict(chapter=chapter, slot=self.slot, coins=p['coins'],
                                       choice=choice, selected=selected, reply=REPLIES[chapter][selected]))
            self.restore()

    def handoff(self):
        # The earlier driver leaves the player back at the observatory.
        # Re-read the last exposure, then continue on the Chapter Four key.
        fourth = Cantor(self.page, self.opts, self.shots)
        result = fourth.play()
        fourth.use('glass')
        fourth.check(fourth.mode == 'complete', 'Cannot return to the Chapter Four ending')
        self.wait(2)
        self.arrival(5)
        self.check(self.journal(5) is None, 'The Chapter Five shortcut inherited the Chapter Four save')
        return dict(result, slot=self.slot, transfers=self.transfers, arrival=self.d['room'],
                    arrivalCoins=self.s['growth']['coins'], reply=self.transfers[0]['reply'])

    def play(self):
        if self.slot == 4:
            return self.handoff()
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(4)
        self.shot('title')
        chapters = []
        for chapter in ([self.slot] if self.opts.chapter else STAGE):
            start, first, seen = self.time, len(self.lines), len(self.visits)
            self.arrival(chapter)
            choice = getattr(self, STAGE[chapter])()
            self.check(self.mode == 'complete' and self.progress['completed'], 'Missing chapter ending')
            if choice:
                self.check(self.progress[choice] != self.opts.alternate, 'Incorrect choice for ' + choice)
            self.wait(14)
            self.shot('ending')
            self.restore()
            self.check(self.mode == 'complete' and self.progress['completed'], 'Lost chapter ending on reload')
            expected = [*FIGHTS[chapter], *['voyageWild' + str(j) for j in range(2*chapter-6, 2*chapter-4)]]
            victories = [item for item in expected if item in self.battles]
            self.check(len(victories) == (1 if self.opts.alternate else 4), 'Wrong number of encounters')
            payments = {key: self.s['growth']['grants'].get(key) for key in PAYMENTS[chapter]}
            if self.opts.all:
                self.check(payments == PAYMENTS[chapter], 'Wrong payment after reload')
            chapters.append(dict(chapter=chapter, seconds=(self.time-start)/20,
                                 words=sum(len(row['line'].split()) for row in self.lines[first:]),
                                 coins=self.s['growth']['coins'], payments=payments, fights=victories,
                                 visits=self.visits[seen:], decision=choice, selected=self.progress.get(choice)))
        self.tap('r')
        self.dialogue()
        self.check(self.mode == 'walk' and self.progress['completed'], 'Cannot revisit')
        self.check(all(self.journal(slot) is None for slot in range(1, 8) if slot != self.slot),
                   'Another journey was overwritten')
        return dict(seconds=self.time/20, words=sum(row['words'] for row in chapters), chapters=chapters,
                    fights=self.battles, coins=self.s['growth']['coins'], completed=True, reload=True,
                    reloads=self.reloads, transfers=self.transfers, purchases=self.purchases, slot=self.slot)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chapter', type=int, choices=[0, 4, 5, 6, 7], default=0)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--alternate', action='store_true', help='Choose alternate branches, prepare and fight the chapter bosses.')
    parser.add_argument('--all', action='store_true', help='Visit additional optional stops.')
    parser.add_argument('--paced', type=int, default=0, help='Model dialogue at this many words per minute.')
    parser.add_argument('--shots', action='store_true')
    opts = parser.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    data = dict(sha256=hashlib.sha256(opts.html.read_bytes()).hexdigest(), chapter=opts.chapter,
                prepared=opts.alternate, pace=opts.paced, all=opts.all, tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            row = dict(browser=name, errors=[], passed=False)
            browser = getattr(pw, name).launch(args=['--disable-audio-output'] if name == 'chromium' else [])
            page = browser.new_page(viewport=dict(width=960, height=540))
            page.add_init_script(CLOCK)
            page.on('pageerror', lambda e: row['errors'].append(str(e)))
            page.on('request', lambda r: row['errors'].append(r.url[:95]) if r.url.startswith('http') else None)
            driver = Crossing(page, opts, opts.out if opts.shots and name == opts.browsers[0] else None)
            try:
                row.update(driver.play())
                row['passed'] = not row['errors']
            except Exception:
                row['errors'].append(traceback.format_exc())
                page.screenshot(path=opts.out/(name + '-failure.png'))
            finally:
                browser.close()
            print(name, 'PASS' if row['passed'] else 'FAIL', row.get('seconds'), *row['errors'], flush=True)
            data['tests'].append(row)
            (opts.out/'report.json').write_text(json.dumps(data, indent=2) + '\n')
    if not all(row['passed'] for row in data['tests']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
