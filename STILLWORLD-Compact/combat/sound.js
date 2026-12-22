/* STILLWORLD · The Bell Keeper
   "The missing stroke" — F♯ minor, 138 / 156 BPM. All parts, percussion,
   room reflections and cues are generated locally from fixed waveforms. */
window.BattleSound = function BattleSound(offline) {
  'use strict';
  const { sin, exp, PI } = Math, tau = 2*PI;
  let ac, out, room, kit, band, effects, timer, next, beat, level=1, finale='';
  let field=!offline,mine=false,cursor=0,roomId='bridge',revision=0,heartPhase=1;
  const orchestral=()=>!offline&&window.GameScore?.available;
  const now=()=>offline?cursor:ac.currentTime;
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

  // These short one-shots are cached once. Separate a strike's transient,
  // pitched body and texture so the same gesture can land on different materials.
  function foley() {
    let seed=2397;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/2147483648)-1;
    // Several bands of one fixed noise source, sampled in lockstep.
    let mid=0,low=0,sub=0;
    const air=sample(.9,t=>{
      const n=rand();mid+=.54*(n-mid);low+=.136*(mid-low);sub+=.036*(low-sub);
      return (low-sub)*1.9;
    });
    const fiber=sample(.48,t=>{
      const n=rand();mid+=.48*(n-mid);low+=.11*(mid-low);
      return .75*(mid-low)+.32*(n-mid);
    });
    const thud=sample(.56,t=>{
      const x=tau*(69*t+1.23*(1-exp(-134*t))+.62*(1-exp(-19*t)));
      return (.77*sin(x)+.18*sin(x*2.14))*exp(-9*t)+.37*rand()*exp(-165*t)
    });
    const crack=sample(.31,t=>{
      const x=tau*255*t+2.6*(1-exp(-146*t));
      return .32*sin(x)*exp(-37*t)+.38*rand()*exp(-32*t)+.26*rand()*exp(-130*t)
    });
    const rumble=sample(1.2,t=>{
      const n=rand(); low+=.058*(n-low);sub+=.015*(low-sub);
      return (low-sub)*2.6+.18*sin(tau*46*t+2.2*sin(32*t))
    });
    const crackle=sample(.81,t=>{
      const v=sin(61*t+4.3*sin(347*t))*sin(177*t);
      return rand()*(.13+.86*v**6)
    });
    const chime=sample(1.42,t=>{
      const x=tau*440*t;
      return .49*sin(x)*exp(-4*t)+.22*sin(x*2.004)*exp(-6*t)
        +.12*sin(x*3.99)*exp(-9*t)+.13*sin(x*5.306)*exp(-14*t)
    });
    const plate=sample(.95,t=>{
      const x=tau*250*t;
      return .31*sin(x)*exp(-7*t)+.28*sin(2.87*x)*exp(-11*t)
        +.14*sin(x*4.92)*exp(-18*t)+.1*sin(x*7.815)*exp(-14*t)
        +.28*rand()*exp(-92*t)
    });
    const whistle=sample(1,t=>{
      const x=tau*440*t+.088*sin(39*t);
      return .47*sin(x)+.13*sin(x*2+.4*sin(6*t))+.035*rand()
    });
    const bubble=sample(.14,t=>sin(tau*(343*t+1900*t*t))*.8*exp(-25*t));
    // Stone blocks grinding at a joint, with an irregular toothed catch.
    let grit=0,bed=0;
    const granite=sample(.94,t=>{
      grit+=.22*(rand()-grit);bed+=.061*(grit-bed);
      const tooth=(1+sin(tau*17*t+.8*sin(41*t)))*.5;
      return (.65*bed+.84*(grit-bed))*(.51+tooth**3)+.062*sin(tau*97*t+1.5*sin(t*82))
    });
    return {air,fiber,thud,crack,rumble,crackle,chime,plate,whistle,bubble,granite}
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
    const brokenBell=sample(1,t=>{
      const a=tau*t;
      return .15*sin(147*a)*exp(-9.6*t)+.075*sin(294*a)*exp(-13*t)+
        .045*sin(437*a)*exp(-22*t)+.024*sin(795*a)*exp(-39*t)+.012*sin(1176*a)*exp(-77*t)
    });
    kit={lead,strings,bass,key,kick,tom,snare,bell,brokenBell,noise,...foley()};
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
    const time=now();
    track.node.gain.setTargetAtTime(0,time,.018);
    for(const src of track.voices)src.stop(time+.12);
    if(!track.voices.size) track.node.disconnect();
  }
  // Pitched samples use MIDI numbers. Drum and noise pitches are speed ratios.
  function play(track,kind,pitch,t,len,amp,to=0,attack=.004,tail=.046,pan=null,endPan=pan) {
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
    src.connect(env);
    if(pan!==null&&ac.createStereoPanner){
      const panner=ac.createStereoPanner();
      panner.pan.setValueAtTime(pan,t);
      if(pan!==endPan)panner.pan.linearRampToValueAtTime(endPan,t+len);
      env.connect(panner).connect(track.node)
    }else env.connect(track.node);
    track.voices.add(src);
    src.onended=()=>{
      src.disconnect(); env.disconnect(); track.voices.delete(src);
      if(!track.voices.size && track!==band && track!==effects) track.node.disconnect();
    };
    src.start(t); src.stop(t+len+tail+.01);
  }
  function schedule(until=now()+.21){
    if(paused||finale||!ac)return;
    const urgent=level===2, tick=15/(field?82:urgent?156:138);
    if(!offline&&next<ac.currentTime) next=ac.currentTime+.014;
    while(next<until){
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
    const t=now()+.04;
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
    if(offline)return;
    clearInterval(timer);
    if(!ac||paused||finale||orchestral())return;
    schedule();
    timer=setInterval(schedule,75);
  }
  function transition(){
    if(!ac)return;
    stop(band); stop(effects);
    band=bus(); effects=bus(); last.clear();
    beat=0; next=now()+.035;
    if(finale&&!orchestral())ending(finale==='win');
    clock();
  }
  function cue(name){
    if(!ac||paused||muted||!effects||(!offline&&effects.voices.size>54))return;
    const t=now()+.004;
    if(t-(last.get(name)??-1)<(name==='move'?.033:.065))return;
    // Recorded effects follow the same clock gates as the score. Offline
    // previews own their entire graph and must never trigger live playback.
    if(!offline){
      const effect={step:mine?'stepStone':'stepWood',move:'cursor',back:'back',
        heal:'pickup',toll:'bell',down:'defeat'}[name];
      if(effect)window.GameEffects?.play(effect)
    }
    const fx=(kind,p,d,v,delay=0,to=0,attack=.003,tail=.045)=>
      play(effects,kind,p,t+delay,d,v,to,attack,tail);
    const shine=(notes,step,v,d=.089)=>notes.forEach((p,i)=>fx('key',p,d,v,i*step,0,.004,.095));
    switch(name){
      case 'step': fx('noise',.17,.045,.041,0,.06);fx('tom',mine?1.4:1,.056,.034,0,.77);break;
      case 'move': fx('key',78,.021,.078,0,75,.003,.019); break;
      case 'choose': shine([73,81],.044,.111,.052); break;
      case 'back': shine([68,61],.051,.093,.06); break;
      case 'brokenBell': fx('brokenBell',1,1,1.25,0,0,.008);break;
      case 'ready': shine([78,85],.065,.077); break;
      case 'heal': shine([66,69,73,76,81,85],.066,.116,.135);fx('strings',69,.49,.067,.04,0,.14,.29);break;
      case 'warning': for(const dt of [0,.205])fx('lead',65,.142,.13,dt,66,.018);break;
      case 'toll': fx('bell',1,2.6,.292);fx('bell',2.008,1.91,.207,.012);fx('bell',3.98,1.65,.133,.008);fx('kick',.94,.44,.174);break;
      case 'phase': fx('noise',.1,.65,.085,0,.95,.56,.29);fx('bass',31,.71,.164,0,42,.16,.24);break;
      case 'down': fx('lead',66,.44,.113,0,38,.008,.2);fx('tom',.79,.41,.153,.27);break;
      default:return;
    }
    last.set(name,t);
  }
  // All timestamps in seconds, relative to an actual resolver event. Windups
  // end at the contact frame. Only the impact and response events can land hits.
  const guardianSound={shovel:'punch',backdraft:'coals',tug:'surge',breakers:'spume',sap:'curtain',seeds:'curtain',auger:'crush',
    vent:'spume',express:'march',steam:'coals',weigh:'punch',appeal:'audit',deadbolt:'snuff',keyring:'night',
    shelter:'borrow',recall:'snuff',roll:'toll',
    mallet:'crush',sawdust:'coals',crosswind:'surge',whiteout:'spume',tariff:'stamp',mailbag:'letters',
    wick:'curtain',embers:'coals',kickback:'punch',bleed:'spume',overtone:'night',bass:'snuff',
    dredge:'march',washout:'spume',blot:'borrow',copies:'audit'};
  function event(type,d={}){
    if(roomId==='archive'&&type==='phase')heartPhase=Math.min(3,heartPhase+1);
    if(type==='end'){
      if(!finale){finale=d.result;transition()}
      return
    }
    if(!ac||paused)return;
    if(type==='phase')level=2;
    if(muted||!effects)return;
    if(type==='ready'||type==='warning'){cue(type);return}
    // Windup, contact and response are distinct resolver events. A parry
    // never emits damage, so its shield can ring without a false body hit.
    const foley=offline?null:window.GameEffects;
    const t=now()+.004, key=guardianSound[d.key]||(d.key==='refrain'||d.key==='edict'?'night':d.key==='peal'?'snuff':d.key==='halt'?'borrow':d.key),role=d.hero??d.actor;
    const hero=[.12,.35,.58], foe=mine?(d.foe===1?-.56:-.25):-.39;
    const src=hero[d.actor]??foe,dest=d.intent?.backfire?foe:d.actor===-1?(hero[d.target]??.29):foe;
    const shot=(sample,pitch,vol,x,delay=0,len=.23,to=pitch,y=x,rise=.002,tail=.096)=>
      play(effects,sample,pitch,t+delay,len,vol,to,rise,tail,x,y);
    const ring=(p,a,x,dt=0)=>shot('chime',2**((p-69)/12),a,x,dt,.4);
    const ping=(pitches,x,v,start=0,interval=.05)=>
      pitches.forEach((p,i)=>ring(p,v*(1-i*.08),x+(i%2?.07:-.07),start+i*interval));
    const sweep=(x,y,start,len,v,p=.65,to=2)=>shot('air',p,v,x,start,len,to,y,len*.74,.038);
    const paper=(x,dt=0,v=.17)=>{
      shot('fiber',1.55,v,x,dt,.057,.75,x,.012,.044);
      shot('fiber',.86,v*.9,x,dt+.072,.079,2,x,.032,.059)
    };
    const stamp=(x,v=1)=>{
      shot('crack',1.36,.225*v,x,0,.155);
      shot('thud',1.95,.193*v,x,.01,.16);
      shot('plate',1.52,.101*v,x,.026,.25)
    };
    const punch=(x,v=1)=>{
      shot('crack',.82,.34*v,x,0,.155);
      shot('thud',1.08,.37*v,x,.005,.29);
      shot('air',1.54,.19*v,x,.014,.095,.45,x,.006,.092);
      shot('crack',.54,.085*v,-x,.087,.16)
    };
    const armor=(x,p,v)=>{
      shot('plate',p,.25*v,x);
      shot('plate',p*1.508,.147*v,x,.023,.36);
      shot('thud',1.44,.2*v,x,.007)
    };
    switch(type){
      case 'begin':{
        const contact=d.impact;
        if(key==='summon'){
          foley?.play('magic');
          ping(d.pet.evolved?[69,76,81,85,88,93]:[69,76,81,85],.11,.14,.025,.091);
          sweep(.57,.03,.09,.57,.153,.37,2.32);
          if(d.pet.trick==='pounce'||d.pet.trick==='blaze')sweep(.07,foe,contact-.35,.34,.22,1.63,.47);
          break
        }
        if(d.actor>=0)cue('choose');
        if(d.signature)ping([[64,71,76],[71,78,85],[69,73,81],[74,81,85],[66,73,78],
          [62,69,76,81],[76,73,81],[86,81,74]][role],src,.106,.016,.061);
        if(d.link||['map','mimic','split','tune','redirect','refract','shriek'].includes(key))
          foley?.play('magic');
        else if(['attack','punch','stamp','crush','fist','march','needle'].includes(key))
          foley?.play('swing');
        if(d.link){
          const partner=hero[d.link.with];
          ping([[73,78,85],[78,81,90],[69,73,81],[66,73,85],[71,78,83],[69,76,81,85],[67,74,78,86],[86,81,78,74]][role],partner,.114,.045,.074);
          sweep(partner,src,.09,.39,.125,1.51,.72);
          if(role===2)paper(src,.16,.15);
          if(role===1)paper(partner,.09,.13)
        }
        if(key==='salvage'||role===6&&key==='attack'){
          for(let i=0;i<4;i++)shot('plate',1.88-i*.21,.08,src,.056+i*.049,.085);
          sweep(src,foe,contact-.29,.27,.14,.76,2.46);
          if(key==='salvage')ping([78,81,85],hero[d.repair],.08,contact-.14,.056)
        }else if(key==='mimic'||role===7&&key==='attack'){
          ping(d.copy?.area?[88,81,76,69]:[88,85,81],src,.092,.07,.089);
          sweep(src,foe,.09,contact-.096,.161,.26,1.68);
          shot('fiber',.67,.15,src,contact-.33,.29,1.1,foe,.09,.085)
        }else if(key==='stamp'||key==='letters'){
          shot('plate',.82,.22,foe,.025,.25);
          for(let j=0;j<(key==='letters'?5:1);j++)paper(foe+.16*j,.078+j*.079,.18);
          sweep(foe,dest,.22,.359,.205,.55,2.1)
        }else if(key==='punch'||key==='audit'){
          paper(foe,.056,.2);paper(foe,.185,.12);sweep(foe,dest,.27,.31,.172,.47,1.8)
        }else if(key==='surge'||key==='spume'){
          for(let i=0;i<8;i++)shot('bubble',.5+.16*i,.055,foe+i*.085,.01+i*.05,.126);
          sweep(foe,dest,.07,.51,.26,1.81,.31)
        }else if(key==='build'||role===4&&key==='attack'){
          for(let j=0;j<4;j++)shot('plate',.72+.19*j,.084,src,.085+j*.056,.07);
          sweep(src,key==='build'?src:foe,contact-.18,.17,.118,.55,1.46)
        }else if(key==='tune'||role===5&&key==='attack'){
          const notes=key==='tune'?[62,69,76,81]:[74,81];
          ping(notes,src,.105,contact-.35,.079);
          for(const [i,n] of notes.entries())shot('whistle',2**((n-81)/12),.049,src,contact-.38+i*.06,.32,2**((n-81)/12),foe,.018,.12)
        }else if(key==='needle'||key==='turn'){
          ping(key==='turn'?[83,88,93]:[80,79,78],foe,.098,.05,.082);
          sweep(foe,key==='turn'?-.21:dest,.25,.326,.14,.62,1.92)
        }else if(key==='borrow'||key==='snuff'||key==='night'){
          const night=key==='night';
          ping(night?[76,72,69,66]:key==='borrow'?[71,74,78,81]:[68,66,64],foe,.14,0,.074);
          shot('plate',night?.38:.56,.21,foe,.02,.29);
          sweep(foe,dest,.24,.341,.174,night?2.1:.48,night?.37:1.76)
        }else if(key==='split'||role===3&&key==='attack'){
          const cast=key==='split';
          for(let j=0;j<3;j++)shot('bubble',.75+j*.31,.11,src+j*.08,.064+j*.071,.096);
          sweep(src,cast?.1:foe,contact-.27,.255,.184,.66,1.73);
          if(cast)ping([62,69,76],src,.112,.133,.081)
        }else if(key==='attack'){
          if(role===0){
            // Venn plants his heel, then the scarf whips past the listener.
            shot('thud',1.36,.11,src,.064,.1);
            sweep(src,foe,.105,contact-.126,.28,.23,1.89);
            shot('fiber',1.53,.11,src,contact-.129,.12,.42,foe,.092,.029)
          }else if(role===1){
            ring(85,.153,src);
            shot('whistle',1.26,.095,src,.105,.29,2.58,foe,.094,.026);
            sweep(src,foe,.18,.21,.11,2.5,.8)
          }else{
            paper(src);shot('plate',1.74,.12,src,.09);
            sweep(src,foe,.147,.25,.215,.42,2.21)
          }
        }else if(key==='map'){
          paper(src,0,.11);
          // The compass ratchet resolves into Sable's three-note figure.
          for(let j=0;j<5;j++)shot('crack',2.62-j*.23,.071,src,j*.045,.021);
          ping([73,80,85],src,.171,.082,.094);
          sweep(src,foe,.245,.246,.165,.68,2.15)
        }else if(key==='redirect'){
          paper(src);paper(src-.17,.19,.096);
          ping([76,73,76,81],src,.142,.064,.066);
          sweep(src-.15,src,.19,.19,.114)
        }else if(key==='counter'||key==='guard'){
          sweep(src+.07,src-.07,.028,contact-.045,.16,1.2,.28);
          shot('plate',.77,.123,src,.088)
        }else if(key==='tonic'){
          shot('bubble',1.15,.17,src,.05,.1);
          sweep(src,hero[d.target],.118,contact-.14,.119,.7,2.36)
        }else if(key==='fist'||key==='crush'||key==='march'){
          const bearer=key==='march';
          if(!bearer){
            const high=key==='crush';
            shot('granite',high?.64:.92,.35,foe,.026,.312,high?1.36:.56,foe,.067,.055);
            shot('plate',high?.69:.43,.122,foe,.324,.091);
            shot('granite',high?1.45:.76,.22,foe,.434,.158,high?.41:1.82,foe+.26,.064,.058)
          }
          shot('rumble',.68,.24,foe,.024,.54,1.24,dest,.27,.087);
          for(let j=0;j<4;j++){
            const x=foe+(dest-foe)*j/4;
            shot('crack',.53+.13*j,.11+j*.02,x,.23+.082*j,.128);
            if(bearer||j%2===0)shot('thud',.84,.13,x,.213+.082*j,.16)
          }
          sweep(foe,dest,.292,.273,key==='crush'?.26:.19,.49,1.37)
        }else if(key==='toll'){
          shot('granite',.59,.34,foe,.012,.395,1.46,foe,.066,.07);
          shot('plate',.42,.21,foe);
          shot('whistle',.314,.154,foe,.044,.51,.633,0,.39,.058);
          sweep(foe,0,.06,.517,.147,.28,1.21)
        }else if(key==='coals'){
          shot('crackle',1.24,.237,foe,.026,.502,.82,dest,.166);
          sweep(foe,dest,.22,.35,.257,1.55,.29)
        }else if(key==='shift'||key==='shriek'){
          const help=key==='shift',x=help?-.25:dest;
          for(const [j,hz] of (help?[.92,1.18,1.49]:[2.1,1.97,1.82]).entries()){
            shot('whistle',hz,.104,foe,.044+j*.132,.116,hz*(help?1.16:.72),x,.034,.061)
          }
          sweep(foe,x,.205,.35,.139,.53,1.83)
        }else if(key==='curtain'){
          for(let j=0;j<7;j++)shot('bubble',.63+j*.19,.074,foe+(dest-foe)*j/7,.024+j*.064,.117);
          shot('fiber',.64,.092,foe,.185,.343,1.31,dest,.24)
        }else if(key==='refract'||key==='glare'){
          ping(key==='glare'?[81,80,76]:[73,78,85,90],foe,.165,.014,.073);
          const red=key==='glare';
          shot('whistle',red?.75:1.25,.143,foe,.226,.337,red?2.56:2.98,dest,.269,.042);
          sweep(foe,dest,.36,.228,.19,.32,2.07)
        }
        break
      }
      case 'bolt':
        shot('plate',1.52,.15,foe);ring(88,.087,foe,.016);break;
      case 'impact':
        if(key==='summon'){
          const {trick}=d.pet;
          if(trick==='fetch')cue('heal');
          else if(trick==='pounce')punch(foe,.92);
          else if(trick==='blaze'){shot('rumble',.92,.35,foe,0,.44);shot('crackle',1.34,.25,foe,.06,.34)}
          else ping(trick==='ward'?[69,73,76,81]:[78,83,88,90],.27,.096,0,.071);
          break
        }
        if(key==='salvage'||role===6&&key==='attack'){
          armor(foe,1.77,.67);
          if(key==='salvage')ping([73,81],hero[d.repair],.114,.03,.06)
        }else if(key==='mimic'||role===7&&key==='attack'){
          shot('thud',.81,.194,foe);ping([76,81,88],foe,.089,0,.067)
        }else if(key==='stamp'){
          stamp(dest,1.28);shot('plate',.62,.18,dest,.058,.28)
        }else if(key==='letters'){
          paper(.14,0,.23);paper(.53,.045,.22);ping([82,78,75],.35,.08,.02,.045)
        }else if(key==='punch'||key==='audit'){
          if(key==='punch')stamp(dest);else hero.forEach(x=>stamp(x,.4))
        }else if(key==='surge'||key==='spume'){
          shot('thud',.83,.32,dest);
          sweep(foe,dest,0,.16,.28,.46,2.49);
          for(let j=0;j<7;j++)shot('bubble',.77+.29*j,.09,hero[j%3],j*.033,.125)
        }else if(key==='build'||role===4&&key==='attack'){
          const x=key==='build'?src:foe;
          armor(x,1.64,.73);ping([71,78],x,.09,.02,.05)
        }else if(key==='tune'||role===5&&key==='attack'){
          ping([69,76,81],foe,.139,0,.042);shot('thud',1.77,.144,foe)
        }else if(key==='needle'||key==='turn'){
          if(key==='needle')shot('crack',1.39,.156,dest);
          armor(key==='turn'?-.24:dest,1.86,.64)
        }else if(key==='borrow'||key==='snuff'||key==='night'){
          armor(dest,key==='snuff'?.51:1.28,.85);
          if(key==='night')hero.forEach((x,i)=>ring(73+i*4,.119,x,.043*i));
          else shot('crack',key==='borrow'?1.91:.77,.217,dest,.01,.22)
        }else if(key==='split'||role===3&&key==='attack'){
          const x=key==='split'?src:foe;
          shot('fiber',.85,.194,x,.03,.223,1.9,x,.01,.12);
          shot('thud',1.5,.19,x);ping([69,81],x,.125,.019)
        }else if(key==='attack'){
          if(role===0)punch(foe);
          else if(role===1){
            shot('crack',1.35,.19,foe);shot('thud',1.45,.174,foe);ping([85,92],foe,.148)
          }else stamp(foe,1.27)
        }else if(key==='counter'||key==='guard'){
          armor(src,key==='counter'?.88:1.21,.9);
          if(key==='counter')ring(73,.139,src,.051)
        }else if(key==='map'){
          shot('plate',1.11,.163,foe);ping([78,85,90],foe,.202,0,.043);
          shot('air',2.04,.148,foe,.032,.178,.54,foe,.013,.19)
        }else if(key==='redirect'){
          stamp(src);ring(81,.139,src,.041)
        }else if(key==='toll'){
          cue('toll');shot('rumble',.76,.247,foe,0,.94,.41,.3,.015,.21)
        }else if(key==='fist'||key==='crush'||key==='march'){
          const heavy=key==='crush';
          if(heavy)shot('plate',.34,.238,foe,.008,.26);
          if(key==='fist')shot('air',1.11,.17,foe,0,.11,.22,dest,.01,.053);
          shot('thud',heavy?.73:.95,heavy?.429:.337,dest);
          shot('rumble',1.43,.39,dest,.012,.347,.29,dest,.008,.279);
          for(let j=0;j<5;j++)shot('crack',.4+(j*7%5)*.2,.212-j*.031,dest+(.14-.069*j),.021+j*j*.017,.108)
        }else if(key==='coals'){
          shot('thud',.81,.35,dest);shot('crackle',.78,.266,dest,.018,.59,1.42,dest,.015);
          shot('air',1.43,.239,dest,0,.31,.38,dest,.005,.172)
        }else if(key==='shift'){
          shot('plate',2.09,.148,-.25);ping([69,76,81],-.25,.17,0,.063)
        }else if(key==='shriek'||key==='glare'){
          shot('whistle',key==='shriek'?2.6:2.04,.153,dest,0,.171,.438,dest,.005);
          shot('fiber',.96,.198,dest,0,.146,.24);shot('thud',1.36,.24,dest)
        }else if(key==='curtain'){
          shot('bubble',.5,.15,dest,.016,.19);shot('fiber',.31,.192,dest,0,.27,1.7);
          shot('thud',1.52,.172,dest)
        }else if(key==='refract'){
          hero.forEach((x,i)=>{shot('plate',1.51+i*.29,.16,x,i*.023);ring([76,81,85][i],.155,x,.031+i*.04)});
          shot('air',2,.195,.11,0,.24,.57,.54);shot('thud',1.25,.179,.12)
        }
        break;
      case 'block':{
        foley?.play('block');
        const x=hero[d.target];
        armor(x,1.65,.97);
        if(d.kind==='relay'||d.kind==='mail'){
          paper(.56,.057,.16);
          ping([76,81],.47,.167,.11,.069)
        }
        sweep(x,foe,.219,.338,.267,.51,2.27);
        break
      }
      case 'response':
        if(d.returnType==='split'){
          shot('crack',1.35,.165,foe);shot('thud',1.35,.191,foe);ping([76,81,88],foe,.143)
        }else if(d.returnType==='mail')stamp(foe,1.39);
        else{
          const relay=d.returnType==='relay';
          punch(foe,relay?1.16:1.02);
          if(relay){
            shot('rumble',1.4,.256,foe,0,.279,.46,.24,.012,.24);
            ping([73,81,85,90],foe,.195,.034,.048);
            ring(85,.087,.37,.244)
          }
        }
        break;
      case 'heal':
        foley?.play('heal');
        ping([66,69,73,76,81],hero[d.target],.162,.012,.059);
        if(d.revived)ping([85,90],hero[d.target],.147,.317,.085);
        sweep(hero[d.target],0,.045,.375,.116,.51,1.39);break;
      case 'damage':
        foley?.play(d.guarded?'block':d.marked?'break':d.damage>=80?'heavy':'strike');
        if(d.target>=0){
          if(d.guarded)armor(hero[d.target],1.53,.67);
          if(d.down)cue('down')
        }else if(d.marked){
          ring(90,.109,foe,.036);ring(85,.092,foe,.116)
        }
        break;
      case 'defeat':
        foley?.play('defeat');
        shot('crackle',1.65,.183,foe,.107,.49,.61,foe,.122,.14);
        sweep(foe,0,.158,.51,.175,1.54,.37);
        ping([81,76,73,69],foe,.117,.128,.069);break;
      case 'phase':
        foley?.play('break');
        for(let j=0;j<5;j++){
          shot('granite',.76+j*.16,.17,foe,.058+j*.18,.14,.38,foe,.04,.025);
          shot('plate',.57+j*.084,.105,foe,.169+j*.18,.11)
        }
        cue('phase');shot('bell',1.51,.229,foe,.36,.96);
        shot('rumble',1.31,.212,foe,.217,.917,.38,0,.26,.3);break;
    }
  }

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
    cue,event,render,
    end(result){ if(!finale){ finale=result==='win'?'win':'loss'; transition(); } },
    get score(){
      if(roomId==='archive'&&!field&&window.HomeThemes&&finale!=='loss')return finale==='win'?'hushAfter':'heart'+heartPhase;
      return GameScore.battle(roomId,field,finale)
    },
    get revision(){return revision},
    reset(onField=false,id='bridge'){roomId=id;heartPhase=1;revision++;field=onField;mine=id==='mine';finale=''; level=1;transition()}
  };
};

window.BattlePreviewAudio=async function(duration,events){
  const rate=48000,ac=new OfflineAudioContext(2,Math.round(duration*rate),rate);
  return window.BattleSound(ac).render(events)
};
