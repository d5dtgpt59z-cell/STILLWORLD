from pathlib import Path
import json,base64,wave
from playwright.sync_api import sync_playwright
code=Path('work/battle/sound.js').read_text()
with sync_playwright() as pw:
  for item in (pw.chromium,pw.webkit,pw.firefox):
    print(item.name)
    browser=item.launch(headless=True)
    page=browser.new_page()
    page.on("pageerror", lambda e: print("ERROR",e))
    page.set_content('<button id="go">Sound</button>')
    page.add_script_tag(content=code)
    page.evaluate('''() => {
        const Ac=window.AudioContext;
        window.AudioContext=function() {window.ctx=new Ac();return ctx};
        window.s=BattleSound();
        window.names='move choose back ready attack hit heavy map counter mail heal guard warning toll phase down crack'.split(" ");
        document.querySelector('#go').onclick=()=>{
          window.started=performance.now();
          s.unlock();
          window.elapsed=performance.now()-started;
        };
        s.mute(true);s.cue('hit');s.pause(true);s.pause(false);s.mute(false);s.phase(2);s.end('loss');s.reset();
    }''')
    page.click('#go')
    page.wait_for_timeout(300)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime,elapsed]'''))
    page.evaluate('''() => {for(const name of names)s.cue(name);s.phase(2);s.pause(true);s.pause(false)}''')
    page.wait_for_timeout(100)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    page.evaluate('''() => {s.pause(false);s.end('win');s.mute(true);s.reset();s.end('loss');s.reset();s.mute(false)}''')
    page.wait_for_timeout(200)
    print(page.evaluate('''() => [ctx.state,ctx.currentTime]'''))
    if False:
      summary=page.evaluate('''async () => {
        await ctx.close();
        const rate=44100, duration=71;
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
        const player=BattleSound();
        player.unlock();
        for(let i=1;i<duration*10;i++){
          ac.suspend(i/10).then(()=>{
            if(i>=85 && i<255 && i%10===5)player.cue(names[(i-85)/10]);
            if(i===300)player.phase(2);
            if(i===435)player.cue('toll');
            if(i===450)player.mute(true);
            if(i===464)player.mute(false);
            if(i===560)player.end('win');
            if(i===611)player.reset();
            if(i===644)player.end('loss');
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
        const render=performance.now()-began;
        const mix=new Int16Array(l.length);
        for (let j=0;j<l.length;j++)mix[j]=(l[j]+r[j])*16383;
        const u=new Uint8Array(mix.buffer);
        let str='';
        for(let j=0;j<u.length;j+=65536)str+=String.fromCharCode(...u.slice(j,j+65536));
        return {count,max,rmspeak:Math.max(...t.map(x=>x[1])),peak:Math.max(...t.map(x=>x[2])),jump:Math.max(...t.map(x=>x[3])),mute:t[91],postWin:t[121],postLoss:t[141],render,d:btoa(str)};
      }''')
      with wave.open('work/audio-test-battle.wav','wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(44100)
        f.writeframes(base64.b64decode(summary.pop('d')))
      print(summary)
    browser.close()
