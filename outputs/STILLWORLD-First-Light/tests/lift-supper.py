"""Keyboard traversal of the postal lifts and the four additional decks."""
from overland import *
class Watch(Overland):
    def press(self,*keys):
        for k in keys:self.tap(k)
    def test(self):
        self.depart(3,'sound')
        self.press('v','z','i')
        self.hold('d',48)
        self.tap()
        self.hold('d',38)
        self.tap()
        assert self.s['film']['id']=='lift_galley'
        self.wait(120)
        self.record('early-supper')
        self.wait(280,['travel'])
        assert self.s['flags'].get('rested')
        self.page.emulate_media(reduced_motion='reduce')
        self.wait(5)
        self.tap()
        assert self.mode!='cinema'
        self.record('reduced')
        self.press('e','e','e')
        self.press('x','z')
        self.expect('mount')
        assert not self.travel['cabin']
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
