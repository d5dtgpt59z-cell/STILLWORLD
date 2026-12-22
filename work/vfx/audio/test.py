from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,subprocess
ws=Path('../../work/vfx/audio')
h="""
async () => {
 const events=[];
 let cursor=0,label='',start=performance.now();
 function event(type,d={}){events.push([cursor,type,structuredClone(d),label])}
 const b=BellBattle("wait",event,"bridge");
 const turns=[[1],[1],[1],[0,0],[0,0],[0,0],[1],[2],[2]];
 let i=0;event('reset');
 for(let n=0;n<12*60;n++){
  cursor=n/60;
  if(b.canAct()&&turns[i])b.choose(...turns[i++])
  b.tick(1/60);
 }
 let eventCount=events.length;
 for(const [room,list] of Object.entries({bridge:['fist','crush','toll'],ray:['glare','refract'],coffin:['march'],parasol:['curtain'],mine:['shift','shriek','coals']})){
  label=room;event('reset');
  for(const key of list){
    const a={key,actor:-1,impact:.6,target:1,foe:key==='shift'||key==='shriek'?1:0};
    event('begin',a);cursor+=.6;event('impact',a);cursor+=.8;
  }
 }
 event('phase');cursor+=1.1;
 for(const key of ['guard','tonic','attack','attack','attack']){
    const a={key,actor:key==='attack'?i++%3:2,impact:.432,target:0};
    event('begin',a);cursor+=.432;event('impact',a);if(key==='tonic')event('heal',{revived:true,target:1});cursor+=.71;
 }
 event('defeat');cursor+=.62;event('end',{result:'win'});cursor+=2;
 const end=performance.now();
 const mix=await BattlePreviewAudio(cursor,events);
 const left=mix.getChannelData(0),right=mix.getChannelData(1);
 let peak=0,pow=0,diff=0;
 for(let j=0;j<mix.length;j++){
    peak=Math.max(peak,Math.abs(left[j]),Math.abs(right[j]));
    pow+=left[j]*left[j]+right[j]*right[j];diff+=(left[j]-right[j])**2
 }
 window.mix=mix;
 return {eventCount,count:events.length,length:mix.length,sr:mix.sampleRate,duration:mix.duration,peak,rms:Math.sqrt(pow/(2*mix.length)),stereo:Math.sqrt(diff/mix.length),ms:performance.now()-end}
}"""
dump="""(start)=> {
 let left=mix.getChannelData(0),right=mix.getChannelData(1), count=Math.min(65536,mix.length-start);
 let data=new Float32Array(2*count);
 for(let i=0;i<count;i++){data[2*i]=left[start+i];data[2*i+1]=right[start+i]}
 let bytes=new Uint8Array(data.buffer), str='';
 for(let j=0;j<bytes.length;j+=16384)str+=String.fromCharCode(...bytes.subarray(j,j+16384))
 return btoa(str);
}"""
with sync_playwright() as pw:
 for en in ('chromium','webkit','firefox'):
  browser=getattr(pw,en).launch()
  page=browser.new_page()
  page.on('pageerror',lambda e:print('Page error',e))
  page.add_script_tag(path='combat/battle.js')
  page.add_script_tag(path='combat/sound.js')
  res=page.evaluate(h)
  print(en,res,flush=True)
  if en=='chromium':
   with (ws/'effects.f32le').open('wb') as f:
    for i in range(0,res['length'],65536):f.write(base64.b64decode(page.evaluate(dump,i)))
   subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','48000','-ac','2','-i',ws/'effects.f32le',ws/'effects.wav'],check=True)
  browser.close()
