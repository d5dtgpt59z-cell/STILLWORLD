"""Check keyboard, seeking, old saves, audio, title and playback in clean profiles."""
import argparse, hashlib, json, sys
from pathlib import Path
sys.dont_write_bytecode=True
from run import CLOCK, HTML, sync_playwright

def digest(p):
    with p.open('rb') as handle:return hashlib.file_digest(handle,'sha256').hexdigest()

def viewer(browser,html,errors):
    page=browser.new_page(viewport={'width':1280,'height':720})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url[:110]) if r.url.startswith('http') else None)
    page.goto(html.resolve().as_uri())
    result=page.evaluate('ready')
    assert result['total']==864
    checks=page.evaluate("""()=>{
      const test={};
      function need(ok,label){if(!ok)throw Error(label)}
      const crc=canvas=>{
        const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
        let h=0x811c9dc5;
        for(let i=0;i<pixels.length;i++)h=Math.imul(h^pixels[i],0x01000193);
        return (h>>>0).toString(16)
      };
      const expected={opening:864,promo:1080,tide:336,ridge:1152,wire:432,delivery:276,threshold:288,morning:720};
      for(let i=0;i<8;i++)expected['vow'+i]=288;
      need(Object.keys(expected).every(id=>Reels[id]),'Missing reel');
      for(const [id,scene] of Object.entries(Reels)){
        const stage=StillTheater.create(scene,project.im),checks=[];
        need(stage.frames===expected[id],id);
        if(id.startsWith('vow')){
          need(scene.shots.length>=4 && scene.fps===24,id+' shot count or rate');
          need(scene.audio.some(track=>track.src===id && project.audio[id]),id+' score');
        }
        let pos=0;
        for(const shot of scene.shots){
          const mid=pos+Math.floor(shot.frames/2);
          const probes=id.startsWith('vow')?[pos,mid,pos+shot.frames-1]:[mid];
          for(const frame of probes){
            const a=stage.render(frame);
            need(a.shot===shot.id,'cut');
            const first=crc(a.canvas);stage.render(stage.frames-1);stage.render(0);
            need(first===crc(stage.render(frame).canvas),'seek '+id+' / '+shot.id+' at '+frame);
            checks.push(first)
          }
          pos+=shot.frames
        }
        for(const [a,b,speaker,caption] of scene.captions||[]){
          need(a>=0&&b<=stage.frames&&a<b,'caption duration');
          for(const line of caption.split('\\n'))need(RidgeType.width(line)<614,'caption '+line);
          need(stage.render(a).speaker===speaker&&stage.render(b-1).line===caption,'caption cue');
          if(b<stage.frames)need(stage.render(b).line!==caption,'caption exit')
        }
        test[id]=checks
      }
      const frozen=Reels.opening.shots[3].layers.find(l=>l.id==='frozen').children;
      const hands=frozen.filter(l=>l.src&&/hour|minute/.test(l.src));
      need(hands.length===2&&hands[0].rotation===90&&hands[1].rotation===-90,'town time');
      return test
    }""")
    page.keyboard.press('d')
    page.keyboard.press('r')
    page.keyboard.press('e')
    page.wait_for_function('document.querySelector("#credit").hidden')
    page.wait_for_timeout(1400)
    page.keyboard.press('e')
    old=page.locator('canvas').screenshot()
    page.wait_for_timeout(150)
    assert old==page.locator('canvas').screenshot()
    page.keyboard.press('d')
    assert old!=page.locator('canvas').screenshot()
    page.keyboard.press('5')
    page.wait_for_function("window.project?.scene===window.Reels?.promo && !!window.project",polling=80)
    for key,film in [('7','threshold'),('8','morning'),('Shift+1','vow0'),('Shift+8','vow7')]:
        page.keyboard.press(key)
        page.wait_for_function("id => !!window.project && window.project.scene === window.Reels[id]",arg=film,polling=80)
    page.close()
    return checks

def game(browser,html,errors,out):
    p=browser.new_page(viewport={'width':960,'height':540})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url[:110]) if r.url.startswith('http') else None)
    p.on('console',lambda m:errors.append(m.text[:100]) if 'Film audio unavailable' in m.text else None)
    p.add_init_script(CLOCK)
    p.goto(html.resolve().as_uri(),timeout=90000)
    p.wait_for_function('window.sliceReady',polling=100,timeout=90000)
    def wait(n=2):return p.evaluate('n=>window.__walkSlice([n,[],false])[1]',n)
    def key(k,n=2):
        p.keyboard.press(k)
        return wait(n)
    assert wait()['stage']=='title'
    assert key('o')['film']['id']=='opening'
    wait(41)
    paused=key('h')['film']['time']
    assert wait(16)['film']['time']==paused
    assert key('m')['mute']
    assert not key('m')['mute']
    key('h')
    assert wait(30)['film']['time']>paused
    s=wait(660)
    assert s['stage']=='title' and s['film'] is None and s['checkpoint'] is None
    assert not p.locator('.theater').count()
    p.screenshot(path=out/'menu.png')
    key('e',18)
    p.wait_for_function("window.sliceState().film?.voiced===true",polling=100,timeout=15000)
    s=wait(12*20+235)
    assert s['mode']=='cinema' and s['film']['id']=='ridge'
    assert p.locator('.theater').is_visible()
    p.screenshot(path=out/'valley.png')
    s=key('x')
    assert s['detail']['id']=='stranger' and not p.locator('.theater').count()
    key('h');key('r',16)
    assert wait()['stage']=='title'
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_function("matchMedia('(prefers-reduced-motion: reduce)').matches",polling=100,timeout=5000)
    p.reload(timeout=90000)
    p.wait_for_function('window.sliceReady',polling=100,timeout=90000)
    assert wait()['titleMenu']['selected']=='Continue'
    s=key('e',20)
    assert s['stage']=='ridge' and s['film'] is None and s['detail']['id']=='stranger'
    # Start a fresh journey to check the reduced-motion pages independently.
    key('h');key('r',16)
    assert key('w')['titleMenu']['selected']=='Start'
    assert key('e')['mode']=='choice'
    key('d')
    s=key('e',20)
    assert s['stage']=='ridge' and s['film'] is None and s['detail']['id']=='ridge',(s['stage'],s['film'],s['detail'].get('id'))
    key('h');key('r',16)
    s=key('7',20)
    assert s['stage']=='spire' and s['slot']==7 and s['checkpoint']=='spire'
    assert p.evaluate("JSON.parse(localStorage.getItem('magnusoft.stillworld.minute.1')).stage")=='ridge'
    p.close()
    return ['overture','pause','mute','end to title','voiced ridge','skip','continue at stranger','reduced motion','chapter shortcut']

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html',type=Path,default=HTML)
    parser.add_argument('--viewer',type=Path,default=HTML.with_name('STILLWORLD-Theater.html'))
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--browsers',nargs='+',default=['chromium','webkit','firefox'])
    parser.add_argument('--only-viewer',action='store_true')
    opts=parser.parse_args()
    opts.out.mkdir(exist_ok=True,parents=True)
    rows=[]
    report=dict(viewer=digest(opts.viewer),game=digest(opts.html),tests=rows)
    with sync_playwright() as pw:
        for name in opts.browsers:
            print(name,flush=True)
            out=opts.out/name
            out.mkdir(exist_ok=True)
            b=getattr(pw,name).launch()
            row={'browser':name,'errors':[]}
            try:
                row['seek']=viewer(b,opts.viewer,row['errors'])
                print(name,'viewer passed',flush=True)
                if not opts.only_viewer:row['game']=game(b,opts.html,row['errors'],out)
                assert not row['errors'],row['errors']
                rows.append(row)
                print(name,'PASS',flush=True)
                (opts.out/'checks.json').write_text(json.dumps(report,indent=2)+'\n')
            finally:b.close()
if __name__=='__main__':main()
