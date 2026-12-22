from playwright.sync_api import sync_playwright
from pathlib import Path
import json, hashlib, base64
root=Path('../../work/iii/score').resolve()
new=Path('ridge/sound.js').read_text()
old=(root/'original.js').read_text()
def test(page,code,name,length):
    page.evaluate(code.replace('  let ac, out, horizon','  window.checkChart={score,coda}; let ac, out, horizon'))
    return page.evaluate("""async ([cue,length])=>{
      let time=0,tick,starts=0,stops=0;
      const context=new OfflineAudioContext(2,Math.ceil(length*44100),44100);
      let api=new Proxy(context,{get(c,k){
        if(k==='currentTime')return time;
        if(k==='resume')return ()=>{starts++;return Promise.resolve()};
        if(k==='suspend')return ()=>{stops++;return Promise.resolve()};
        const value=c[k];return typeof value==='function'?value.bind(c):value;
      }})
      window.AudioContext=function(){return api};
      window.setInterval=fn=>{tick=fn};window.clearInterval=()=>{tick=null};
      const music=StillSound();music.cue(cue);music.start();
      if(!tick)throw Error('Failed to start cue');
      for(time=.13;time<length;time+=.13) tick();
      const rendered=await context.startRendering();
      let report={channels:[],length,starts,stops};
      for(let k=0;k<2;k++){
        const d=rendered.getChannelData(k);let peak=0,power=0,jumps=0,seamPower=0,checksum=0,big=[],seamAt=0;
        for(let i=0;i<d.length;i++){
          if(!Number.isFinite(d[i]))throw Error('Invalid sample');
          peak=Math.max(peak,Math.abs(d[i]));power+=d[i]*d[i];
          checksum=(Math.imul(checksum,31)+Math.floor(d[i]*1e7))|0;
          if(i>0&&Math.abs(d[i]-d[i-1])>.06)big.push([i/44100,d[i]-d[i-1]]);if(i>0&&Math.abs(i-((length-1)*44100))<4410){
            jumps=Math.max(jumps,Math.abs(d[i]-d[i-1]));seamPower+=d[i]*d[i];
          }
        }
        report.channels.push({big:big.slice(0,14),count:big.length,peak,rms:Math.sqrt(power/d.length),seamRms:Math.sqrt(seamPower/8820),jumps,checksum});
      }
      return report;
    }""",[name,length])
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--disable-audio-output'])
 page=b.new_page()
 results={}
 for name,duration in [('reset',5),('end',6),('bough',16*.246*12+1),('grove',12*.352*12+1),('sound',32*.146*12+1),('cantor',16*.292*12+1)]:
    result=test(page,new,name,duration)
    if name in ('reset','end','grove','bough'):
        ref=test(page,old,name,duration)
        for x,y in zip(ref['channels'],result['channels']):
           for field in ('peak','rms','jumps','seamRms'):assert abs(x[field]-y[field])<1e-6
    for row in result['channels']:assert .01<row['rms']<.6 and .01<row['seamRms'] and row['peak']<1
    results[name]=result
    print(name, [{key:round(c[key],4) for key in ('peak','rms','seamRms','jumps','count')} for c in result['channels']],flush=True)
 b.close()
(root/'qa-44100.json').write_text(json.dumps(results,indent=2))
