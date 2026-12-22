"""Run with python3 tests/play.py [standalone file] [chromium|firefox|webkit].
Browser tests drive the public game with keyboard, mouse and a controllable display clock.
They do not modify combat state, time step limits, turn order, or damage.
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
path=Path(sys.argv[1] if len(sys.argv)>1 else 'STILLWORLD-The-Bell-Keeper.html').resolve()
proof=Path('captures')
proof.mkdir(exist_ok=True)
def verify(engine,w,h):
    b=engine.launch()
    page=b.new_page(viewport={'width':w,'height':h}, reduced_motion='reduce' if engine.name=='firefox' else 'no-preference')
    page.set_default_timeout(7000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('request',lambda req: errors.append(req.url[:64]) if req.url.startswith('http') else None)
    page.route('http*://**',lambda route:route.abort())
    page.add_init_script("""(()=>{
      let next,ms=100;
      window.requestAnimationFrame=fn=>{next=fn;return 1};
      window.runFrames=(n,until)=>{
        for(let i=0;i<n;i++){
          if(until && until.split(',').includes(document.querySelector('main').dataset.state))break;
          next(ms+=100)
        }
        return {...document.querySelector('main').dataset}
      };
    })()""")
    page.goto(path.as_uri())
    page.wait_for_selector("main[data-state='command']")
    def tick(n=0,stop=''):return page.evaluate('(q)=>window.runFrames(...q)',[n,stop])
    def ready():
        a=tick(120,'command,win,loss')
        assert a['state'] in ['command','win','loss'],a
        return a
    key=page.keyboard.press
    def snap(tag):
        if engine.name=='chromium' or tag=='opening':
            page.screenshot(path=str(proof/(engine.name+'-'+tag+'.png')))
    def click(x,y):
        pos=page.locator('canvas').bounding_box()
        page.mouse.click(pos['x']+pos['width']*x/960,pos['y']+pos['height']*y/540)
    def assertState(st):
        x=tick()
        assert x['state']==st,(st,x)
    def restart():
        key('p');assertState('paused');key('r');assertState('command')
    page.mouse.move(0,0)
    start=tick(1)
    assert start['command']=='counter' and start['actor']=='Venn' and start['hp']=='1340'
    snap('opening')
    key('m');key('m')
    key('Escape');assertState('paused');snap('guide')
    key('ArrowRight');key('Enter');assert tick()['mode']=='active'
    key('t');key('Escape');assert tick()['mode']=='wait'
    key('ArrowLeft');assert tick()['command']=='attack'
    key('4');assertState('command')
    click(355,410);assertState('action')
    key('p');frozen=tick(40);assert frozen['state']=='paused'
    key('p');assert ready()['actor']=='Sable'
    assert tick(40)['actor']=='Sable'
    key('2');assert ready()['actor']=='Pip'
    key('ArrowRight');snap('combo');key('Enter')
    tick(26);snap('hit')
    tick(5);snap('return')
    assert ready()['hp']=='1074'
    restart()
    click(208,441);assertState('action')
    assert ready()['actor']=='Sable'
    key('1');assert ready()['actor']=='Pip'
    key('1');assert ready()['actor']=='Venn'
    key('4');assertState('target');snap('target')
    key('ArrowRight');key('Enter');assertState('target')
    key('Escape');assertState('command')
    click(354,444);assertState('target')
    click(534,439);assertState('action')
    tick(6);snap('heal')
    restart()
    # Use every character's special when legal. Attack otherwise.
    phases=set()
    for n in range(40):
        turn=ready()
        phases.add(turn['phase'])
        if turn['state']!='command':break
        key('2')
        if tick()['state']=='command':key('1')
        assertState('action')
        if turn['phase']=='2' and n==9:snap('phase')
    assert phases=={'1','2'} and turn['hp']=='0' and turn['state']=='win',turn
    tick(18);snap('victory')
    click(795,424);assertState('command')
    assert tick()['hp']=='1340'
    for n in range(40):
        turn=ready()
        if turn['state']!='command':break
        key('1')
    assert turn['state']=='loss',turn
    tick(15);snap('defeat')
    key('ArrowDown');key('Enter');assertState('command')
    assert tick()['mode']=='active'
    key('1');assert ready()['actor']=='Sable'
    assert tick(16)['actor']=='Sable'
    key('Tab');assert tick()['actor']=='Pip'
    tick(12);assertState('action')
    tick(1100,'loss');assertState('loss')
    tick(14);key('Enter');assertState('command')
    assert not errors,errors
    print(engine.name,w,h,'passed. Menus, guard, combo, tonic, both phases, victory, defeat, retry and Active.',flush=True)
    b.close()
if __name__=='__main__':
 with sync_playwright() as p:
    for e,w,h in [(p.chromium,1920,1080),(p.webkit,1280,720),(p.firefox,1366,768)]:
        if len(sys.argv)<3 or sys.argv[2]==e.name:verify(e,w,h)
