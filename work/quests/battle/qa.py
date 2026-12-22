"""Render all seven guardians with real assets and a simulated 30 Hz clock.

Run python3 tests/guardians.py --out ../review/guardians to save the frames.
Only the combat modules are loaded. All requests are fulfilled from source.
"""
import argparse
import base64
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path.cwd()
GUARDIANS = ['vow'+str(i) for i in range(8)]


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
      const im={},bosses=BellBattle.rules.quests,ids=Object.keys(bosses);
      await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
        if(!ids.some(k=>bosses[k].base===key)&&!ids.some(k=>bosses[k].arena===key)&&!/^(venn|sable|pip|morrow|orrik|vesper|noll|hush|nib|pauseVenn|pauseInk|posterSable)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      const stage=document.getElementById('stage'),c=stage.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
      window.test=([id,reduced])=>{
        const i=ids.indexOf(id),chapter=bosses[id].chapter,G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=chapter;n++){
           if(!G.beginVoyage(p,n))throw Error('Growth '+n);
           if(n<7&&!G.join(p,n+1))throw Error('Party');
           for(const hero of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]}[n]||[]))G.recover(p,hero);
        }
        if(!G.embark(p,i))throw Error('Trip');
        p.quests[i].step=1;

        p.pets.nib={games:2,found:true,evolved:true};p.companion='nib';
        const sound={reset(){},cue(){},event(){}},api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(p),voyage:chapter,reduced,reward:id=>G.award(p,id)};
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
          if(s.state==='command'){
             if(!s.pet.used){fight.key('Digit6');fight.key('KeyE')}
             else fight.key('KeyE')
          }
          if(s.state==='target')fight.key('KeyE');
          if(s.actionActor===-3&&s.actionTime>.87&&!shots.summon&&!reduced)grab("summon");
          if(s.actionActor===-1&&s.actionTime>.78&&s.actionTime<.83&&!reduced&&!shots[s.action])grab(s.action);
          if(s.actionActor===-2&&s.actionTime>.87&&!shots['phase'+s.phase]&&!reduced)grab('phase'+s.phase);
          if(s.state==='win'||s.state==='loss'){
            if(s.ending>1.3){grab(s.state);break}
          }
          fight.tick(1/30);if(n%13===0)fight.draw();
        }
        if(!reduced){
          const demo=SliceEncounter(api,id);
          const snap=k=>{demo.draw();shots[k]=stage.toDataURL().split(',')[1]};
          snap("signed");
          demo.key("Digit2");
          for(let t=0;t<32;t++){
            demo.tick(1/30);
            if(t===12)snap("signature");
            if(t===24)snap("after")
          }
          if(!demo.state().signatures[0])throw Error("Signature did not persist");
        }
        return {shots,state:fight.state(),phases:[...seen]}
      }
    }""")
    for boss in GUARDIANS:
        for reduced in (False, True):
            q = page.evaluate("args=>test(args)", [boss, reduced])
            s = q["state"]
            assert not errors, errors
            print(boss,s["state"],s["heroes"],s["reward"])
            assert s["state"] == "win" and s["pet"]["used"],s
            assert q["phases"] == ([1, 2, 3] if boss == "archive" else [1, 2])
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
