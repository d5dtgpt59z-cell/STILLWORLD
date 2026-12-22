"""Render full game music loops and cue changes without an audio device.

python3 tests/voyage_score.py --out ../review/music --rates 44100 48000
Use --wav for stereo listening copies from the first browser and rate.
"""
from pathlib import Path
import argparse
import base64
import hashlib
import json
import wave

from playwright.sync_api import sync_playwright

SCORE = Path(__file__).resolve().parents[1] / "ridge" / "sound.js"
LOOP = 12 * 32 * .146
RENDER = """async ([cue, rate, loop, wav, route]) => {
  let time = 0, tick, paused = 0, resumed = 0;
  const duration = cue ? loop + 1 : 17;
  const context = new OfflineAudioContext(2, Math.ceil(duration*rate), rate);
  const api = new Proxy(context, {get(c,k){
    if(k === 'currentTime') return time;
    if(k === 'suspend') return () => {paused++; return Promise.resolve()};
    if(k === 'resume') return () => {resumed++; return Promise.resolve()};
    const value = c[k];
    return typeof value === 'function' ? value.bind(c) : value;
  }});
  // Simulate the scheduling clock before rendering the exact graph.
  window.AudioContext = function(){return api};
  window.setInterval = fn => {tick = fn};
  window.clearInterval = () => {tick = null};
  const music = StillSound();
  music.cue(cue || route[0]);
  music.start();
  if(!tick) throw Error('No scheduler');
  if(cue){
    for(time=.13; time<duration; time+=.13) tick();
  }else{
    for(let n=0; n<duration*10; n++){
      time=n/10;
      if(n===10) music.cue(route[1]);
      if(n===30) music.mute(true);
      if(n===40) music.mute(false);
      if(n===50){
        music.pause(true);
        if(tick) throw Error('Music still scheduling while paused');
        music.pause(false);
        if(!tick) throw Error('Music did not resume');
      }
      if(n===55) music.cue(route[2]);
      if(n===75) music.cue('listen');
      if(n===96) music.cue(route[3]);
      if(n===113) music.cue('still');
      if(n===125) music.cue(route[4]);
      if(n===145) music.cue(route[5]);
      if(tick) tick();
    }
    if(paused!==1 || resumed!==2) throw Error('Pause/resume was skipped');
  }
  const audio = await context.startRendering();
  const report = {cue:cue||'changes',rate,seconds:duration,channels:[]};
  for(let i=0; i<2; i++){
    const d=audio.getChannelData(i);
    let peak=0,sum=0,jump=0;
    for(let k=0; k<d.length; k++){
      peak=Math.max(peak,Math.abs(d[k]));
      sum+=d[k]*d[k];
      if(k)jump=Math.max(jump,Math.abs(d[k]-d[k-1]));
    }
    const rms=Math.sqrt(sum/d.length);
    if(!(peak<.85 && rms>.02 && rms<.1 && jump<.06)) throw Error('Invalid level '+[peak,rms,jump]);
    const row={peak,rms,jump};
    if(cue){
      const at=Math.round((loop+.03)*rate),span=Math.round(.1*rate);
      const edge=d.subarray(at-span,at+span);
      row.seamRms=Math.sqrt(edge.reduce((s,x)=>s+x*x,0)/edge.length);
      if(!(row.seamRms>.012))throw Error('Loop fell silent');
    }else{
      const level=(a,b)=>d.subarray(Math.round(a*rate),Math.round(b*rate)).reduce((v,x)=>Math.max(v,Math.abs(x)),0);
      row.quiet=[level(3.5,4),level(9,9.5),level(12,12.5)];
      row.playing=[level(1.5,2.75),level(4.4,5),level(6,7),level(10,11),level(13,14),level(15,16)];
      if(Math.max(...row.quiet)>.001 || Math.min(...row.playing)<.02) throw Error('Cue change failed');
    }
    report.channels.push(row);
  }
  if(wav && cue){
    const l=audio.getChannelData(0),r=audio.getChannelData(1);
    const pcm=new Int16Array(2*l.length);
    for(let k=0;k<l.length;k++){
      const gain=32767*Math.min(1,(l.length-1-k)/rate);
      pcm[k*2]=Math.round(l[k]*gain);
      pcm[k*2+1]=Math.round(r[k]*gain);
    }
    const bytes=new Uint8Array(pcm.buffer),pieces=[];
    for(let k=0;k<bytes.length;k+=24576)pieces.push(btoa(String.fromCharCode(...bytes.subarray(k,k+24576))));
    report.audio=pieces.join('');
  }
  return report;
}"""


def main(loops=None, route=None, description=__doc__):
    loops = loops or {'sound': LOOP, 'cantor': LOOP}
    route = route or ['bough', 'sound', 'cantor', 'cantor', 'sound', 'end']
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--rates', type=int, nargs='+', default=[44100, 48000])
    parser.add_argument('--browsers', nargs='+', default=['chromium'])
    parser.add_argument('--wav', action='store_true')
    options = parser.parse_args()
    options.out.mkdir(parents=True, exist_ok=True)
    sha = hashlib.sha256(SCORE.read_bytes()).hexdigest()
    tests = []
    with sync_playwright() as pw:
        for engine in options.browsers:
            args = ['--disable-audio-output'] if engine == 'chromium' else []
            browser = getattr(pw, engine).launch(args=args)
            try:
                for rate in options.rates:
                    wav = options.wav and rate == options.rates[0] and engine == options.browsers[0]
                    for cue, seconds in [*loops.items(), ('', 0)]:
                        page = browser.new_page()
                        page.add_script_tag(path=SCORE)
                        result = page.evaluate(RENDER, [cue, rate, seconds, wav, route])
                        page.close()
                        if 'audio' in result:
                            with wave.open(str(options.out / (cue + '.wav')), 'wb') as dest:
                                dest.setparams((2, 2, rate, 0, 'NONE', ''))
                                dest.writeframes(base64.b64decode(result.pop('audio')))
                        tests.append(dict(engine=engine, passed=True, **result))
                        print(engine, rate, result['cue'], 'PASS', flush=True)
            finally:
                browser.close()
    assert hashlib.sha256(SCORE.read_bytes()).hexdigest() == sha
    report = dict(scoreHash=sha, tests=tests)
    (options.out / 'music.json').write_text(json.dumps(report, indent=2)+'\n')


if __name__ == '__main__':
    main()
