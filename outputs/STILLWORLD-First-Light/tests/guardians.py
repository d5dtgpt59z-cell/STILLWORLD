"""Render all seven guardians with real assets and a simulated 30 Hz clock.

Run python3 tests/guardians.py --out ../review/guardians to save the frames.
Only the combat modules are loaded. All requests are fulfilled from source.
"""
import argparse
import base64
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GUARDIANS = ['leviathan', 'briar', 'diver', 'conductor', 'bailiff', 'sentinel', 'archive']


def serve(route):
    path = route.request.url.removeprefix("http://localhost/")
    if path:
        asset = (ROOT / path).resolve()
        assert ROOT in asset.parents
        return route.fulfill(path=asset)
    scripts = re.findall(r'<script src="([^"]+)', (ROOT / 'index.html').read_text())
    shell = '<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'
    for name in scripts:
        if name.startswith('combat/') or name in ('type.js', 'assets.js', 'encounter.js', 'actors.js'):
            shell += f'<script src="{name}"></script>'
    route.fulfill(content_type='text/html', body=shell)


def run(browser, out):
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route('http://localhost/**', serve)
    page.goto('http://localhost/')
    page.evaluate("""async ()=>{
      await GuardianArt.hearts.decode();
      const memories=['blueHouse','plates/lift-field.png','plates/lift-rail.png','plates/homes.png','plates/lift-city.png','meadow'];
      const im={},bosses=BellBattle.rules.guardians,ids=Object.keys(bosses);
      await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
        if(!memories.includes(key)&&!ids.includes(key)&&!ids.some(k=>bosses[k].arena===key)&&!/^(venn|sable|pip|nib|pauseVenn|pauseInk|posterSable)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      const stage=document.getElementById('stage'),c=stage.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
      window.test=([id,reduced])=>{
        const chapter=ids.indexOf(id)+9,G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=chapter;n++){
           if(!G.beginVoyage(p,n))throw Error('Growth '+n);
           if(n<7&&!G.join(p,n+1))throw Error('Party');
           if(n===9&&!G.recover(p,1))throw Error('Sable');
        }
        p.pets.nib={games:2,found:true,evolved:true};p.companion='nib';
        const sound={reset(){},cue(){},event(){}},api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(p),voyage:chapter,reduced};
        const fight=SliceEncounter(api,id),shots={},seen=new Set();
        function grab(key){fight.draw();shots[key]=stage.toDataURL().split(',')[1]}
        if(!reduced){
          const guide=FieldGuide(c,im);guide.open([id],fight.study(),{},false);guide.draw();
          shots.guide=stage.toDataURL().split(',')[1];
          const field=FieldBoss(im,id);
          c.save();c.clearRect(0,0,960,540);c.translate(480,507);field(c,1.4,false,512);c.restore();
          shots.field=stage.toDataURL().split(',')[1];
        }
        grab('idle');
        for(let n=0;n<12000;n++){
          const s=fight.state();
          seen.add(s.phase);
          if(id==='archive'&&s.state==='command'&&!shots['form'+s.phase])grab('form'+s.phase);
          if(s.state==='command'){
             if(!s.pet.used){fight.key('Digit6');fight.key('KeyE')}
             else fight.key('KeyE')
          }
          if(s.state==='target')fight.key('KeyE');
          if(s.actionActor===-3&&s.actionTime>.87&&!shots.summon&&!reduced)grab("summon");
          const cast=id==='archive'?'cast'+s.phase+'-'+s.action:s.action;
          if(s.actionActor===-1&&s.actionTime>.52&&s.actionTime<.56&&!reduced&&!shots[cast])grab(cast);
          if(s.actionActor===-2&&s.actionTime>.87&&!shots['phase'+s.phase]&&!reduced)grab('phase'+s.phase);
          if(s.state==='win'||s.state==='loss'){
            if(s.ending>1.3){grab(s.state);break}
          }
          fight.tick(1/30);if(n%13===0)fight.draw();
        }
        return {shots,state:fight.state(),phases:[...seen]}
      }
    }""")
    for boss in GUARDIANS:
        for reduced in (False, True):
            q = page.evaluate("args=>test(args)", [boss, reduced])
            s = q["state"]
            assert not errors, errors
            assert s["heroes"] == ["venn", "sable", "pip"]
            assert s["state"] == "win" and s["pet"]["used"] and s["tonics"] == 10
            assert q["phases"] == ([1, 2, 3] if boss == "archive" else [1, 2])
            if boss == "archive":
                assert {"form1", "form2", "form3"} <= q["shots"].keys()
            if not reduced:
                assert {"field", "guide", "phase2", "summon"} <= q["shots"].keys()
            if out:
                tag = "-still" if reduced else ""
                for label, data in q["shots"].items():
                    (out / f"{boss}{tag}-{label}.png").write_bytes(base64.b64decode(data))
            print(boss, "reduced" if reduced else "normal", s["state"], s["commands"], q["phases"])
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Optional screenshot directory")
    args = parser.parse_args()
    if args.out:
        args.out.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        run(chromium, args.out)
        chromium.close()
