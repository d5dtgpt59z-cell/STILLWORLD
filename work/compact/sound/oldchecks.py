import json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    with pw.webkit.launch(executable_path=str(Path.home()/'Library/Caches/ms-playwright/webkit-2272/pw_run.sh')) as b:
        p=b.new_page()
        print(b.version,flush=True)
        p.on('console',lambda m:print('browser',m.text[:150],flush=True))
        p.on('pageerror',lambda e:print('error',e,flush=True))
        p.goto((root/'test.html').as_uri())
        p.click('#unlock')
        p.wait_for_function("GameScore.state().playing==='title' && level()",timeout=6000)
        p.evaluate("()=>GameScore.mix('title',false,true)")
        p.wait_for_timeout(300)
        assert p.evaluate("()=>level()") is False
        p.evaluate("()=>GameScore.mix('fight',false,false)")
        p.wait_for_function("GameScore.state().playing==='fight' && level()",timeout=6000)
        p.evaluate("()=>GameScore.mix('fight',true,false)")
        assert p.evaluate("()=>GameScore.state().paused")
        p.evaluate("()=>GameScore.mix('title',false,false)")
        p.wait_for_function("GameScore.state().playing==='title' && level()",timeout=6000)
        state=p.evaluate('GameScore.state()')
        print(state,flush=True)
        p.evaluate("()=>GameScore.mix('',false,false)")
        p.wait_for_timeout(300)
        p.evaluate("()=>GameEffects.play('bell')")
        p.wait_for_function('level()',timeout=2000)
        p.evaluate("()=>GameEffects.mute(true)")
        code=(root/'checks.cjs').read_text()
        tracks=[]
        for id in p.evaluate('Object.keys(ScoreFiles)'):
            t=p.evaluate(code.split('const t=await p.evaluate(')[1].split(',id);')[0],id)
            tracks.append(t)
            assert t['duration']>t['end'] and t['channels']==2 and all(row['peak']>.000001 and row['peak']<1 and row['seam']<.175 for row in t['result']),t
        print(len(tracks),max(row['seam'] for t in tracks for row in t['result']),flush=True)
        rest=p.evaluate(code.split('const rest=await p.evaluate(')[1].split('\n });')[0]+'\n }')
        assert len(rest['TheaterAudio'])==15 and len(rest['FilmVoices'])==3 and len(rest['EffectFiles'])==33
        assert rest['theaterMix']['voiced'] and rest['theaterMix']['peak']>.0001
        print(rest['theaterMix'],flush=True)
        for k in ['TheaterAudio','FilmVoices','EffectFiles']:
            for id,item in rest[k].items():
                assert item['peak']>0 and item['duration']>0
                if k=='TheaterAudio':assert abs(item['duration']-round(item['duration']))<.001,item
                if k=='FilmVoices':assert abs(item['duration']-dict(ridge=15.024,tide=14.04,wire=18.024)[id])<.001,item
        (root/'webkit26.4.json').write_text(json.dumps(dict(live=state,tracks=tracks,**rest),indent=2))
