"""Exercise the offline practice page, with no network or game state edits.

    python3 tests/practice.py --out ../../work/vfx/checks/practice
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib
import argparse
import json

CLOCK="""()=>{
  let next,t=100;
  window.requestAnimationFrame=f=>{next=f;return 1};
  window.stepPractice=(n=1)=>{while(n--)next(t+=60)};
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dst,...args){
    if(dst===this.context.destination && this.context.sampleRate===32000){
      const tap=this.context.createAnalyser();
      connect.call(this,tap);
      const data=new Float32Array(tap.fftSize);
      let peak=0;
      window.measure=()=>{
        tap.getFloatTimeDomainData(data);
        peak=Math.max(peak,...data.map(Math.abs));
        return {state:this.context.state,peak}
      }
    }
    return connect.call(this,dst,...args)
  }
}"""
RUN="""()=>{
  const key=code=>{
    for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code,cancelable:true}));
  };
  const start=practiceState(),seen=new Set();
  for(let n=0;n<3000;n++){
    const s=practiceState();
    if(s.state==='win'&&s.ending>=1.08){
      key('KeyE');
      const next=practiceState();
      if(next.index!==(s.index+1)%5||next.state!=='command'||next.commands)throw Error('Bad continuation');
      return {id:s.id,next:next.id,state:s.state,commands:s.commands,seen:[...seen]};
    }
    if(s.state==='loss')throw Error('Unexpected defeat in '+s.id);
    if(s.action)seen.add(s.action);
    if(s.state==='command'){
      const heal=Math.min(...s.party)<65&&!s.disabled[3];
      key(heal?'Digit4':s.disabled[1]?'Digit1':'Digit2');
    }
    if(practiceState().state==='target')key('KeyE');
    stepPractice(2)
  }
  throw Error('Fight stalled in '+start.id)
}"""

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html',type=Path,default=Path(__file__).resolve().parents[2]/'STILLWORLD-Battle-Practice.html')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--browser',default='chromium',choices=['chromium','webkit','firefox'])
    parser.add_argument('--silent-output',action='store_true',
                        help='Render the opening mix without opening the system output device.')
    args=parser.parse_args()
    out=args.out
    out.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        # Chromium has a silent destination. In WebKit and Firefox capture
        # the initial command through the browser's offline audio renderer.
        render=args.silent_output and args.browser!='chromium'
        options={'args':['--disable-audio-output']} if args.silent_output and not render else {}
        b=getattr(pw,args.browser).launch(**options)
        # WebKit's network emulator blocks the initial file: navigation as
        # well as network access. Block HTTP from the outset in all engines.
        pg=b.new_page(viewport={'width':960,'height':540},offline=args.browser!='webkit')
        pg.route('http*://**/*',lambda route:route.abort())
        errors=[]
        pg.on('pageerror',lambda err:errors.append(str(err)))
        pg.on('request',lambda req:errors.append(req.url[:90]) if req.url.startswith('http') else None)
        pg.add_init_script('('+CLOCK+')()')
        if render:
            pg.add_init_script('''window.AudioContext=function(){
                return window.openingMix=new OfflineAudioContext(2,24000,48000)
            }''')
        pg.goto(args.html.resolve().as_uri())
        pg.context.set_offline(True)
        pg.wait_for_function('!!window.practiceState',polling=30,timeout=10000)
        state=lambda:pg.evaluate('practiceState()')
        key=pg.keyboard.press
        assert state()['id']=='bridge' and state()['state']=='command'
        key('1')
        pg.evaluate('stepPractice(8)')
        if render:
            sound=pg.evaluate('''async()=>{
                const buffer=await openingMix.startRendering();
                const peaks=[0,1].map(i=>buffer.getChannelData(i).reduce((p,s)=>Math.max(p,Math.abs(s)),0));
                return {output:'offline',peak:Math.max(...peaks),channels:peaks}
            }''')
            assert min(sound['channels'])>0.0001,sound
        else:
            pg.wait_for_function("GameScore.state().playing==='boss' && window.measure && measure().peak>0.0001",polling=50,timeout=8000)
            sound=pg.evaluate('measure()')
            assert sound['peak']>.0001
            if args.silent_output:sound['output']='silent'
        report=dict(htmlHash=hashlib.sha256(args.html.read_bytes()).hexdigest(),browser=args.browser,errors=errors,sound=sound,wins=[])
        key('h')
        before=state()
        pg.evaluate('stepPractice(40)')
        assert before['paused'] and before==state()
        pg.screenshot(path=out/'guide.png')
        key('h')
        key('r')
        assert not state()['commands']
        key('m')
        assert state()['muted']
        key('m')
        key('v')
        assert state()['reduced']!=before['reduced']
        key('v')
        key('t')
        assert state()['mode']=='active'
        key('t')
        for direction,ids in [('[',['ray','coffin','parasol','mine','bridge']),(']',['mine','parasol','coffin','ray','bridge'])]:
            for room in ids:
                key(direction)
                assert state()['id']==room and state()['state']=='command'
        # Follow the actual first-time shortcut as advertised, one confirm
        # per hero, then wait for the Keeper's attack and the automatic reply.
        report['opening']=[]
        for command in ('counter','map','redirect'):
            pg.evaluate('''()=>{for(let i=0;i<150&&practiceState().state!=='command';i++)stepPractice()}''')
            assert state()['state']=='command' and state()['command']==command, state()
            report['opening'].append(command)
            key('e')
        pg.evaluate('''()=>{for(let i=0;i<180&&!practiceState().relays;i++)stepPractice()}''')
        assert state()['best']==243 and state()['relays']==1,state()
        report['relayDamage']=state()['best']
        pg.screenshot(path=out/'opening.png')
        key('r')
        for _ in range(5):
            report['wins'].append(pg.evaluate(RUN))
        assert len({r['id'] for r in report['wins']})==5
        assert state()['id']=='bridge'
        if not render:
            key(']')
            key(']')
            pg.wait_for_function("GameScore.state().playing==='fight'",polling=50,timeout=8000)
            report['score']=['boss','fight']
        assert not errors,errors
        (out/'practice.json').write_text(json.dumps(report,indent=2)+'\n')
        print(args.browser,'PASS',report['sound'],[(r['id'],r['commands']) for r in report['wins']])
        b.close()
