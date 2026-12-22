from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 score=Path('audio/score.js').read_text()
 prelude=score[score.index(' function lastTrain'):score.index(' async function start')]
 r=p.evaluate('''async ()=>{const ctx=new OfflineAudioContext(2,32000*20,32000);
 '''+prelude+'''
 const d=lastTrain(ctx.destination,0),b=await ctx.startRendering();
 const channel=b.getChannelData(0), levels=[];
 for(let sec=0;sec<20;sec++){
  let peak=0;
  for(let i=sec*32000;i<(sec+1)*32000;i++)peak=Math.max(peak,Math.abs(channel[i]));
  levels.push(peak)
 }
 return {startTrack:d,peaks:levels}
 }''')
 print(r['startTrack'],max(r['peaks']),r['peaks'][-1])
 assert 0.01<max(r['peaks'])<1 and r['peaks'][-1]<.01
 Path('../../work/deep/music.json').write_text(json.dumps(r,indent=2))
 b.close()
