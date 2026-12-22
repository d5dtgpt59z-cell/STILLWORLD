from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, subprocess, re, sys
path=Path('../../../outputs/STILLWORLD-First-Light/cinema/sound.js').resolve()
with sync_playwright() as p:
 for browser in sys.argv[1:] or ['chromium','webkit','firefox']:
  b=getattr(p,browser).launch()
  page=b.new_page()
  page.add_script_tag(path=path)
  for name,d in [('ridge',15),('tide',14),('wire',18)]:
   meta=page.evaluate("""async ([id,d])=>{
    const sr=48000,ac=new OfflineAudioContext(2,d*sr,sr),a=performance.now();
    const music=CinemaSound(ac,ac.destination,id),b=performance.now();
    const result=await ac.startRendering(),c=performance.now();
    let l=result.getChannelData(0),r=result.getChannelData(1),x=0,sum=0,quiet=0;
    const out=new Float32Array(d*sr*2);
    for(let i=0;i<d*sr;i++){
      x=Math.max(x,Math.abs(l[i]),Math.abs(r[i]));
      sum+=l[i]**2+r[i]**2;
      if(id==='ridge'&&i/sr>7.801&&i/sr<10.16)quiet+=Math.abs(l[i])+Math.abs(r[i]);
      out[2*i]=l[i];out[2*i+1]=r[i];
    }
    if(id==='ridge'&&quiet>0)throw Error('Ridge still audible.');
    const bytes=new Uint8Array(out.buffer);let buf='';
    for(let i=0;i<bytes.length;i+=4096)buf+=String.fromCharCode(...bytes.subarray(i,i+4096));
    return {peak:x,rms:Math.sqrt(sum/out.length),quiet,prepareMs:b-a,renderMs:c-b,sound:btoa(buf)};
   }""",[name,d])
   raw=base64.b64decode(meta.pop('sound'))
   print(browser,name,meta, flush=True)
   cmd=['ffmpeg','-hide_banner','-nostats','-y','-f','f32le','-ac','2','-ar','48000','-i','pipe:0','-af','ebur128=peak=true','-c:a','pcm_s24le',browser+'-'+name+'.wav']
   log=subprocess.run(cmd,input=raw,capture_output=True,check=True).stderr.decode().split("Summary:")[-1]
   print([re.search(r"\b"+key+r":\s*([-\d.]+)",log).group(1) for key in ('I','LRA','Peak')],flush=True)
  b.close()
