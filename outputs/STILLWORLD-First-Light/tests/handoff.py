"""Check the Copper Lift handoff and title shortcut with keyboard-only saves.

python3 tests/handoff.py --out ../../work/ii/handoff --browsers chromium webkit firefox
Use --html index.html to test unpacked sources. Reads journal entries for
comparison but never writes to storage, creates a save fixture or moves actors.
"""
import argparse
import hashlib
import json
import sys
import traceback
from pathlib import Path

sys.dont_write_bytecode = True
from playwright.sync_api import sync_playwright
from run import HTML, CLOCK, Walk

JOURNAL = 'magnusoft.stillworld.minute.1'


class Journey(Walk):
    def read_slot(self, quick=False):
        return self.page.evaluate('k => JSON.parse(localStorage.getItem(k))',
                                  JOURNAL + ('.grove' if quick else ''))

    def load(self, fresh=False):
        if fresh:
            self.page.goto(self.opts.html.resolve().as_uri())
        else:
            self.page.reload()
        self.page.wait_for_function('!!window.sliceReady', polling=40, timeout=30000)
        self.wait(2)
        self.check(self.stage == 'title', 'Not at title')

    def resume(self, key, stage, quick=False):
        self.tap(key, 16)
        self.check(self.stage == stage and not self.s['transition'] and self.s['quick'] == quick,
                   'Unexpected destination or save slot')

    def enter(self, stage):
        super().enter(stage)
        if stage != 'wire':
            return
        # Spend a point on all three travelers and equip the last accessory.
        for key in ['k', 'e', 'Tab', 'e', 'Tab', 'e', 'Tab', 'w', 'e', 'w', 'e', 'k']:
            self.tap(key)
        self.main = self.read_slot()
        p = self.main['growth']
        self.check(p == self.s['growth'] and p['skills'] == [1, 1, 1] and
                   p['gear'] == [len(p['bag']) - 1, -1, -1], 'Training or gear not saved')
        self.check(p['coins'] == 135 and
                   p['xp'] == 180, 'Copper Lift rewards')
        self.check(self.main['flags']['taken'] == self.opts.alternate, 'Letter outcome')
        self.check(self.read_slot(True) is None, 'Unexpected quick save')
        # A real chapter one save exists now. Start the separate chapter two
        # journey, train a different branch and prove the two journals coexist.
        self.tap('h')
        self.resume('r', 'title')
        self.resume('Digit2', 'bough', True)
        self.check(not self.s['flags']['taken'] and self.s['growth']['coins'] == 65 and
                   self.s['growth']['xp'] == 84, 'Fresh shortcut inherited campaign')
        self.dialogue()
        for key in ['k', 'd', 'e', 'k']:
            self.tap(key)
        self.quick = self.read_slot(True)
        self.check(self.quick['growth']['skills'] == [2, 0, 0] and self.quick['grove']['arrived'],
                   'Shortcut did not train or save arrival')
        self.check(self.main == self.read_slot(), 'Shortcut overwrote the Copper Lift')
        self.load()
        self.check(self.s['titleMenu']['selected'] == 'Continue' and
                   self.s['titleMenu']['lastJourney'] == 2, 'Continue lost the last journey')
        self.resume('e', 'bough', True)
        self.check(self.s['growth'] == self.quick['growth'] and self.mode == 'walk',
                   'Shortcut failed to resume or paid out twice')
        self.check(self.main == self.read_slot(), 'Resuming shortcut replaced main journal')
        self.tap('h')
        self.resume('r', 'title')
        self.resume('Digit1', 'wire')
        self.check(self.s['growth'] == p and self.s['flags'] == self.main['flags'],
                   'Lost the original party or story flags after the shortcut')
        print('  PASS  Independent shortcut and Copper Lift checkpoints', flush=True)

    def test(self):
        self.load(True)
        self.play()
        closing = 'three lines written down' if self.opts.alternate else 'my letter still on top'
        self.check(any(closing in q['line'].replace('\n', ' ') for q in self.lines if q['stage'] == 'wire'),
                   'Letter choice did not reach the wire conversation')
        before = self.read_slot()
        self.check(before['stage'] == 'end' and before['growth']['xp']==234, 'Missing Chapter I completion or story reward')
        if self.opts.alternate:
            self.load()
        self.resume('e', 'bough')
        self.check(self.mode == 'dialogue' and self.d['room'] == 'square', 'Missed Underbough intro')
        self.dialogue()
        self.wait(8)
        p = self.s['growth']
        self.check(self.mode == 'walk' and self.d['progress']['arrived'], 'Unable to walk in Underbough')
        for key in ['bag', 'gear', 'skills', 'xp', 'clears']:
            self.check(p[key] == before['growth'][key], 'Lost ' + key)
        self.check(p['coins'] == before['growth']['coins'] + 65 and p['lineup'] == [0, 1, 2],
                   'Wrong purse or initial fighters')
        self.check(self.s['flags'] == before['flags'] and self.read_slot()['seed'] == before['seed'],
                   'Lost letter choice, encounters or world seed')
        self.check(self.quick['growth'] == self.read_slot(True)['growth'], 'Main overwrote quick growth')
        # When both journals reach Underbough, their original number keys
        # still identify them independently of the last journey played.
        campaign = self.read_slot()
        self.load()
        self.resume('Digit2', 'bough', True)
        self.check(self.mode == 'walk' and self.s['growth'] == self.quick['growth'] and
                   self.s['flags'] == self.quick['flags'], 'Shortcut lost its independent progress')
        self.check(self.read_slot() == campaign, 'Shortcut changed the continuing campaign')
        self.load()
        self.resume('Digit1', 'bough')
        self.check(self.mode == 'walk' and self.s['growth'] == p and self.s['flags'] == before['flags'],
                   'Campaign reload selected shortcut, lost letter or repeated reward')
        return dict(letter='Venn' if self.opts.alternate else 'Pip', xp=p['xp'], coins=p['coins'],
                    skills=p['skills'], gear=p['gear'], battles=self.battles,
                    shortcutIndependent=True, reload=True)


def check(engine, opts, alternate):
    opts.alternate = opts.bypass = alternate
    result = dict(engine=engine.name, bypass=alternate, passed=False, errors=[])
    browser = engine.launch(**({'args': ['--disable-audio-output']} if engine.name == 'chromium' else {}))
    try:
        page = browser.new_page(viewport={'width': 960, 'height': 540})
        page.add_init_script(CLOCK)
        page.on('pageerror', lambda exc: result['errors'].append(str(exc)))
        journey = Journey(page, opts, None)
        result.update(journey.test())
        result['passed'] = not result['errors']
    except Exception:
        result['errors'].append(traceback.format_exc())
        page.screenshot(path=opts.out/f'{engine.name}-{alternate}-failed.png')
    finally:
        browser.close()
    print(engine.name, 'PASS' if result['passed'] else 'FAIL', result, flush=True)
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.set_defaults(wild=False, paced=None)
    opts = parser.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    data = dict(htmlHash=hashlib.sha256(opts.html.read_bytes()).hexdigest(), tests=[])
    with sync_playwright() as pw:
        for name in opts.browsers:
            for alternate in [True, False]:
                data['tests'].append(check(getattr(pw, name), opts, alternate))
                (opts.out/'report.json').write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')
    if not all(t['passed'] for t in data['tests']):
        raise SystemExit(1)
