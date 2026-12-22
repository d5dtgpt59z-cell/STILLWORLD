import base64,json,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
audio=(Path('../../../../outputs/STILLWORLD-First-Light/audio')).resolve()
files={p.stem:'data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((audio/'effects').glob('*.mp3'))}
uris={p.stem:p.as_uri() for p in sorted((audio/'effects').glob('*.mp3'))}
keys=[k for k in files if not k.endswith('B')]
order=keys+[k for k in keys if k.startswith('step')]
probes='''
const calls={decodes:[],starts:[],media:[],peak:0,stops:0,urls:[]};
const d=AudioContext.prototype.decodeAudioData;
AudioContext.prototype.decodeAudioData=async function(bytes){
 const buffer=await d.call(this,bytes);
 calls.decodes.push([buffer.duration,Math.max(...buffer.getChannelData(0).slice(0,16000))]);
 return buffer;
};
const native=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=async function(){
  this.muted=true;
  try{
   await native.call(this);
   calls.media.push([this.src.slice(0,14),this.duration,this.volume,this.playbackRate]);
  }catch(e){calls.media.push([e.name,0]);throw e}
};
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){
 calls.starts.push([this.buffer.duration,this.playbackRate.value]);return start.apply(this,args);
};
const stop=AudioBufferSourceNode.prototype.stop;
AudioBufferSourceNode.prototype.stop=function(...args){
 calls.stops++;return stop.apply(this,args);
};
const connect=AudioNode.prototype.connect;
let meter;
AudioNode.prototype.connect=function(dst,...args){
 if(dst===this.context.destination){
   if(!meter){
      meter=this.context.createAnalyser();
      const silent=this.context.createGain();silent.gain.value=0;
      connect.call(meter,silent);
      connect.call(silent,dst);
      const samples=new Float32Array(2048);
      setInterval(()=>{meter.getFloatTimeDomainData(samples);calls.peak=Math.max(calls.peak,...samples)},8);
   }
   return connect.call(this,meter);
 }
 return connect.call(this,dst,...args);
};
const send=k=>GameEffects.play(k);
onkeydown=e=>{
 GameEffects.unlock();
 if(e.code==='KeyE')send('cursor');
 if(e.code==='KeyR'){for(let i=0;i<6;i++)send('accept')}
};
'''
def create(local):
  src=uris if local else files
  file=Path('urls.html' if local else 'packed.html').resolve()
  file.write_text('<!doctype html><meta charset="utf-8"><body><script>window.EffectFiles='+json.dumps(src)+';'+probes+'</script><script>'+ (audio/'effects.js').read_text() +'</script></body>')
  return file.as_uri()
def test(browser,local):
  pg=browser.new_page()
  errors=[]
  pg.on('pageerror',lambda error:errors.append(str(error)))
  pg.goto(create(local))
  pg.wait_for_timeout(100)
  assert pg.evaluate('calls.decodes.length===0 && calls.media.length===0')
  pg.keyboard.press('e')
  pg.wait_for_timeout(260)
  pg.keyboard.press('r')
  pg.wait_for_timeout(300)
  calls=pg.evaluate('calls')
  expected='media' if local else 'starts'
  print('probe',local, {k:len(v) if type(v)==list and len(v)>4 else v for k,v in calls.items()},errors,flush=True)
  assert len(calls[expected])==2
  pg.evaluate('''()=>{GameEffects.quiet(true);send("pickup");GameEffects.mute(true); GameEffects.quiet(false);send("heal");GameEffects.mute(false);send("swing");GameEffects.quiet(true)}''')
  pg.wait_for_timeout(240)
  assert local or len(pg.evaluate('calls.starts'))==2
  pg.evaluate('GameEffects.quiet(false)')
  for k in order:
    pg.evaluate('k=>send(k)',k)
    pg.wait_for_timeout(120)
  pg.wait_for_timeout(220)
  calls=pg.evaluate('calls')
  print('summary',{'used':len(calls[expected]),'decoded':len(calls['decodes']),'peak':calls['peak'],'errors':errors},flush=True)
  assert not errors
  if local:
    assert len(calls['media'])>=35
    assert all(duration[1]>.02 for duration in calls['media'][-33:]),calls['media']
  else:
    assert len(calls['starts'])==35 and len(calls['decodes'])==33
    assert all(d>.02 and p>.01 for d,p in calls['decodes'])
    assert calls['peak']>.012 and calls['peak']<.99
    pg.evaluate('''()=>{GameEffects.mute(true);GameEffects.mute(false); for(const k of Object.keys(EffectFiles)) send(k)}''')
    pg.wait_for_timeout(70)
    assert pg.evaluate('calls.stops')>=12
  pg.close()
  return calls
report={}
with sync_playwright() as pw:
 for engine in (sys.argv[1:] or ['chromium','webkit','firefox']):
  b=getattr(pw,engine).launch()
  print(engine,flush=True)
  for local in (False,True):
   name=engine+('-url' if local else '-packed')
   try:report[name]=test(b,local)
   except Exception as exc: print('FAIL',name,str(exc)[:250],flush=True);report[name]={'error':repr(exc)}
   Path('playback-report.json').write_text(json.dumps(report,indent=2))
  b.close()
assert not any('error' in v for v in report.values())
