from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64,wave
here=Path(__file__).parent
code=Path("outputs/STILLWORLD-The-Tide-Room/audio.js").read_text()
with sync_playwright() as pw:
 for eng in [pw.chromium,pw.webkit,pw.firefox]:
  try:
   b=eng.launch(headless=True)
   p=b.new_page()
   p.on('pageerror',lambda e:print('error', e))
   p.set_content('<button>start</button>')
   p.add_script_tag(content=code)
   if eng==pw.chromium:
    res=p.evaluate('''async()=>{
      let rate=48000, duration=83;
      const ctx=new OfflineAudioContext(2,duration*rate,rate);
      const hold=ctx.suspend.bind(ctx),go=ctx.resume.bind(ctx);
      ctx.suspend=ctx.resume=()=>Promise.resolve();
      let count=0,peaks=[],maxLive=0,alive=0;
      for(const name of ['createOscillator','createBufferSource']) {
       const fn=ctx[name].bind(ctx);ctx[name]=()=>{const s=fn();maxLive=Math.max(maxLive,++alive);s.onended=()=>alive--;return s;};
      }
      window.AudioContext=function(){count++;return ctx};
      const s=TideAudio, begin=performance.now();
      s.start();s.start();
      const setup=performance.now()-begin;
      const acts={4:'fire',7:'open',9:'page',11:'paper',13:'close',15:'brass',17:'water',20:'turn',21:'chime',21.1:'ignite',23.05:'answer',24.45:'ring'};
      function tick(i){
       const t=i/20;
       s.update(t,.05,{x:480+390*Math.sin(t*.31-3),y:390+44*Math.sin(t*.64),on:t>21,talk:t>=7&&t<13});
       if(acts[t])s.cue(acts[t]);
       if((t>=2&&t<=6||t>=14&&t<18)&&i%6===1)s.step(t>=14,t<4?'wood':t<7?'rug':'stone');
       if(t===34)s.mute(true);
       if(t===35)s.mute(false);
      }
      tick(0);
      for(let i=1;i<duration*20;++i) hold(i/20).then(()=>{tick(i);go()});
      let sound=await ctx.startRendering();
      const pcm=new Int16Array(rate*duration*2);
      for(let i=0;i<duration;i++){
       let peak=0,energy=0;
       for(let ch=0;ch<2;ch++){
        let v=sound.getChannelData(ch);
        for(let j=i*rate;j<(i+1)*rate;j++) {
         peak=Math.max(peak,Math.abs(v[j]));energy+=v[j]**2;
         pcm[j*2+ch]=Math.round(v[j]*32767);
        }
       }
       peaks.push([i,Math.round(10*Math.log10(energy/rate/2)),Math.round(20*Math.log10(peak)),+peak.toFixed(3)]);
      }
      window.blob=new Blob([pcm]);window.part=o=>new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(blob.slice(o,o+1048576))});
      return {count,maxLive,alive,setup,elapsed:performance.now()-begin,size:blob.size,peaks};
    }''')
    print(json.dumps(res),flush=True)
    with wave.open(str(here/'mix.wav'),'wb') as f:
      f.setparams((2,2,48000,0,'NONE','')); 
      for o in range(0,res['size'],1048576): f.writeframes(base64.b64decode(p.evaluate(f'part({o})')))
    p.reload();p.set_content('<button>start</button>');p.add_script_tag(content=code)
   p.evaluate('''()=>{let A=window.AudioContext;window.AudioContext=function(){return window.ac=new A()};
    document.querySelector('button').onclick=()=>{
      const t=performance.now();
      const a=TideAudio;a.mute(true);a.start();a.start();window.startup=performance.now()-t;
      a.update(0,.02,{x:500,y:400,on:false,talk:false});a.cue('chime');a.cue('answer');a.cue('ring');a.step(true,'wood')
    }}''')
   p.click('button');p.wait_for_timeout(120)
   print(eng.name,p.evaluate('()=>[ac.state,ac.currentTime,startup]'),flush=True)
   p.evaluate('()=>TideAudio.pause(true)');p.wait_for_timeout(120)
   print(eng.name,p.evaluate('()=>[ac.state,ac.currentTime]'),flush=True)
   p.evaluate('()=>TideAudio.pause(false)');p.wait_for_timeout(120)
   print(eng.name,p.evaluate('()=>[ac.state,ac.currentTime]'),flush=True)
   b.close()
  except Exception as e:print(eng.name,e,flush=True)
