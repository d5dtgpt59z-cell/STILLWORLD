import sys;sys.path.insert(0,'tests')
"""Keyboard traversal of the postal lifts and the four additional decks."""
from overland import *
class Watch(Overland):
    def press(self,*keys):
        for k in keys:self.tap(k)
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
        def room(name):
            assert self.travel['below']['id']==name, (name,self.travel)
            self.record(name)
        def right(name):
            self.hold('d',48)
            self.tap()
            room(name)
            self.hold('d',38)
        def scene(n):
            self.tap()
            assert self.mode=='cinema',self.mode
            self.wait(47)
            self.record('scene-'+self.travel['below']['id'])
            if self.travel['below']['id'] in ('city','rail'):
                self.wait(460,['choice','travel'])
                assert self.mode!='cinema'
            else:self.tap('x')
        self.press('v','z','r')
        self.shot('upgrade')
        assert self.mode=='choice',self.mode
        self.press('s','e')
        self.dialogue()
        self.resume('mount')
        self.press('r')
        self.shot('second')
        self.dialogue() if self.mode=='dialogue' else self.tap()
        self.tap('i')
        room('captain')
        for name in ['galley','engine','sky']:
            right(name)
            if name!='engine':
                scene(3)
                assert self.s['flags']['scope' if name=='sky' else 'rested']
            if name=='galley':
                self.hold('a',22)
                self.tap()
                self.wait(18)
                self.shot('supper')
                self.press('e','e','e')
                assert self.s['flags']['table14'], self.s['flags']
                self.hold('d',41)
                self.hold('w',8)
                self.shot('hatch')
                self.tap()
                room('loft')
                self.hold('d',16)
                self.press('e','e','e')
                assert self.s['flags']['chuteKey']
                self.hold('d',22)
                self.shot('drum')
                self.press(*['e']*6)
                assert self.s['flags']['lostMail']
                self.resume('mount')
                room('loft')
                self.hold('a',45)
                self.tap()
                room('galley')
        self.press('x','z','u')
        room('field')
        scene(4)
        assert self.s['flags']['stone']
        right('rail')
        scene(4)
        self.resume('mount')
        room('rail')
        self.hold('w',8)
        self.tap()
        room('grotto')
        self.hold('d',38)
        self.press('e','s','e')
        self.dialogue()
        right('ruins')
        scene(4)
        assert self.s['flags']['tideBow']
        right('city')
        scene(3)
        self.tap()
        assert self.s['flags']['ledgerDeep']
        self.hold('d',19)
        self.hold('w',8)
        self.tap()
        room('relay')
        self.hold('d',38)
        self.press(*['e']*7)
        assert self.s['flags']['echoRoute']
        self.shot('return')
        self.hold('a',45)
        self.tap()
        room('city')
        right('vault')
        scene(4)
        def fight(k):
            self.tap()
            assert self.mode=='choice',self.mode
            self.press('s','e')
            self.wait(60,['command'])
            self.record(k)
            if k=='starIron':
                for _ in range(9):
                    self.tap('Digit7')
                    if self.d.get('ultimate'):break
                    self.tap('Digit1')
                    self.wait(400,['command','win'])
                assert self.d.get('ultimate'),self.mode
                self.wait(10)
                self.record('ultimate')
            if k=='emberPet':
                self.tap('Digit6')
                assert 'brine' in self.d['summon']['ids']
                self.tap()
                self.wait(22)
                self.record('summon')
            win_battle(self,self.s['encounter'])
            self.tap()
            self.dialogue()
            assert self.s['flags'][k]
        fight('starIron')
        right('pit')
        for k in ['ring_veil','ring_pall','ring_glass','crownDeep']:fight(k)
        right('well')
        fight('tidePet')
        right('nest')
        fight('emberPet')
        right('camp')
        scene(4)
        self.press('e','e','e','e')
        assert self.mode=='choice',self.mode
        self.shot('camp-choice')
        self.press('d','e','e','e')
        assert self.s['flags']['fireKeeper'] and not self.s['flags']['leaveLamp']
        self.shot('saved-lamp')
        self.tap('x')
        self.expect('mount')
        assert self.s['flags']['fireDeep']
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
