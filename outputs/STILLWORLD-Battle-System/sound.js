/* STILLWORLD · The Bell Keeper
   "The missing stroke" — F♯ minor, 138 / 156 BPM. All parts, percussion,
   room reflections and cues are generated locally from fixed waveforms. */
window.BattleSound = function BattleSound() {
  'use strict';
  const { sin, exp, PI } = Math, tau = 2*PI;
  let ac, out, room, kit, band, effects, timer, next, beat, level=1, finale='';
  let field=true,mine=false;
  let muted=false, paused=false, failed=false;
  const last=new Map();

  // Root, middle voices, then lead as [sixteenth offset, pitch, duration].
  // The opening leap and falling step answer Venn's quieter ridge theme.
  const chart=[
    [42,57,61, [0,66,2.5, 3,73,2, 6,76,2.6, 9,73,1.5, 11,71,1, 12,69,3]],
    [38,54,57, [0,66,5, 6,69,1.6, 8,73,3, 12,71,2, 14,69,1.6]],
    [40,56,59, [0,68,2.5, 3,71,2, 6,76,3, 10,71,1.6, 12,68,2.5]],
    [37,53,56, [0,66,4, 4,65,5, 10,61,1.8, 12,65,2, 14,68,2]],
    [42,57,61, [0,66,2.5, 3,73,2, 6,76,2.6, 9,73,1.5, 11,71,1, 12,69,3]],
    [45,52,61, [0,76,5, 6,73,1.6, 8,69,3, 12,68,2, 14,69,1.6]],
    [47,54,62, [0,71,3, 4,74,2, 6,73,2, 8,71,3, 12,66,3]],
    [37,53,59, [0,68,4, 4,65,3, 8,61,5]],
    [38,54,61, [0,69,5, 6,73,1.6, 8,78,5.5, 14,76,2]],
    [40,56,59, [0,74,3, 4,73,2, 6,71,2, 8,68,6]],
    [45,52,61, [0,69,3, 3,73,3, 6,76,6, 12,73,3]],
    [44,53,61, [0,71,6, 6,68,2, 8,65,3, 12,61,1.5, 14,65,2]],
    [47,54,62, [0,66,3, 3,71,3, 6,74,3, 10,73,2, 12,71,3]],
    [38,54,57, [0,69,3, 3,73,3, 6,78,3, 10,76,2, 12,74,3]],
    [37,54,56, [0,73,7, 8,71,3, 12,68,3]],
    [37,53,56, [0,65,6, 8,61,2, 10,65,2, 12,68,2, 14,73,1.6]]
  ];

  function sample(seconds, fn, stereo=false, rate=20000) {
    const b=ac.createBuffer(stereo ? 2 : 1, Math.round(rate*seconds),rate);
    for(let i=0;i<b.numberOfChannels;i++){
      const ch=b.getChannelData(i);
      for(let n=0;n<ch.length;n++) ch[n]=fn(n/rate,n,i);
    }
    return b;
  }

  function build() {
    const noise=sample(1,t=>sin(109*sin(271*t)+167*sin(397*t)+233*sin(137*t)));
    const grain=noise.getChannelData(0);
    // One-second pitched samples at 220 Hz. Integer partials meet at the loop.
    const voice=(fn,stereo=false)=>sample(1,(t,n,c)=>fn(t*tau*220,t,c),stereo);
    const lead=voice((x,t,c)=>{
      const a=x+.34*sin(tau*5*t);
      const b=a+(c?1:-1)*tau*t;
      return .44*sin(a+.63*sin(a))+.14*sin(3*a)+.093*sin(4*a)+.047*sin(5*a)+
        .23*sin(b+.88*sin(b))+.083*sin(3*b)+.038*sin(7*b);
    },true);
    const strings=voice((x,t,c)=>{
      const a=x+(c?1:-1)*tau*t+.13*sin(tau*6*t);
      return .35*sin(x)+.23*sin(2*x)+.15*sin(3*x)+.28*sin(a+1.05*sin(a))+
        .095*sin(5*a)+.07*sin(7*x)+.052*sin(8*a)+.037*sin(11*x);
    },true);
    const bass=voice(x=>.55*sin(x)+.25*sin(2*x)+.17*sin(3*x)+.13*sin(5*x)+.09*sin(6*x)+.052*sin(9*x));
    const key=voice(x=>.65*sin(x)+.24*sin(2*x)+.085*sin(4*x));
    const kick=sample(.52,(t,n)=>.9*sin(2*PI*56*t+7*(1-exp(-92*t)))*exp(-10*t)+grain[n]*.18*exp(-120*t));
    const tom=sample(.65,(t,n)=>.77*sin(tau*91*t+3*sin(7*t))*exp(-7*t)+.19*sin(tau*178*t)*exp(-10*t)+grain[n]*.067*exp(-37*t));
    const snare=sample(.38,(t,n)=>.42*sin(tau*197*t+2*sin(31*t))*exp(-22*t)+.46*grain[n]*exp(-17*t));
    const bell=sample(2.9,t=>{
      const x=tau*139*t;
      return .39*sin(x)*exp(-1.1*t)+.19*sin(2.01*x)*exp(-1.8*t)+
        .17*sin(2.394*x)*exp(-2*t)+.13*sin(4.18*x)*exp(-3.8*t)+.09*sin(6.21*x)*exp(-7*t);
    });
    kit={lead,strings,bass,key,kick,tom,snare,bell,noise};
    out=ac.createGain();
    out.gain.value=muted?0:.88;
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-7; limiter.knee.value=5;
    limiter.ratio.value=12; limiter.attack.value=.002; limiter.release.value=.1;
    out.connect(limiter).connect(ac.destination);
    room=ac.createConvolver();
    room.buffer=sample(1.55,(t,n,c)=>t<.025?0:
      exp(-3.9*t)*grain[(n+8251*c)%20000]*grain[(n*17+709)%20000],true,ac.sampleRate);
    const wet=ac.createGain(), shade=ac.createBiquadFilter();
    wet.gain.value=.43; shade.frequency.value=3400;
    room.connect(shade).connect(wet).connect(out);
    transition();
  }

  function bus() {
    const node=ac.createGain();
    node.connect(out); node.connect(room);
    return {node, voices:new Set()};
  }
  function stop(track) {
    if(!track)return;
    const now=ac.currentTime;
    track.node.gain.setTargetAtTime(0,now,.018);
    for(const src of track.voices)src.stop(now+.12);
    if(!track.voices.size) track.node.disconnect();
  }
  // Pitched samples use MIDI numbers. Drum and noise pitches are speed ratios.
  function play(track,kind,pitch,t,len,amp,to=0,attack=.004,tail=.046) {
    const src=ac.createBufferSource(), env=ac.createGain();
    const tone=kind==='lead'||kind==='strings'||kind==='bass'||kind==='key';
    const rate=p=>tone?2**((p-57)/12):p;
    src.buffer=kit[kind]; src.loop=tone;
    src.playbackRate.setValueAtTime(rate(pitch),t);
    if(to)src.playbackRate.exponentialRampToValueAtTime(rate(to),t+len);
    const gain=env.gain;
    gain.setValueAtTime(0,t);
    gain.linearRampToValueAtTime(amp,t+Math.min(attack,len*.8));
    gain.linearRampToValueAtTime(amp*(kind==='key'?.4:.8),t+len);
    gain.linearRampToValueAtTime(0,t+len+tail);
    src.connect(env).connect(track.node);
    track.voices.add(src);
    src.onended=()=>{
      src.disconnect(); env.disconnect(); track.voices.delete(src);
      if(!track.voices.size && track!==band && track!==effects) track.node.disconnect();
    };
    src.start(t); src.stop(t+len+tail+.01);
  }
  function schedule(){
    if(paused||finale||!ac)return;
    const urgent=level===2, tick=15/(field?82:urgent?156:138);
    if(next<ac.currentTime) next=ac.currentTime+.014;
    while(next<ac.currentTime+.21){
      const bar=Math.floor(beat/16)%chart.length, i=beat%16;
      const [root,a,b,melody]=chart[bar], t=next;
      const n=(k,p,d,v,attack,tail)=>play(band,k,p,t,d*tick,v,0,attack,tail);
      if(field){
        if(!i){n('strings',root,15,.042,.31,.6);n('strings',b,12,.026,.32,.41)}
        if([0,5,11].includes(i))n('key',i===0?a:i===5?b:a+12,2.4,.064,.03,.5);
        if(!i&&bar%4===0)n('bell',mine?1.18:.76,6,.053);
        beat=(beat+1)%(chart.length*16);next+=tick;continue;
      }
      const accent=i===0||i===6||i===12, roll=bar%4===3 && i>=12;
      if(accent || (i===10&&bar%2===1))n('kick',1.22,3,.178,.001);
      if(i===4||i===12)n('snare',.95,2,.089,.001);
      if(i%2===0)n('noise',1.2,.17,i%4===0?.016:.024,.001,.028);
      if(roll&&(i%2===0||urgent)) n('tom',[1.65,1.35,1.15,.9][i-12],2.6,.115);
      if(i===0)n('strings',root,15,.061,.068,.17);
      if(i===0 && bar%4===0){
        n('bell',.5,12,.094,.004,.25);
        n('noise',1.25,.25,.026,.002,.38);
      }
      if(i%2===0) {
        const p=(bar%2?[0,0,7,0,12,7,0,7]:[0,0,0,7,0,0,12,7])[i/2];
        n('bass',root+p,accent?1.66:1.08,accent?.133:.097);
      }
      if((bar>=8 && bar<12) ? i===0 : accent){
        const d=bar>=8 && bar<12?15.6:i===0?3.45:1.45;
        n('strings',a,d,.056,.023,.16); n('strings',b,d,.053,.023,.16);
      }
      if(urgent && i%2===1) {
        n('key',[a+12,b+12,root+24,b][(i>>1)%4],.64,.071,.004,.11);
        if(i===3||i===11)n('tom',1.5,1,.072);
      }
      for(let j=0;j<melody.length;j+=3){
        if(i!==melody[j])continue;
        const p=melody[j+1], length=melody[j+2];
        n('lead',p,length*.91,.081,.018,.112);
        if(urgent||bar>=8)n('strings',p-12,length,.057,.016,.1);
      }
      beat=(beat+1)%(chart.length*16);
      next+=tick;
    }
  }
  function ending(win) {
    const t=ac.currentTime+.04;
    const phrase=win?[[0,69,.16],[.18,73,.14],[.36,76,.16],[.54,81,.43],[1,80,.16],[1.18,81,1.3]]
      :[[0,66,.6],[.68,65,.46],[1.2,61,.6],[1.9,54,1.45]];
    for(const [dt,p,d] of phrase) {
      play(band,win?'lead':'strings',p,t+dt,d,.11,0,.026,.29);
      play(band,'key',p-12,t+dt,d,.08,0,.006,.43);
    }
    for(const [dt,notes] of (win?[[0,[38,54,57]],[.54,[40,56,59]],[1.18,[45,52,61]]]
      :[[0,[38,45,57]],[.68,[37,44,53]],[1.9,[42,49,56]]])) {
      for(const p of notes)play(band,'strings',p,t+dt,dt>1.1?1.3:.5,.093,0,.037,.44);
      play(band,win?'tom':'bell',dt?1:.75,t+dt,1,.124);
    }
  }
  function clock(){
    clearInterval(timer);
    if(!ac||paused||finale)return;
    schedule();
    timer=setInterval(schedule,75);
  }
  function transition(){
    if(!ac)return;
    stop(band); stop(effects);
    band=bus(); effects=bus(); last.clear();
    beat=0; next=ac.currentTime+.035;
    if(finale)ending(finale==='win');
    clock();
  }
  function cue(name){
    if(!ac||paused||muted||!effects||effects.voices.size>54)return;
    const t=ac.currentTime+.004;
    if(t-(last.get(name)??-1)<(name==='move'?.033:.065))return;
    const fx=(kind,p,d,v,delay=0,to=0,attack=.003,tail=.045)=>
      play(effects,kind,p,t+delay,d,v,to,attack,tail);
    const shine=(notes,step,v,d=.089)=>notes.forEach((p,i)=>fx('key',p,d,v,i*step,0,.004,.095));
    switch(name){
      case 'step': fx('noise',.17,.045,.041,0,.06);fx('tom',mine?1.4:1,.056,.034,0,.77);break;
      case 'shift':fx('lead',72,.31,.13,0,89,.038,.09);fx('bell',2,.33,.065,.24);break;
      case 'shriek':fx('key',87,.15,.13,0,69,.013);fx('noise',.56,.15,.056);break;
      case 'move': fx('key',78,.021,.078,0,75,.003,.019); break;
      case 'choose': shine([73,81],.044,.111,.052); break;
      case 'back': shine([68,61],.051,.093,.06); break;
      case 'ready': shine([78,85],.065,.077); break;
      case 'attack': fx('noise',.19,.12,.103,0,1.1,.084);fx('key',73,.11,.07,0,37,.052);break;
      case 'hit': fx('snare',.85,.105,.22);fx('kick',1.5,.2,.23);break;
      case 'heavy': fx('kick',.86,.34,.36);fx('noise',.56,.12,.156,0,.084);fx('tom',.74,.42,.22,.045);break;
      case 'map': fx('noise',.21,.13,.048,0,.44,.06);shine([61,68,71,73],.076,.112);break;
      case 'counter': fx('bell',3,.18,.18);fx('key',54,.13,.128,.032,90);break;
      case 'mail': shine([76,73,76,81],.047,.125,.065);fx('noise',.25,.062,.04,.08,.75);break;
      case 'heal': shine([66,69,73,76,81,85],.066,.116,.135);fx('strings',69,.49,.067,.04,0,.14,.29);break;
      case 'guard': fx('tom',1.6,.23,.2);fx('bell',1.5,.25,.193,.018);break;
      case 'warning': for(const dt of [0,.205])fx('lead',65,.142,.13,dt,66,.018);break;
      case 'toll': fx('bell',1,2.6,.292);fx('bell',2.008,1.91,.207,.012);fx('bell',3.98,1.65,.133,.008);fx('kick',.94,.44,.174);break;
      case 'phase': fx('noise',.1,.65,.085,0,.95,.56,.29);fx('bass',31,.71,.164,0,42,.16,.24);break;
      case 'down': fx('lead',66,.44,.113,0,38,.008,.2);fx('tom',.79,.41,.153,.27);break;
      case 'crack': for(const [i,r] of [1.3,.68,.3,.56,.22].entries())fx('snare',r,.1,.15-i*.015,.048*i);break;
      default:return;
    }
    last.set(name,t);
  }
  function sync(force=false){
    if(!ac||ac.state==='closed')return;
    if(paused)ac.suspend().catch(()=>{});
    else if(force||ac.state!=='running')ac.resume().catch(()=>{});
  }
  return {
    unlock(){
      if(failed)return;
      try {
        if(!ac){
          const Context=window.AudioContext||window.webkitAudioContext;
          if(!Context)return;
          ac=new Context();
          build();
        }
        sync();
      } catch(_){
        failed=true; clearInterval(timer);
        if(ac)ac.close().catch(()=>{});
        ac=null;
      }
    },
    mute(v){ muted=!!v; if(ac)out.gain.setTargetAtTime(muted?0:.88,ac.currentTime,.012); },
    pause(v){ paused=!!v; sync(true); clock(); },
    phase(v){ level=v===2?2:1; },
    cue,
    end(result){ if(!finale){ finale=result==='win'?'win':'loss'; transition(); } },
    reset(onField=false,id='bridge'){field=onField;mine=id==='mine';finale=''; level=1;transition()}
  };
};
