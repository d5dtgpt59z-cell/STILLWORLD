"""Validate the offline artifact using actual keyboard events and an accelerated display clock."""
from pathlib import Path
import argparse, hashlib, json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT.with_suffix('.html')
TIMER = """(() => {
  let queue=[],ms=0;
  window.requestAnimationFrame=cb=>queue.push(cb);
  window.stepATB=(n,stop)=> {
    let s=combatState();
    for(let k=0;k<n&&!stop.includes(s.state);k++){
      if(!queue.length)throw Error('animation stopped');
      ms+=50;
      const active=queue; queue=[];
      for(const cb of active)cb(ms);
      s=combatState();
      if(s.party.some(p=>p<0)||s.enemies.some(p=>p<0))throw Error('negative health');
    }
    return s
  }
})()"""
def check(engine, out):
    b=engine.launch()
    errors=[]
    result={'engine':engine.name,'version':b.version,'checks':[]}
    def passed(label):
        result['checks'].append(label)
        print(engine.name,label,flush=True)
    try:
        p=b.new_page(viewport={'width':960,'height':540},reduced_motion='reduce' if engine.name=='firefox' else 'no-preference')
        p.route('http*://**',lambda r:r.abort())
        p.on('pageerror',lambda ex:errors.append(str(ex)))
        p.on('request',lambda req:errors.append(req.url[:80]) if req.url.startswith('http') else None)
        p.add_init_script(TIMER)
        p.goto(HTML.as_uri())
        p.wait_for_function('window.combatReady',polling=60,timeout=6000)
        def tick(n=0,stop=()):
            return p.evaluate('a=>stepATB(...a)',[n,stop])
        key=p.keyboard.press
        def shot(name):
            if engine.name=='chromium':p.screenshot(path=out/(name+'.png'))
        def hold(code,n):
            p.keyboard.down(code);s=tick(n);p.keyboard.up(code);return s
        def verify(state):
            s=tick();assert s['state']==state,s
            return s
        def ready():
            s=tick(240,['command','win','loss'])
            assert s['state'] in ['command','win','loss'],s
            return s
        def restart():
            key('KeyH');verify('paused');key('KeyR');verify('command')
        def run(smart):
            phases=set();shots=set()
            for k in range(70):
                s=ready();phases.add(s['phase'])
                if s['state']!='command':return s,phases
                if smart and s['intent']=='toll' and 'party' not in shots:
                    shot('party');shots.add('party')
                if s['phase']==2 and 'phase' not in shots:
                    shot('phase');shots.add('phase')
                a=s['actor']
                guard=smart and s['intent']=='toll' and a!=0 and not s['disabled'][2]
                special=smart and not s['disabled'][1]
                if guard and 'toll' not in shots:
                    shot('toll');shots.add('toll')
                key('Digit3' if guard else 'Digit2' if special else 'Digit1')
                if tick()['state']=='target':key('KeyE')
                verify('action')
            raise AssertionError('Fight timed out')
        tick(3)
        start=verify('field')
        p.mouse.click(503,221)
        assert hold('ArrowUp',4)['field']['y']==start['field']['y']
        assert hold('KeyW',19)['field']['alert']=='keeper'
        shot('alert')
        assert hold('KeyS',19)['field']['alert'] is None
        passed('No mouse or arrow movement, alert and retreat')
        hold('KeyA',13);hold('KeyW',78);verify('exit');shot('bypass')
        key('KeyR');tick(1)
        hold('KeyW',51);s=verify('command');shot('opening')
        assert s['enemies']==[1340] and s['mode']=='wait' and s['actor']==0
        p.mouse.click(234,408);assert tick(6)['state']=='command'
        key('Digit4');assert verify('command')['tonics']==4
        key('KeyW');key('KeyD');assert verify('command')['command']=='attack'
        key('KeyD');key('KeyE');verify('action');tick(4)
        key('KeyH');paused=verify('paused');shot('guide')
        assert tick(60)['actionTime']==paused['actionTime']
        key('Escape');s=ready()
        assert s['actor']==1 and s['command']=='map' and tick(80)['clock']==s['clock']
        key('KeyE');s=ready();assert s['actor']==2 and s['command']=='redirect'
        key('KeyE');s=ready();assert s['relays']==1 and s['best']==243 and s['enemies']==[1074],s
        passed('Bridge bypass, contact, pause, Wait and 243 relay')
        restart();key('Digit3');ready();key('Digit1');ready();key('Digit1')
        assert ready()['party'][0]==214
        key('Digit4');verify('target');shot('tonic')
        key('KeyX');verify('command');key('Digit4');key('KeyE')
        assert ready()['tonics']==3 and tick()['party'][0]==230
        passed('Guard, tonic, cancel and confirm')
        restart();s,phases=run(False)
        assert s['state']=='loss' and s['party']==[0,0,0],s
        tick(30);shot('loss')
        key('KeyE');verify('command');key('KeyT');key('Digit1')
        s=ready();assert s['mode']=='active'
        tick(34);key('Tab');assert tick()['actor']==2
        assert tick(2000,['loss'])['state']=='loss'
        tick(30);key('KeyT');key('KeyR')
        passed('Defeat, retry, Active, ready selection and unattended defeat')
        s,phases=run(True)
        assert s['state']=='win' and phases=={1,2} and min(s['party'])>0,s
        result['keeper']=s['party']
        tick(30);shot('bridge-win');key('KeyE')
        assert verify('field')['field']['cleared'] and not tick()['field']['enemies']
        tick(1);hold('KeyW',35);verify('exit')
        passed('Both phases, victory and clear field')
        key('KeyE');tick(2);assert verify('field')['id']=='mine';shot('mine')
        hold('KeyA',33);hold('KeyW',53);hold('KeyD',33);hold('KeyW',14);verify('exit')
        key('KeyR');tick(2)
        hold('KeyD',27);hold('KeyW',35);s=verify('command');shot('mine-open')
        assert s['enemies']==[490,135] and s['intent']=='shift'
        key('Digit1');key('KeyD');assert verify('target')['foe']==1;shot('aim')
        key('Escape');verify('command');key('Digit1');key('KeyD');key('KeyE');s=ready()
        assert s['enemies']==[490,77]
        key('Digit2');assert verify('target')['foe']==1;key('KeyE');s=ready()
        assert s['enemies']==[490,54] and s['marks']==[0,3]
        key('Digit1');key('KeyE');s=ready();assert s['enemies']==[490,0] and s['intent']=='coals'
        passed('Mine bypass, visible pair, targeting, Survey and early silence')
        s,_=run(True);assert s['state']=='win',s
        result['mine']=s['party'];tick(30);shot('mine-win')
        key('KeyE');assert verify('field')['field']['cleared']
        key('KeyQ');assert verify('field')['field']['cleared']
        key('KeyH');key('KeyR');assert not verify('field')['field']['cleared']
        key('KeyM');assert tick()['muted'];key('KeyM');assert not tick()['muted']
        passed('Mine victory, return, area reset and mute')
        assert not errors,errors
        result['passed']=True
    except Exception as err:
        import traceback
        errors.append(traceback.format_exc());result['passed']=False
        print(engine.name,errors,flush=True)
    finally:
        result['errors']=errors;b.close()
    return result
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--browsers',nargs='+',default=['chromium','webkit','firefox'])
    a=ap.parse_args();a.out.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        runs=[check(getattr(pw,k),a.out) for k in a.browsers]
    report={'sha256':hashlib.sha256(HTML.read_bytes()).hexdigest(),'tests':runs}
    (a.out/'input.json').write_text(json.dumps(report,indent=2))
    if not all(r['passed'] for r in runs):raise SystemExit(1)
