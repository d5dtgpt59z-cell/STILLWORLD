"""Isolated Chromium test. Fly from the ferry stairs to both islands with keyboard input."""
from overland import *
class Watch(Overland):
    def press(self,*keys):
        for k in keys:self.tap(k)
    def move_ship(self,x,y):
        from math import atan2,pi,hypot
        if self.travel['mode']!='air':self.tap('i')
        self.expect('air')
        for _ in range(5):
            u,v=self.position()
            dx,dy=(x-u+512)%1024-512,(y-v+320)%640-320
            if hypot(dx,dy)<5:break
            turn=round(((atan2(dx,-dy)-self.travel['heading']+pi)%(2*pi)-pi)/.084)
            if turn:self.hold('d' if turn>0 else 'a',abs(turn))
            self.hold('w',max(1,round(hypot(dx,dy)/6.35)))
        self.tap('y')
        self.record('chart'+str(x))
        self.tap('y')
        self.tap('i')
        self.expect('mount')
    def test(self):
        self.title()
        self.press('c','w','w','w','e')
        self.enter('doorway')
        if self.mode=='cinema':self.tap('x',2)
        self.dialogue()
        self.slot=14
        self.home=self.s
        self.tap('Tab',3)
        self.expect('foot')
        self.move_ship(841,274)
        self.record('wick')
        self.tap()
        self.dialogue()
        assert self.s['flags'].get('wickLens')
        self.press('i','z','b')
        self.dialogue()
        assert self.s['flags'].get('beacon')
        self.tap('v')
        seen=set()
        for i in range(8):
            seen.add(self.travel['deck']['room'])
            self.record('crew'+str(i))
            self.tap()
            assert self.mode=='dialogue'
            self.dialogue()
            self.tap('d')
        assert len(seen)==len(self.s['growth']['recovered']),seen
        self.resume('air')
        assert self.travel['deck']['room'] in seen
        self.press('x','z')
        self.move_ship(696,482)
        self.record('watch')
        self.tap()
        assert self.mode=='choice',self.mode
        self.press('s','e')
        self.wait(60,['command'])
        self.record('boss')
        win_battle(self,'ray')
        assert self.s['flags'].get('watchWon')
        self.tap()
        self.dialogue()
        self.resume('mount')
        assert self.s['flags'].get('watchWon')
        self.tap()
        assert self.mode=='dialogue'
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
        driver = Watch(page, opts, None if opts.no_shots else opts.out)
        driver.report = report
        try:
            driver.test()
        except Exception:
            report['errors'].append(traceback.format_exc())
            page.screenshot(path=opts.out/'failure.jpg', type='jpeg')
        finally:
            browser.close()
    report.update(passed=not report['errors'], ticks=driver.time)
    (opts.out/'report.json').write_text(json.dumps(report, indent=2)+'\n')
    if not report['passed']:
        raise SystemExit(report['errors'][0])
    print('PASS', list(report['route']))


if __name__ == '__main__':
    main()
