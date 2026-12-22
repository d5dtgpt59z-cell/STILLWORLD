from pathlib import Path
import json
from playwright.sync_api import sync_playwright
code=Path('work/sound.js').read_text()
with sync_playwright() as pw:
  for item in (pw.chromium,pw.webkit):
    print(item.name)
    browser=item.launch(headless=True)
    page=browser.new_page()
    page.on("pageerror", lambda e: print("ERROR",e))
    page.set_content('<button id="go">Sound</button>')
    marks = ['ac = new Audio();','const texture = sample','const air = sample','const impulse = sample','const strings = sample','const harp = sample','const flute = sample','bank = { strings:', 'room.buffer = impulse;', 'wet.gain.value =', 'wind.start();','if (phrase && !paused)', 'src.start(when)', 'sync();']
    code=Path('work/sound.js').read_text()
    for m in marks:
      if m in code:
        code=code.replace(m, "window.timings.push(['"+m+"',performance.now()-window.started]);"+m)
    page.add_script_tag(content="window.timings=[];"+code)
    page.evaluate('''() => {
        const Ac=window.AudioContext;
        window.AudioContext=function() {window.ctx=new Ac();return ctx};
        window.s=StillSound();
        document.querySelector('#go').onclick=()=>{
          window.started=performance.now();
          s.start();
          window.elapsed=performance.now()-started;
        };
        s.mute(true);s.cue('page');s.pause(true);s.pause(false);s.mute(false);
    }''')
    page.click('#go')
    page.wait_for_timeout(300)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime,elapsed,timings]'''))
    page.evaluate('''() => {s.cue('listen');s.cue('still');s.cue('return');s.pause(true)}''')
    page.wait_for_timeout(100)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    page.evaluate('''() => {s.pause(false);s.cue('end');s.mute(true);s.cue('reset');s.mute(false)}''')
    page.wait_for_timeout(150)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    if item==pw.chromium:
      print(page.evaluate('''async () => {
        await ctx.close();
        const rate=44100, duration=69;
        const ac=new OfflineAudioContext(2,rate*duration,rate);
        const createSource=ac.createBufferSource.bind(ac);
        let count=0, active=0, max=0;
        ac.createBufferSource=()=>{
          const n=createSource();n.addEventListener('ended',()=>active--);
          count++; max=Math.max(max,++active);
          return n;
        };
        window.AudioContext=function(){return ac};
        window.setInterval=(f)=>{window.sched=f;return 0};
        window.clearInterval=(x)=>window.sched=null;
        const player=StillSound();
        player.start();
        const actions={50:'listen',51:'still',53:'page',54:'return',57:'end',63:'reset'};
        for(let i=1;i<duration*5;i++){
          ac.suspend(i/5).then(()=>{
            if(actions[i/5])player.cue(actions[i/5]);
            if(i===87)player.mute(true);
            if(i===92)player.mute(false);
            if(window.sched)window.sched();
            ac.resume();
          });
        }
        const began=performance.now();
        const data=await ac.startRendering();
        const l=data.getChannelData(0),r=data.getChannelData(1);
        const t=[];
        for(let i=0;i<l.length;i+=rate/2){
          let power=0,peak=0,jump=0;
          for(let j=i;j<i+rate/2;j++){
            peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));
            power+=l[j]**2+r[j]**2;
            jump=Math.max(jump,Math.abs(l[j]-(l[j-1]||0)));
          }
          t.push([i/rate,Math.round(10*Math.log10(power/rate)),Math.round(20*Math.log10(peak)),Math.round(20*Math.log10(jump))]);
        }
        return {count,max,peak:Math.max(...t.map(x=>x[2])),jump:Math.max(...t.map(x=>x[3])),rmspeak:Math.max(...t.map(x=>x[1])),render:performance.now()-began};
      }'''))
    browser.close()
