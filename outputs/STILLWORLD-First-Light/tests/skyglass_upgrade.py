"""Take a real keyboard save from the four-chapter release into the new one.

Only a private temporary copy of each offline HTML file is used.
"""
import argparse
import hashlib
import json
import shutil
import sys
import tempfile
from pathlib import Path
sys.dont_write_bytecode = True
from crossing import CLOCK, Crossing, Cantor, HTML, sync_playwright

def digest(p):
    return hashlib.file_digest(p.open('rb'),'sha256').hexdigest()

def play(opts):
    result = dict(previous=digest(opts.previous), sha256=digest(opts.release), tests=[])
    opts.out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        opts.html = Path(tmp) / 'STILLWORLD-First-Light.html'
        for alt in (False, True):
            opts.alternate = alt
            shutil.copyfile(opts.previous, opts.html)
            errors = []
            browser = pw.chromium.launch(args=['--disable-audio-output'])
            try:
                page = browser.new_page(viewport=dict(width=960,height=540))
                page.add_init_script(CLOCK)
                page.on('pageerror',lambda exc: errors.append(str(exc)))
                driver = Crossing(page,opts,None)
                previous = Cantor(page,opts,None)
                previous.play()
                previous.use('glass')
                previous.check(previous.mode == 'complete','No Skyglass ending')
                original = driver.journal(4)
                assert original['grove']['stay'] != alt
                shutil.copyfile(opts.release,opts.html)
                driver.chapter = 4
                page.reload()
                page.wait_for_function('!!window.sliceReady',polling=40)
                driver.wait(2)
                driver.tap('Digit4')
                driver.enter('cantor')
                driver.check(driver.mode == 'complete', 'Previous ending lost')
                assert original['growth'] == driver.s['growth']
                driver.arrival(5)
                assert driver.journal(5) is None
                assert driver.journal(1) is None
                assert not errors, errors
                row = dict(passed=True, browser='chromium', errors=errors,
                           priorCoins=original['growth']['coins'], priorGear=original['growth']['weapon'],
                           priorClears=original['growth']['clears'], transfer=driver.transfers[0])
                result['tests'].append(row)
                print('PASS',row,flush=True)
            finally:
                browser.close()
            (opts.out/'report.json').write_text(json.dumps(result,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--previous',required=True,type=Path)
    parser.add_argument('--release',default=HTML,type=Path)
    parser.add_argument('--out',required=True,type=Path)
    parser.set_defaults(chapter=4,all=True,shots=False,paced=0)
    play(parser.parse_args())
