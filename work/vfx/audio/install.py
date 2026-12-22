from pathlib import Path
ws=Path('../../work/vfx')
before=ws/'before'
s=(before/'combat/sound.js').read_text().replace('function BattleSound() {','function BattleSound(offline) {').replace('  let field=true,mine=false;',"""  let field=!offline,mine=false,cursor=0;
  const now=()=>offline?cursor:ac.currentTime;""")
s=s.replace("  function build() {",(ws/'audio/samples').read_text()+"\n  function build() {")
s=s.replace("kit={lead,strings,bass,key,kick,tom,snare,bell,noise};","kit={lead,strings,bass,key,kick,tom,snare,bell,noise,...foley()};")
s=s.replace('const now=ac.currentTime;','const time=now();').replace('setTargetAtTime(0,now,','setTargetAtTime(0,time,').replace('src.stop(now+.12)','src.stop(time+.12)')
s=s.replace('tail=.046) {','tail=.046,pan=null,endPan=pan) {')
s=s.replace('    src.connect(env).connect(track.node);',"""    src.connect(env);
    if(pan!==null&&ac.createStereoPanner){
      const panner=ac.createStereoPanner();
      panner.pan.setValueAtTime(pan,t);
      if(pan!==endPan)panner.pan.linearRampToValueAtTime(endPan,t+len);
      env.connect(panner).connect(track.node)
    }else env.connect(track.node);""")
s=s.replace("function schedule(){","function schedule(until=now()+.21){").replace("    if(next<ac.currentTime)","    if(!offline&&next<ac.currentTime)").replace("while(next<ac.currentTime+.21)","while(next<until)")
s=s.replace("const t=ac.currentTime+.04;","const t=now()+.04;").replace("  function clock(){","  function clock(){\n    if(offline)return;")
s=s.replace('beat=0; next=ac.currentTime+.035;', 'beat=0; next=now()+.035;')
s=s.replace("if(!ac||paused||muted||!effects||effects.voices.size>54)","if(!ac||paused||muted||!effects||(!offline&&effects.voices.size>54))")
s=s.replace("const t=ac.currentTime+.004;", "const t=now()+.004;")
removed=['shift','shriek','attack','hit','heavy','map','counter','mail','guard','crack']
s='\n'.join(l for l in s.splitlines() if all("case '"+k+"':" not in l for k in removed))+'\n'
s=s.replace('  function sync(force=false){',(ws/'audio/signal').read_text()+'''
  // The review reel uses exactly the same synth and data as live play. Each
  // event can schedule a tail, even when a new animation has already begun.
  function render(events){
    ac=offline;build();
    const duration=ac.length/ac.sampleRate;
    for(const [when,type,d,id] of events){
      if(!Number.isFinite(when)||when<0||when>=duration)continue;
      if(when<cursor)throw Error('Battle audio events must be chronological.');
      schedule(when);cursor=when;
      if(id)mine=id==='mine';
      if(type==='reset'){
        level=1;finale='';transition();
      }else event(type,d)
    }
    schedule(duration);
    // Briefly release the music at the edit point.
    out.gain.setValueAtTime(.88,Math.max(0,duration-.14));
    out.gain.linearRampToValueAtTime(0,duration-.006);
    return ac.startRendering()
  }
  function sync(force=false){''')
s=s.replace('    cue,','    cue,event,render,')
s+="""
window.BattlePreviewAudio=async function(duration,events){
  const rate=48000,ac=new OfflineAudioContext(2,Math.round(duration*rate),rate);
  return window.BattleSound(ac).render(events)
};
"""
Path('combat/sound.js').write_text(s)
p=(before/'encounter.js').read_text()
start=p.index('    switch(event){')
end=p.index(' function enterField()',start)
p=p[:start]+"""    sound.event(event,d);
    if(event==='ready'){
      foe=target=null;note='';
      const plan=!used[d.i]&&id==='bridge'?1:memory[d.i];
      selected=game.list()[plan]?.disabled?0:plan
    }
    if(event==='begin'){foe=target=null;note=''}
    if(event==='end')foe=target=null
 }
"""+p[end:]
Path('encounter.js').write_text(p)
