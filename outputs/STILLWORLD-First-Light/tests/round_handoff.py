"""Play Chapter Seven into Eight with real keyboard saves and both warning choices.

python3 tests/round_handoff.py --out ../../work/eight/transfer/source
python3 tests/round_handoff.py --out ../../work/eight/transfer/upgrade \
    --previous ../../work/eight/before.html --html ../../work/eight/STILLWORLD-First-Light.html

By default load the unpacked index. For an upgrade, supply two self-contained
HTML builds. Only a private copy changes on disk, at the Chapter Seven card.
No game state or browser storage is injected. Each route starts in a fresh profile.
"""
import argparse
import hashlib
import json
import shutil
import sys
import tempfile
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from crossing import CLOCK, Crossing, JOURNAL, PAYMENTS, sync_playwright

SOURCE = Path(__file__).resolve().parents[1] / 'index.html'
REPLIES = ('Fourteen sets of boot prints from the lower works.',
           'Kit’s chalked an arrow under the pilots’ flag.')


def digest(path):
    with path.open('rb') as src:
        return hashlib.file_digest(src, 'sha256').hexdigest()


class RoundHandoff(Crossing):
    def shot(self, name):
        if name in {'ending', 'resume-ending', 'reply', 'arrival', 'notes', 'two-slots',
                    'reloaded', 'cutting'}:
            super().shot(name)

    def journal(self, slot):
        if slot == 8:
            return self.page.evaluate('k => JSON.parse(localStorage.getItem(k))', JOURNAL + '.round')
        return super().journal(slot)

    def page_line(self):
        line = super().page_line()
        if self.stage == 'round' and self.s['slot'] == 7 and any(
                word in line for word in ('Fourteen sets', 'Kit’s chalked')):
            self.shot('reply')
        return line

    def assert_saved(self, before):
        self.check(self.stage == 'round' and self.mode == 'walk' and self.d['room'] == 'red'
                   and self.progress.get('seen_red'), 'Pip did not arrive at Redpost')
        self.check(self.s['quick'] and self.s['slot'] == 7 and self.s['checkpoint'] == 'round',
                   'Transfer left the original shortcut')
        expected = dict(before['growth'], voyage=8, reunited=False, pets={}, companion=None)
        flags = dict(before['flags'], broken=True, warnPilots=before['grove']['warn'])
        saved = self.journal(7)
        self.check(saved['stage'] == 'round' and saved['seed'] == before['seed']
                   and saved['tide'] == before['tide'], 'Wrong stage, world seed or tide')
        self.check(saved['growth'] == self.s['growth'] == expected,
                   'Crew, balances, equipment, training or receipts changed')
        self.check(saved['flags'] == self.s['flags'] == flags, 'Choice or earlier flag changed')
        self.check(saved['grove'] == self.progress, 'Arrival checkpoint differs from field')
        self.check(all(self.journal(i) is None for i in range(1, 7)), 'Another save was created')
        return saved

    def play(self):
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(4)
        self.arrival(7)
        self.spire()
        self.wait(15)
        self.check(self.mode == 'complete' and self.progress['completed'], 'Missing ending')
        self.shot('ending')
        previous = self.journal(7)
        warn = previous['grove']['warn']
        self.check(warn is (not self.opts.alternate), 'Wrong warning selected')
        growth = previous['growth']
        self.check(growth['lineup'] == self.lineup and len(growth['skills']) == 8
                   and growth['skills'][7] == 2 and growth['pack'] == [15]
                   and growth['weapon'][7] == 0 and growth['grants'] == PAYMENTS[7],
                   'Invalid crew, kit, training or rewards before departure')
        self.check(len(self.battles) == (0 if self.opts.alternate else 4), 'Wrong encounter count')

        if self.opts.previous:
            shutil.copyfile(self.opts.release, self.opts.html)
        self.restore()
        self.check(self.mode == 'complete' and self.s['growth'] == growth and
                   self.progress == previous['grove'] and self.s['flags'] == previous['flags'],
                   'Chapter Seven card lost during reload or upgrade')
        self.shot('resume-ending')
        self.check(self.journal(8) is None, 'Shortcut 8 was already populated')

        first = len(self.lines)
        self.tap('e')
        self.enter('round')
        self.check(self.mode == 'dialogue', 'Missing opening conversation')
        self.dialogue()
        self.check_reply(first, warn, REPLIES)
        self.wait(12)
        saved = self.assert_saved(previous)
        self.check(self.journal(8) is None, 'Direct shortcut inherited this transfer')
        self.shot('arrival')
        self.tap('j')
        self.check(self.s['tab'] == 2, 'Field notes missing')
        self.wait(8)
        self.shot('notes')
        self.tap('h')

        # Make a different real save on 8, then resume the transfer on 7.
        self.press('h', 'r')
        self.enter('title')
        self.tap('Digit8')
        self.enter('round')
        self.dialogue()
        other = self.journal(8)
        self.check(other and self.s['slot'] == 8 and other['growth'] == self.s['growth']
                   and not other['growth']['pack'] and other['flags']['warnPilots'],
                   'Direct shortcut did not start independently')
        self.check(self.journal(7) == saved, 'Direct shortcut overwrote the transferred journal')

        self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=40)
        self.wait(4)
        self.shot('two-slots')
        self.tap('Digit7')
        self.enter('round')
        restored = self.assert_saved(previous)
        self.check(restored['grove'] == saved['grove'], 'Position or arrival progress changed')
        self.check(self.journal(8) == other, 'Resume overwrote the separate Chapter Eight slot')
        self.wait(12)
        self.shot('reloaded')
        self.use('gate')
        self.check(self.mode == 'walk' and self.d['room'] == 'cutting'
                   and self.journal(7)['grove']['room'] == 'cutting'
                   and self.journal(8) == other, 'Cannot continue the transferred save')
        self.shot('cutting')
        return dict(slot=7, choice=warn, reply=REPLIES[warn], fights=list(self.battles),
                    growth=growth, flags=restored['flags'], resume=restored['grove'],
                    afterGate=self.d['room'], directSlotIndependent=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--html', dest='release', default=SOURCE, type=Path)
    parser.add_argument('--previous', type=Path)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'],
                        default=['chromium'])
    parser.add_argument('--route', choices=['both', 'boats', 'crew'], default='both')
    parser.set_defaults(chapter=7, all=True, paced=0)
    opts = parser.parse_args()
    if opts.previous and opts.release.resolve() == SOURCE:
        parser.error('Use --html with a standalone release for an upgrade.')
    opts.out.mkdir(parents=True, exist_ok=True)
    result = dict(sha256=digest(opts.release), tests=[])
    if opts.previous:
        result['previous'] = digest(opts.previous)
    with sync_playwright() as pw, tempfile.TemporaryDirectory(dir=opts.out) as tmp:
        for name in opts.browsers:
            for route in ('boats', 'crew'):
                if opts.route not in ('both', route):
                    continue
                opts.alternate = route == 'crew'
                opts.html = opts.release
                if opts.previous:
                    opts.html = Path(tmp) / 'STILLWORLD-First-Light.html'
                    shutil.copyfile(opts.previous, opts.html)
                shots = opts.out / (name + '-' + route)
                shots.mkdir(exist_ok=True)
                row = dict(browser=name, route=route, passed=False, errors=[])
                browser = getattr(pw, name).launch(args=['--disable-audio-output'] if name == 'chromium' else [])
                page = browser.new_page(viewport=dict(width=960, height=540))
                page.add_init_script(CLOCK)
                page.on('pageerror', lambda e: row['errors'].append(str(e)))
                page.on('request', lambda r: row['errors'].append(r.url[:95]) if r.url.startswith('http') else None)
                try:
                    row.update(RoundHandoff(page, opts, shots).play())
                    row['passed'] = not row['errors']
                except Exception:
                    row['errors'].append(traceback.format_exc())
                    if not page.is_closed():
                        page.screenshot(path=shots / 'failure.png')
                finally:
                    browser.close()
                print(name, route, 'PASS' if row['passed'] else 'FAIL', *row['errors'], flush=True)
                result['tests'].append(row)
                (opts.out / 'report.json').write_text(json.dumps(result, indent=2) + '\n')
    if not all(row['passed'] for row in result['tests']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
