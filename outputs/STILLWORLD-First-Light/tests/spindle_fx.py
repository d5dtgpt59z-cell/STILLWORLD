"""Exercise the six new formations and their guide pages on an isolated canvas.
python3 tests/spindle_fx.py --out ../review/fights --browsers chromium webkit firefox --shots
"""
import argparse
import json
from pathlib import Path
import re
import tempfile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
ROOMS = ('trawl', 'winch', 'watch', 'clerk', 'escort', 'governor')
FRAMES = {'menu0', 'fireFlotsam', 'castsalvage', 'castmimic', 'castShadow Play',
          'peakphase', 'peakpunch', 'peaksurge', 'castedict', 'win', 'loss'}


def harness():
    refs = re.findall(r'script src="([^"]+)"', (ROOT / 'index.html').read_text())
    scripts = [ROOT / s for s in refs if s.startswith('combat/') or s in ('type.js', 'encounter.js', 'pause/lettering.js')]
    names = re.compile(r'(noll|hush|orrik|pip|vesper)(Motion|\d)?|lacewing|ray|coffin|whistle|'
                       r'(warden|slag|inspector)(Field)?|(tide|quay|city|spire)Arena|mine|meadow|'
                       r'pauseInk|pauseVenn|posterSable')
    images = {s.stem: s.as_uri() for s in (ROOT / 'assets').glob('*.png') if names.fullmatch(s.stem)}
    assert {'hushMotion', 'nollMotion', 'quayArena', 'cityArena', 'spireArena', 'pauseInk', 'pauseVenn', 'posterSable'} <= images.keys()
    return ('<!doctype html><meta charset="UTF-8"><style>body{margin:0}</style>'
            '<canvas width="960" height="540"></canvas>'
            + ''.join(f'<script src="{p.as_uri()}"></script>' for p in scripts)
            + '<script>const assets=' + json.dumps(images) + ';\n'
            + Path(__file__).with_suffix('.js').read_text() + '</script>')


def run(browser, engine, html, shots, reduced):
    page = browser.new_page(viewport=dict(width=960, height=540))
    errors, records, frames = [], [], set()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(html.as_uri())
    page.wait_for_function('window.done', timeout=30000)
    page.evaluate('async ()=>{await PauseLettering.load()}')
    page.evaluate('value=>window.reduced=value', reduced)
    for room in ROOMS:
        page.evaluate('id=>start(id)', room)
        seen = set()
        for _ in range(1300):
            label = page.evaluate('step()')
            if label and label not in seen:
                seen.add(label)
                if shots and label in FRAMES:
                    page.screenshot(path=shots / f'{room}-{label}.png')
            if label in ('win', 'loss'):
                break
        assert label == 'win', (engine, room, label, errors)
        frames.update(seen)
        guide = page.evaluate('Object.keys(fight.study().seen)')
        for name in guide:
            page.evaluate('id=>study(id)', name)
            if shots:
                page.screenshot(path=shots / f'{room}-guide-{name}.png')
        assert not errors, errors
        records.append(dict(room=room, guide=guide, actions=sorted(seen)))
    assert FRAMES - {'loss'} <= frames, FRAMES - frames
    audio = page.evaluate('music()')
    assert all(0 < x < 1 for x in audio['peaks']) and audio['events'] >= 40
    assert not errors, errors
    print(engine, 'PASS', 'reduced' if reduced else 'motion', audio, flush=True)
    return dict(browser=engine, passed=True, reduced=reduced, audio=audio, fights=records, errors=errors)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--browsers', nargs='+', choices=['chromium', 'webkit', 'firefox'], default=['chromium'])
    parser.add_argument('--shots', action='store_true')
    parser.add_argument('--reduced', action='store_true')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    tests = []
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        html = Path(d) / 'combat.html'
        html.write_text(harness())
        for i, engine in enumerate(args.browsers):
            browser = getattr(pw, engine).launch()
            try:
                shots = args.out if args.shots and not i else None
                tests.append(run(browser, engine, html, shots, args.reduced))
            finally:
                browser.close()
    (args.out / 'effects.json').write_text(json.dumps(dict(tests=tests), indent=2) + '\n')
