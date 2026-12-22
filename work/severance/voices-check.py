from playwright.sync_api import sync_playwright
import pathlib,json
w=pathlib.Path(__file__).resolve().parent
with sync_playwright() as pw:
 for name in ['chromium','webkit']:
  b=getattr(pw,name).launch();p=b.new_page()
  p.on('pageerror',lambda e:print('error',str(e)[:210],flush=True))
  p.goto((w/'candidate.html').as_uri());p.wait_for_function("window.sliceReady")
  stats=p.evaluate('''async()=>{
    const report=[],ctx=new OfflineAudioContext(1,100,24000);
    for(const [id,s] of Object.entries(Reels)){
      const tracks=s.audio.filter(t=>t.voice);
      if(!tracks.length){report.push([id,"silent"]);continue}
      if(tracks.length!==1)throw Error(id+" double speech");
      const d=await ctx.decodeAudioData(Uint8Array.from(atob(TheaterAudio[tracks[0].src]),c=>c.charCodeAt(0)).buffer);
      const data=d.getChannelData(0),lines=s.captions.map(([a,b,actor,text])=>{
        if(text.split("\\n").some(l=>RidgeType.width(l)>626))throw Error(id+" long caption "+text)
        let peak=0;
        for(let i=a*1000;i<Math.min(b*1000,data.length);i++)peak=Math.max(peak,Math.abs(data[i]));
        if(peak<.02)throw Error("Missing "+id+text);
        return [actor,peak]
      });
      report.push([id,lines])
    }return report
  }''')
  (w/'qa'/('voice-'+name+'.json')).write_text(json.dumps(stats,indent=1))
  print(name,len(stats),[i for i,v in stats if v=='silent'],sum(len(v) for i,v in stats if v!='silent'),flush=True)
  b.close()
