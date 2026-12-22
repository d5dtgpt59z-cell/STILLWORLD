from pathlib import Path
import json
from playwright.sync_api import sync_playwright
code=Path('work/audio-test-alt.js').read_text()
with sync_playwright() as pw:
  for item in (pw.chromium,):
    print(item.name)
    browser=item.launch(headless=True)
    page=browser.new_page()
    page.on("pageerror", lambda e: print("ERROR",e))
    page.set_content('<button id="go">Sound</button>')
    page.add_script_tag(content=code)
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
    print(page.evaluate('''() => [ctx.state,ctx.currentTime,elapsed]'''))
    page.evaluate('''() => {s.cue('listen');s.cue('still');s.cue('return');s.pause(true)}''')
    page.wait_for_timeout(100)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    page.evaluate('''() => {s.pause(false);s.cue('end');s.mute(true);s.cue('reset');s.mute(false)}''')
    page.wait_for_timeout(150)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    if item==pw.chromium:
      result=page.evaluate('''async () => {
        await ctx.close();
        const rate=44100, duration=22;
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
        const actions={10:'listen',11:'still',12:'page',13:'return',17:'end',21:'reset'};
        for(let i=1;i<duration*5;i++){
          ac.suspend(i/5).then(()=>{
            if(actions[i/5])player.cue(actions[i/5]);
            if(i===187)player.mute(true);
            if(i===192)player.mute(false);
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
        const mix=new Int16Array(l.length);
        for (let j=0;j<l.length;j++)mix[j]=(l[j]+r[j])*32767;
        const u=new Uint8Array(mix.buffer);
        let str='';
        for(let j=0;j<u.length;j+=65536)str+=String.fromCharCode(...u.slice(j,j+65536));
        return btoa(str);
      }''')
      import base64,wave
      with wave.open('work/audio-test.wav','wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(44100)
        f.writeframes(base64.b64decode(result))
    browser.close()
