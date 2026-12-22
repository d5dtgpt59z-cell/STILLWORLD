"""Run the packaged HTML offline in a disposable browser. Python 3.11+ and Playwright.

  python3 -B tests/compact-browser.py --html ../STILLWORLD-First-Light.html \
    --out ../../work/compact/qa/check --browsers chromium webkit firefox
  python3 -B tests/compact-browser.py --html CANDIDATE --previous PREVIOUS --out OUTPUT

The clock is the campaign test clock. All keys go through the player controls.
With --previous, a second fresh context buys equipment on the old release,
switches the file at the same temporary URL and resumes inside Nell's shop.
A browser never opens an existing player profile. No saves are injected.
"""

import argparse
import hashlib
import json
import os
import re
from pathlib import Path
import shutil
import sys
import tempfile
import time
import traceback

sys.dont_write_bytecode = True
from finish import Finale
from indoors import Indoors
from run import CLOCK, HTML, sync_playwright


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def mount(source, target):
    # Only unlink the temporary directory entry, never write to a hardlink.
    target.unlink(missing_ok=True)
    try:
        os.link(source, target)
    except OSError:
        shutil.copyfile(source, target)


def load(page, url):
    start = time.perf_counter()
    page.goto(url, timeout=120000)
    page.wait_for_function("!!window.sliceReady", polling=30, timeout=90000)
    return round((time.perf_counter()-start)*1000)


def capture(driver, name):
    if driver.shots:
        driver.page.screenshot(path=driver.shots/(name+'.jpg'), quality=84, type='jpeg')


class Harbor(Indoors):
    def shot(self, name):
        if name in ('bay-door', 'bay-close', 'bay-desk', 'nell-weapon', 'bay-inside', 'road'):
            capture(self, name)

    def inspect(self, report):
        self.wait(8)
        self.enter('title')
        title = self.s['titleMenu']
        self.check(title['options'] == ['Start', 'Continue', 'Options'] and
                   title['selected'] == 'Start' and self.s['checkpoint'] is None, 'Fresh title')
        capture(self, 'title')
        self.tap('s')
        self.tap()
        self.check(self.mode == 'paused' and self.s['tab'] == 5, 'Options')
        self.tap('x')
        self.tap('w')
        self.start_story()
        self.check(self.mode == 'cinema' and self.s['film']['id'] == 'ridge', 'Opening')
        self.page.wait_for_function("window.sliceState().film?.voiced === true", polling=50, timeout=12000)
        report['openingVoiceReady'] = True
        self.wait(64)
        capture(self, 'prologue')
        self.wait(12*20)
        capture(self, 'ridge')
        self.tap('h')
        self.check(self.mode == 'paused', 'Film pause')
        self.tap('h')
        self.tap('x')
        for _ in range(75):
            if self.stage != 'ridge' or self.s.get('transition'):
                break
            self.tap('e', 3)
        self.road('coast')
        self.enter('bay')
        self.dialogue()
        self.check(self.mode == 'town', 'Town input')
        self.tap('y', 4)
        self.check(self.s.get('mapView') == 'local', 'Bay map')
        capture(self, 'bay-local')
        self.tap('Tab', 4)
        self.check(self.s.get('mapView') == 'world', 'World map')
        capture(self, 'bay-world')
        self.tap('h')
        self.tap('Equal', 8)
        self.shot('bay-close')
        self.tap('Minus', 8)
        self.walk('w3 a26')
        self.check(self.d['near'] == 'chandlery', 'Shop door')
        self.door = self.position()
        self.wait(10)
        self.shot('bay-door')
        self.tap('e', 15)
        self.check(self.mode == 'interior' and self.room['id'] == 'chandlery', 'Inside shop')
        self.shot('bay-inside')
        self.approach('desk')
        self.merchant()
        self.wait(5)
        report.update(opening=True, maps=True, purchase=True, door=self.door)

    def restore(self, url, target, report):
        saved = self.page.evaluate('() => ({...localStorage})')
        old, growth = self.room, self.s['growth']
        self.page.goto('about:blank')
        if target:
            mount(self.opts.html, target)
        report['reloadMs'] = load(self.page, url)
        self.wait(3)
        self.check(self.s['titleMenu']['selected'] == 'Continue', 'Missing Continue')
        self.check(self.page.evaluate('() => ({...localStorage})') == saved, 'Title rewrote save')
        self.tap('e', 18)
        self.check(self.mode == 'interior' and self.stage == 'bay', 'Restored inside shop')
        self.check(self.s['growth'] == growth, 'Purse, purchases or party changed')
        for k in ('id','x','y','near','dir'):
            self.check(self.room[k] == old[k], 'Changed '+k)
        capture(self, 'resumed')
        self.approach('out')
        self.tap('e', 8)
        self.check(self.mode == 'town' and self.position() == self.door, 'Doorstep changed')
        capture(self, 'returned')
        report.update(continued=True, coins=growth['coins'], gear=growth['weapon'],
                      sameDoor=True, position=[old['x'], old['y']])


class Ending(Finale):
    def shot(self, name):
        if name in ('field-15-entrance', 'field-15-exit', 'seven-windows', 'archive',
                    'tower', 'windows', 'house', 'end', 'field-16-entrance', 'lane'):
            capture(self, name)

    def inspect(self, report):
        self.tap('h')
        self.tap('r')
        self.enter('title')
        self.from_book(15)
        self.finish_road(False)
        self.check(self.s['slot'] == 15, 'Lost chapter slot')
        self.check('archive' in self.s['growth']['clears'], 'Archive victory receipt')
        self.check(self.journal(1)['stage'] == 'bay', 'Lost main save after finale')
        report.update(chapterJump=15, ending=True, archive=True, mainSaveSeparate=True)


def exercise(browser, opts, folder, previous, errors):
    run = {'migration':bool(previous)}
    # Playwright's WebKit offline switch rejects file:// as well. Block the
    # network protocols explicitly on that engine so local navigation works.
    webkit = browser.browser_type.name == 'webkit'
    context = browser.new_context(viewport={'width':960,'height':540}, offline=not webkit)
    if webkit:
        context.route(re.compile('^https?://'), lambda r: r.abort())
    page = context.new_page()
    page.add_init_script(CLOCK)
    page.on('pageerror', lambda e: errors.append(str(e)[:500]))
    page.on('crash', lambda *_: errors.append('Page crashed'))
    page.on('request', lambda r: errors.append('External request '+r.url[:120])
            if r.url.startswith(('http:', 'https:')) else None)
    page.on('requestfailed', lambda r: errors.append('Request failed '+r.url[:120]))
    page.on('console', lambda m: errors.append(m.text[:400])
            if m.type == 'error' or (m.type == 'warning' and 'unavailable' in m.text.lower()) else None)
    with tempfile.TemporaryDirectory(dir=opts.out) as temp:
        try:
            target = Path(temp)/'STILLWORLD-First-Light.html'
            mount(previous or opts.html, target)
            url = target.as_uri()
            run['readyMs'] = load(page, url)
            print('  Ready', run['readyMs'], 'ms', flush=True)
            harbor = Harbor(page, opts, folder)
            harbor.previous_build=bool(previous)
            harbor.inspect(run)
            harbor.restore(url, target if previous else None, run)
            if not previous and not opts.quick:
                ending = Ending(page, opts, folder)
                ending.wait(3)
                ending.inspect(run)
            run['passed'] = not errors
        except Exception:
            errors.append(traceback.format_exc()[:2500])
            if folder:
                try:
                    page.screenshot(path=folder/'failure.jpg', type='jpeg', quality=84, timeout=3000)
                except Exception:
                    pass
        finally:
            context.close()
    return run


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--previous', type=Path)
    parser.add_argument('--webkit-bin', type=Path, help='Optional specific WebKit executable for codec checks')
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browsers', nargs='+', default=['chromium'],
                        choices=['chromium','webkit','firefox'])
    parser.add_argument('--quick', action='store_true', help='Stop after returning from the shop')
    parser.add_argument('--shots', action='store_true', help='Small review stills from first browser')
    parser.set_defaults(paced=None, wild=False, chapter=15, reduced=False,
                        alternate=False, skip_films=True)
    opts = parser.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    report = {'sha256':digest(opts.html), 'bytes':opts.html.stat().st_size, 'tests':[]}
    if opts.previous:
        report['previous'] = digest(opts.previous)
    with sync_playwright() as pw:
        for engine in opts.browsers:
            print(engine, flush=True)
            launch = {"executable_path":str(opts.webkit_bin)} if engine=="webkit" and opts.webkit_bin else {}
            browser = getattr(pw,engine).launch(**launch)
            try:
                for previous in ([None,opts.previous] if opts.previous else [None]):
                    folder = None
                    if opts.shots and engine == opts.browsers[0]:
                        folder = opts.out/('migration' if previous else 'stills')
                        folder.mkdir(exist_ok=True)
                    errors = []
                    run = exercise(browser, opts, folder, previous, errors)
                    run.update(browser=engine, version=browser.version, errors=errors, passed=not errors)
                    report['tests'].append(run)
                    (opts.out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
                    print(engine, 'migration' if previous else 'candidate', run['passed'], *errors[:3], flush=True)
            finally:
                browser.close()
    if any(t['errors'] for t in report['tests']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
