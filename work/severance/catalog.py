from playwright.sync_api import sync_playwright
import json,pathlib
w=pathlib.Path(__file__).parent
with sync_playwright() as pw:
 p=pw.chromium.launch().new_page();p.goto((w/'backup/STILLWORLD-First-Light.html').resolve().as_uri())
 p.wait_for_function('window.sliceReady===true')
 d=p.evaluate('Object.fromEntries(Object.entries(Reels).map(([k,v])=>[k,[v.captions,v.audio.some(t=>t.voice),StillTheater.frames(v)]]))')
 (w/'catalog.json').write_text(json.dumps(d,ensure_ascii=False))
 for k,(c,v,n) in d.items():print(k,len(c or []),v,','.join(set(row[2] for row in (c or []))))
