from pathlib import Path
from playwright.sync_api import sync_playwright
import time,base64,json
start=time.monotonic()
def elapsed():return round(time.monotonic()-start,2)
folder=Path('work/preview')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True)
 page=browser.new_page(viewport=dict(width=960,height=540))
 page.on('console',lambda m: print(elapsed(),m.text[:250],flush=True))
 page.on('pageerror',lambda e: print('Error:',e,flush=True))
 page.add_init_script('''{
 const times=new Map(),queue=[];let id=0;
 window.requestAnimationFrame=f=>queue.push(f);
 window.setInterval=(f,ms)=>{times.set(++id,{f,ms,t:window.testTime+ms});return id};
 window.clearInterval=i=>times.delete(i);
 window.testTime=0;
 window.tick=t=>{
   window.testTime=t;
   for(const item of times.values())if(t>=item.t){item.f();item.t+=item.ms}
   for(const cb of queue.splice(0))cb(t+1000);
 };
 const ctx=new OfflineAudioContext(2,48000*21,48000);
 window.hold=ctx.suspend.bind(ctx);window.go=ctx.resume.bind(ctx);
 ctx.suspend=ctx.resume=()=>Promise.resolve();
 window.device=ctx;
 window.AudioContext=function(){return ctx};
 }''')
 page.goto(Path('outputs/STILLWORLD-The-Bell-Keeper.html').resolve().as_uri())
 page.wait_for_selector('main[data-state=command]',state='attached',timeout=5000)
 page.mouse.click(470,35)
 page.mouse.move(0,0)
 result=page.evaluate('''async()=>{
 const display=document.querySelector('canvas'),stage=document.querySelector('main');
 const up=document.createElement('canvas'); up.width=1920; up.height=1080;
 const c=up.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
 const packets=[];let bad=null;
 const enc=new VideoEncoder({
   output(chunk){let data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);packets.push(data)},
   error(e){bad=e;console.error(e.toString())}
 });
 enc.configure({codec:'avc1.64002A',width:1920,height:1080,avc:{format:'annexb'},framerate:60,bitrate:30000000,latencyMode:'realtime'});
 let count=0,command=-1,flavor='',lastHp='',first=true;
 function press(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{key:k,bubbles:true}))}
 function draw(f){
  tick(f/60*1000);
  const o=stage.dataset, actor=o.actor;
  if (o.state==='command'){
    if(command<0){count++; command=f;console.log('command',count,actor,f/60)}
    const dt=f-command;
    if(count===1&&dt===71)press('2');
    if((count===2||count===3)&&dt===21)press('ArrowRight');
    if((count===2||count===3)&&dt===59)press('Enter');
    if(count>3&&dt===32)press('1');
  }else command=-1;
  const label=document.querySelector('#live').innerText;
  if(flavor!==label||lastHp!==o.hp){console.log((f/60).toFixed(2),label,o.hp);flavor=label;lastHp=o.hp}
  c.drawImage(display,0,0,1920,1080);
  const frame=new VideoFrame(up,{timestamp:Math.round(f*1e6/60),duration:16667});
  enc.encode(frame,{keyFrame:f%120===0});frame.close();
 }
 const waits=[];
 for(let f=1;f<21*60;f++){
    waits.push(hold(f/60).then(async()=>{
       if(bad)throw bad;
       if(enc.encodeQueueSize>9)await enc.flush();
       draw(f);
       await go();
    }));
 }
 draw(0);
 const snd=await device.startRendering();
 await Promise.all(waits);
 await enc.flush();enc.close();
 const wav=new Int16Array(snd.length*2);
 for(let ch=0;ch<2;ch++){
    const arr=snd.getChannelData(ch);
    for(let i=0;i<arr.length;i++)wav[i*2+ch]=Math.round(Math.max(-1,Math.min(arr[i],1))*32767);
 }
 window.streams={video:new Blob(packets),audio:new Blob([wav])};
 window.pack=async(key,o,n)=>{
   const slice=streams[key].slice(o,o+n);
   return new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(slice)})
 };
 return {audio:streams.audio.size,video:streams.video.size,count:packets.length};
}''')
 print(elapsed(),result,flush=True)
 for stream,suffix in [('video','264'),('audio','pcm')]:
  with open(folder/('native.'+suffix),'wb') as f:
   for offset in range(0,result[stream],4*1024*1024):
    f.write(base64.b64decode(page.evaluate(f'pack("{stream}",{offset},4194304)')))
 print('Produced files',elapsed())
 browser.close()
