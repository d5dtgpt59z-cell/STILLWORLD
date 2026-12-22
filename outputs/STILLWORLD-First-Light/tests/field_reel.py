"""Keyboard gameplay review at 60 fps. The four shots start from isolated
chapter checkpoints so the camera sees the market, chimney and two roads.
The last shot runs from walking to training to victory without cutting away.
Usage from the source folder
  python3 tests/field_reel.py ../STILLWORLD-First-Light.html ../STILLWORLD-Road-to-Battle.mp4
"""
import argparse, json, sys, subprocess, tempfile
from pathlib import Path
from urllib.parse import quote
from playwright.sync_api import sync_playwright
import record

# Log the events before the synth receives them. Match the contacts by video
# frame so the review never relies on an audio device or wall-clock capture.
HOOK = """
  let factory,room='bridge';
  const log=window.reelEvents=[];
  const save=(k,d)=>{if(window.onReel)log.push([captured/60,k,structuredClone(d),room])};
  Object.defineProperty(window,'BattleSound',{
    set(v){factory=v},get(){return (...args)=>{
      const audio=factory(...args),reset=audio.reset,event=audio.event;
      audio.reset=(field,id)=>{room=id||'bridge';save('reset',{});return reset(field,id)};
      audio.event=(k,d)=>{save(k,d);return event(k,d)};
      return audio
    }}
  });
"""
RUN = """async ([stage,idx])=>{
  const key=(code,kind)=>dispatchEvent(new KeyboardEvent(kind,{code,cancelable:true}));
  const down=k=>key(k,'keydown'),up=k=>key(k,'keyup');
  async function wait(n,capture=true){await __recordSlice(n,capture)}
  async function tap(code,n){down(code);up(code);await wait(n)}
  async function until(fn,n){
    while(n--&&!fn(sliceState()))await wait(1);
    if(!fn(sliceState()))throw Error('Missed beat '+JSON.stringify(sliceState().detail))
  }
  await wait(3,false);down('KeyE');up('KeyE');await wait(44,false);
  if(sliceState().stage!==stage)throw Error('Did not reach '+stage);
  window.onReel=true;
  if(stage==='bay'){
    if(!idx){
      await wait(32);down('KeyW');await wait(30);up('KeyW');await wait(126)
    }else await wait(116)
  }else if(stage==='north'){
    await wait(12);down('KeyA');await wait(50);down('ShiftLeft');
    await wait(90);up('ShiftLeft');up('KeyA');await wait(22)
  }else{
    await wait(12);down('KeyS');await until(s=>s.wildNear==='coffin',180);up('KeyS');await wait(42);
    await tap('KeyK',25);await tap('KeyW',16);await tap('KeyE',19);await tap('KeyS',30);await tap('KeyE',18);
    await tap('KeyS',10);await tap('KeyD',24);await tap('KeyE',50);
    for(let i=0;i<2;i++){await tap('Tab',34);await tap('KeyE',38)}
    if(sliceState().growth.skills.join()!=='2,2,2')throw Error('Training failed');
    await tap('KeyK',34);await tap('KeyE',69);
    for(const name of ['Northbound','Star Mail','Round Trip']){
      await until(s=>s.mode==='command',360);await wait(15);
      await tap('Digit5',4);
      if(sliceState().detail.link!==name)throw Error('Missed '+name);
    }
    for(let n=0;n<10;n++){
      await until(s=>['win','command','loss'].includes(s.mode),420);
      if(sliceState().mode!=='command')break;
      await wait(11);await tap('Digit1',8)
    }
    if(sliceState().mode!=='win'||sliceState().growth.xp!==60)throw Error('Missing victory');
    await wait(240)
  }
  const r=await __recordSlice(0,false);
  return {count:r.captured,sounds:reelEvents}
}"""

def capture(html,pipe):
    trace={'count':0,'sounds':[],'cuts':[]}
    with record.serve(html,pipe) as (base,endpoint),sync_playwright() as playwright:
        browser=playwright.chromium.launch(args=['--disable-audio-output'])
        for i,(stage,x,y,z) in enumerate([('bay',790,550,1),('bay',590,501,2),('north',0,0,1),('east',0,0,1)]):
            p=browser.new_page(viewport={'width':960,'height':540})
            err=[]
            p.on('pageerror',lambda e:err.append(str(e)))
            cfg=json.dumps(dict(fps=60,endpoint=endpoint,batch=record.BATCH))
            state=dict(version=1,stage=stage,flags=dict(bayArrival=True,joined=stage!='bay'),
                       seed=2,tide={},elapsed=80,pos=dict(x=x,y=y,dir='N') if x else None)
            p.add_init_script("""(()=>{
                const k='magnusoft.stillworld.minute.1';
                localStorage.setItem(k,JSON.stringify(%s));
                localStorage.setItem(k+'.settings',JSON.stringify({zoom:%s,mute:false}))
            })()"""%(json.dumps(state),z))
            p.add_init_script('('+record.CLOCK.replace('async function flush()',HOOK+'async function flush()')+')('+cfg+')')
            p.goto(base+'/'+quote(html.name))
            p.wait_for_function('!!window.sliceReady',polling=30)
            r=p.evaluate(RUN,[stage,i])
            if err:raise RuntimeError(err)
            print(stage,r['count'],len(r['sounds']),flush=True)
            trace['cuts'].append([stage,trace['count']])
            trace['sounds'] += [[t+trace['count']/60,k,d,room] for t,k,d,room in r['sounds']]
            trace['count']+=r['count']
            p.close()
        browser.close()
    return trace

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('html',type=Path)
    cli.add_argument('out',type=Path)
    args=cli.parse_args()
    with tempfile.TemporaryDirectory(dir=args.out.parent) as td:
        video=Path(td)/'game.mp4'
        cmd=['ffmpeg','-v','error','-nostdin','-f','rawvideo','-pix_fmt','rgba','-s','960x540',
             '-framerate','60','-i','pipe:0','-vf','scale=1920:1080:flags=neighbor:out_color_matrix=bt709,format=yuv420p',
             '-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-tune','animation',
             '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(video)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:trace=capture(args.html.resolve(),encoder.stdin)
        if encoder.returncode:raise RuntimeError('Video encoding failed')
        video.with_suffix('.json').write_text(json.dumps(trace))
        subprocess.run([sys.executable,str(Path(__file__).with_name('highlight_sound.py')),str(video),str(args.out)],check=True)
