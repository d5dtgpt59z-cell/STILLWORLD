"""Check upgrading old chapter saves in disposable browser profiles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from departure import CLOCK
import json, hashlib, argparse
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--html',type=Path,default=Path(__file__).resolve().parents[1].with_suffix('.html'))
game=parser.parse_args().html.resolve()
# With seed 2 the three east slots are Pallbear, Glass Ray and Veilcap.
# Clearing a marker by walking away after a loss did not add to fights.
fixtures=[
  ({'bridgeWon':True,'mineWon':True},115,[6,7]),
  ({'bridgeWon':False,'eastWild0':True,'fights':0},0,[]),
  ({'eastWild0':True,'eastWild1':True,'eastWild2':True,'met_coffin':True,
    'met_parasol':True,'fights':2,'bridgeWon':True},120,[6,4,3]),
  ({'eastWild0':True,'northWild1':True,'fights':2,'met_coffin':True},60,[4,4])
]
report={'htmlHash':hashlib.sha256(game.read_bytes()).hexdigest(),'tests':[]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--disable-audio-output'])
    for flags,expected,items in fixtures:
        p=b.new_page(viewport={'width':960,'height':540})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        script=CLOCK.replace('flags:{joined:true}', 'flags:'+json.dumps(dict(joined=True,**flags))).replace("stage:'east'","stage:'north'")
        p.add_init_script('('+script+')({seed:2,zoom:1})')
        p.goto(game.as_uri())
        for i in range(2):
            if i:p.reload()
            p.wait_for_function('!!window.sliceReady',polling=30)
            p.keyboard.press('e')
            s=p.evaluate('stepTest',[20,50,[]])
            g=s['growth']
            assert s['stage']=='north' and g['xp']==expected+30 and sorted(g['bag'][3:])==sorted(items),s
            assert g['skills']==([2,0,0] if i else [0,0,0]),g
            assert not errors,errors
            if not i:
                for key in ['k','d','e','k']:p.keyboard.press(key)
        report['tests'].append({'flags':flags,'xp':expected+30,'awards':g['clears'],'reload':True,'passed':True})
        p.close()
    b.close()
print(json.dumps(report,indent=2))
