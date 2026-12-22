"""Check actual Chapter II saves from the previous offline release.

Run from the game folder. Point --html at index.html or the staged offline file.
python3 -B tests/field-upgrade.py --previous ../../work/dungeons/prior.html --html index.html --out ../../work/dungeons/upgrade

Each test gets a new browser profile. A keyboard playthrough of the old
release creates the journal. Only the game writes browser storage. Replace
the temporary game file at its original URL, then select Continue.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import traceback

sys.dont_write_bytecode = True
from campaign import Campaign
from run import CLOCK, sync_playwright


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def install(source, game):
    # Keep the URL fixed. Never open a linked file for writing. A second
    # name avoids duplicating hundreds of MB when on the same volume.
    game.unlink(missing_ok=True)
    try:
        os.link(source, game)
    except OSError:
        shutil.copyfile(source, game)
    if source.name == 'index.html':
        for item in source.parent.iterdir():
            if item.name != game.name and (item.is_dir() or item.suffix in {'.css', '.js'}):
                (game.parent / item.name).symlink_to(item)


class Migration(Campaign):
    def upgrade(self, room):
        self.wait(8)
        old = self.journal(2)
        self.check(self.mode == 'walk' and self.d['room'] == room, 'Wrong upgrade location')
        self.check(old['grove'] == self.progress and 'field' not in old['grove'], 'Not a legacy checkpoint')
        self.check(self.s['growth'] == old['growth'] and self.s['flags'] == old['flags'], 'Stale checkpoint')
        self.check(old['growth']['pack'] and old['growth']['stock'], 'Missing prior purchases')
        self.check(('warden' in old['growth']['clears']) == (room == 'square'), 'Wrong guardian progress')
        self.check(self.page.evaluate("typeof window.FieldRoute === 'undefined'"), 'Expected the old engine')
        self.page.goto('about:blank')
        install(self.opts.candidate, self.opts.html)
        self.load_game()
        self.check(self.page.evaluate("typeof window.FieldRoute === 'function'"), 'New engine did not load')
        self.check(self.journal(2) == old, 'Loading the title rewrote the save')
        self.check(self.s['titleMenu']['selected'] == 'Continue', 'Continue missing')
        self.tap()
        self.enter('bough')
        self.check(self.s['slot'] == 2 and self.mode == 'walk', 'Continue chose the wrong journey')
        self.check(self.d['room'] == room and self.progress == old['grove'], 'Room, coordinates or switches changed')
        self.check(self.s['growth'] == old['growth'] and self.s['flags'] == old['flags'], 'Party or choices changed')
        self.check(self.journal(2)['seed'] == old['seed'], 'Encounter seed changed')
        self.result.update(room=room, position=[self.d['x'], self.d['y']], slot=2,
                           legacyXP=old['growth']['xp'], legacyCoins=old['growth']['coins'],
                           legacyReceipts=old['growth']['clears'], purchases=old['growth']['trades'],
                           lineup=old['growth']['lineup'], preserved=True)
        print('Resumed', self.case, room, flush=True)

    def use(self, point, *via):
        if point == 'lower' and self.case == 'before':
            self.upgrade('hall')
        super().use(point, *via)
        if point == 'lower':
            if self.case == 'before':
                field = self.journal(2)['grove'].get('field', {})
                self.check(self.d['room'] == 'vault' and field.get('solved') and field.get('through'),
                           'The old hall save skipped the new crossing')
                self.result['crossing'] = 'solved'
            elif self.case == 'inside':
                self.upgrade('vault')
                # The player had already reached the guardian on the old
                # route. Backtracking must not add a new required lock.
                super().use('stairs')
                self.check(self.d['room'] == 'hall', 'Cannot backtrack from the old vault')
                super().use('lower')
                self.check(self.d['room'] == 'vault' and 'field' not in self.journal(2)['grove'], 'Legacy route relocked')
                self.result['crossing'] = 'old return path retained'
        if point == 'stairs' and self.case == 'past':
            self.upgrade('square')
            self.check(self.progress['returned'] and self.progress['solved'], 'The completed gate reopened')
            self.result['crossing'] = 'guardian and gate retained'

    def play(self, case, result):
        self.case, self.result = case, result
        self.load_game()
        self.check(self.journal(1) is None and self.journal(2) is None, 'Expected an empty profile')
        self.from_book(2)
        self.enter('bough')
        self.dialogue()
        self.second()
        self.check(result.get('preserved') and self.mode == 'complete', 'Chapter II did not finish')
        self.check(self.s['growth']['clears'].get('warden') == 'warden', 'Guardian victory missing')
        self.check([v['encounter'] for v in self.victories] == ['warden'], 'Expected one guardian victory')
        final = self.s['growth']
        self.tap()
        self.enter('sound')
        self.dialogue()
        self.check(self.s['slot'] == 2 and self.d['room'] == 'rill', 'Did not reach Chapter III')
        self.check(self.journal(1) is None, 'Wrote to the main save')
        for key in ('clears', 'gear', 'bag', 'lineup', 'skills', 'trades'):
            self.check(self.s['growth'][key] == final[key], 'Chapter III changed ' + key)
        self.again()
        result.update(nextChapter=self.stage, arrival=self.d['room'], guardianVictories=1,
                      mainSlotUntouched=True, secondContinue=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--previous', type=Path, default=Path(os.getenv('STILLWORLD_PREVIOUS', '../../work/dungeons/prior.html')))
    parser.add_argument('--html', type=Path, default=Path('index.html'))
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browsers', nargs='+', default=['chromium'])
    parser.add_argument('--clip-display', action='store_true', help='Limit painting to one pixel while all game ticks run')
    parser.add_argument('--cases', nargs='+', choices=['before', 'inside', 'past'], default=['before', 'inside', 'past'])
    parser.set_defaults(chapter=2, alternate=False, paced=None)
    opts = parser.parse_args()
    opts.candidate = opts.html.resolve()
    opts.previous = opts.previous.resolve()
    opts.out.mkdir(parents=True, exist_ok=True)
    report = dict(clippedDisplay=opts.clip_display, previous=digest(opts.previous), sha256=digest(opts.candidate), tests=[])
    with sync_playwright() as pw:
        for engine in opts.browsers:
            for case in opts.cases:
                result = dict(browser=engine, case=case, passed=False, errors=[])
                report['tests'].append(result)
                with tempfile.TemporaryDirectory() as tmp:
                    opts.html = Path(tmp) / 'STILLWORLD-First-Light.html'
                    install(opts.previous, opts.html)
                    browser = getattr(pw, engine).launch()
                    try:
                        page = browser.new_page(viewport={'width': 960, 'height': 540}, reduced_motion='reduce')
                        page.add_init_script(CLOCK)
                        if opts.clip_display:
                            page.add_init_script("""addEventListener('DOMContentLoaded', () => {
                                const c=document.querySelector('#view')?.getContext('2d');
                                if(c)c.clip(new Path2D('M0 0H1V1H0Z'));
                            },{once:true})""")
                        page.on('pageerror', lambda e: result['errors'].append(str(e)))
                        page.on('crash', lambda *_: result['errors'].append('Page crashed'))
                        page.on('request', lambda r: result['errors'].append(r.url[:140]) if r.url.startswith('http') else None)
                        Migration(page, opts, None).play(case, result)
                    except Exception:
                        result['errors'].append(traceback.format_exc())
                    finally:
                        browser.close()
                result['passed'] = not result['errors']
                print(engine, case, result['passed'], *result['errors'][:2], flush=True)
                (opts.out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    if not all(t['passed'] for t in report['tests']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
