/*
 * STILLWORLD  /  The Tide Room
 * "Soundings" — an air for felted strings, viol and low whistle.
 * The clock's hum note is the tonic of the little F-sharp minor tune.
 * The atmosphere and instruments run on the room's audio clock.
 * First Light layers recorded footsteps and mechanism sounds over them.
 */
window.TideAudio = (() => {
  'use strict';
  let ac, master, hall, direct, room, score, sea, logs, noise, viol, piano, reed;
  let nextBar, waveAt, emberAt, timberAt, bar = 0, foot = 1, lastStep = -1;
  let paused = false, muted = false, lit = false, talking = false, focusAt = 0;
  let px = 576, py = 420;
  const fireX = 102, waterX = 1040, bellX = 816;
  let seed = 324647;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const between = (a,b) => a + (b - a) * rand();
  const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
  const pan = x => Math.max(-.85, Math.min(.85, (x - 388 - px * .334) / 632));
  const last = Object.create(null);

  function gain(bus, value = 1) {
    const g = ac.createGain();
    g.gain.value = value;
    g.connect(bus);
    return g;
  }
  function place(bus, p) {
    if (!ac.createStereoPanner) return bus;
    const s = ac.createStereoPanner();
    s.pan.value = p;
    s.connect(bus);
    return s;
  }
  function filter(bus, type, hz, q = .65) {
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(bus);
    return f;
  }
  function lfo(param, hz, depth) {
    const src = ac.createOscillator();
    src.frequency.value = hz;
    src.connect(gain(param, depth));
    src.start();
  }
  function buffer(sec, channels, rate, fill) {
    const b = ac.createBuffer(channels, Math.floor(rate*sec), rate);
    for (let c = 0; c < channels; ++c) {
      const a = b.getChannelData(c);
      for (let i = 0; i < a.length; ++i) a[i] = fill(i/rate, i, c);
    }
    return b;
  }
  function voice(bus, bank, rate = 1, loop = false) {
    const s = ac.createBufferSource();
    s.buffer = bank;
    s.playbackRate.value = rate;
    s.loop = loop;
    s.connect(bus);
    return s;
  }
  // Duration here is time to 50 dB below the initial strike.
  function strike(bus, time, amp, rise, duration) {
    const g = gain(bus, 0);
    g.gain.setValueAtTime(0,time);
    g.gain.linearRampToValueAtTime(amp,time+rise);
    g.gain.exponentialRampToValueAtTime(amp*.003,time+duration);
    g.gain.linearRampToValueAtTime(0,time+duration+.009);
    return g;
  }
  function mode(bus, t, f, a, d, attack = .003, tail = f) {
    const s = ac.createOscillator();
    s.frequency.setValueAtTime(f,t);
    if (tail !== f) s.frequency.exponentialRampToValueAtTime(tail,t+d*.73);
    s.connect(strike(bus,t,a,attack,d));
    s.start(t);
    s.stop(t+d+.012);
  }
  function wash(bus, t, hz, q, a, rise, d, end = hz) {
    const f = filter(strike(bus,t,a,rise,d),'bandpass',hz,q);
    if (end !== hz) {
      f.frequency.setValueAtTime(hz,t);
      f.frequency.exponentialRampToValueAtTime(end,t+d*.58);
    }
    const src = voice(f,noise,between(.91,1.05),true);
    src.start(t,rand()*4);
    src.stop(t+d+.012);
  }
  function bed(bus, p, lo, hi, amp, rate, drift) {
    const g = gain(place(bus,p),amp);
    const f = filter(g,'lowpass',hi);
    const s = voice(filter(f,'highpass',lo),noise,rate,true);
    lfo(f.frequency,drift,hi*.32);
    lfo(g.gain,drift*1.69,amp*.23);
    s.start(0,rand()*4);
  }

  function build() {
    const sin = Math.sin, tau = 2 * Math.PI;
    noise = buffer(5.89,1,24000,() => rand()*2-1);
    const ir = buffer(2.65,2,ac.sampleRate,(t,i,c) => {
      if (t < .021) return 0;
      return (rand()*2-1) * Math.min(1,(t-.021)*28) * Math.exp(-2.65*t);
    });
    // Different first arrivals from the curved stair and the deep window reveal.
    for (const [c,delay,amp] of [[0,.016,9],[1,.022,8],[1,.047,6],[0,.069,-5],[1,.113,-3]]) {
      ir.getChannelData(c)[Math.round(ac.sampleRate*delay)] += amp;
    }
    master = gain(ac.destination,muted ? 0 : 1);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = .002;
    comp.release.value = .28;
    comp.connect(master);
    hall = ac.createConvolver();
    hall.buffer = ir;
    hall.connect(filter(gain(comp,.93),'lowpass',4280));
    direct = gain(comp);
    direct.connect(gain(hall,.42));
    room = gain(direct,0);
    room.gain.setTargetAtTime(1,ac.currentTime,.54);
    score = gain(direct);
    score.connect(gain(hall,.44));
    sea = gain(room);
    logs = gain(room);
    bed(sea,-.55,67,441,.088,.847,.074);
    bed(sea,.57,84,592,.076,.731,.057);
    bed(sea,.19,718,2800,.014,1.04,.11);
    bed(logs,pan(fireX),110,398,.084,.98,1.34);
    bed(logs,pan(fireX),850,2300,.018,.79,2.51);

    // Slightly mismatched courses beat against one another as the hammers lift.
    piano = buffer(6,1,16000,t => {
      const z = tau*220*t, e = Math.exp(-1.04*t);
      return e*(.43*sin(z)+.23*sin(z*1.0022+.12))+
        e**1.7*(.19*sin(2.0008*z)+.091*sin(3.0041*z))+
        e**4*(.056*sin(4.011*z)+.043*sin(5.016*z))+
        e**13*(.037*sin(z*8.097)+.021*sin(9.17*z));
    });
    viol = buffer(4,2,16000,(t,i,c) => {
      const z = tau*t, a = z*110 + .066*sin(z*4.25);
      const b = z*(c?110.25:109.75) + .093*sin(z*4.75+.41);
      return .235*(sin(a)+.61*sin(2*a)+.39*sin(3*a)+.31*sin(4*a)+.14*sin(6*a)
                     +.82*sin(b)+.35*sin(b*2)+.34*sin(b*3)+.15*sin(b*5));
    });
    reed = buffer(2,1,16000,t => {
      const z = tau*t, a = z*330 + .13*sin(z*4.5) + .05*sin(z*5);
      return (.66*sin(a)+.171*sin(a*2)+.102*sin(a*3)+.029*sin(a*5))*(.97+.03*sin(z*4.5));
    });
    const now = ac.currentTime;
    nextBar = now+.62;
    waveAt = now+.08;
    emberAt = now+.38;
    timberAt = now+5.47;
  }

  // Eight slow pulses per measure. Each line holds the bass, paired offsets
  // and pitches for the hammers, then whistle offset / pitch / breath length.
  const air = [
    [42,[0,57, 1.05,61, 3.1,68, 5.94,66]],
    [38,[.08,54, 2,61, 3,64],[4,69,1.42, 5.62,73,1.03, 6.9,71,2.7]],
    [45,[0,52, .89,57, 3,61],[2.42,68,3.55]],
    [40,[.64,59, 3.07,66, 5,64]],
    [47,[0,54, 1.48,57, 2.89,61],[3.6,66,2.54, 6.47,69,1.25]],
    [38,[0,57, 2.8,64, 4.2,61],[.04,68,2.42, 3,61,3.48]],
    [37,[.15,56, 1,61, 3.68,64]],
    [42,[0,54, 1.9,61, 2.95,68, 5.81,66]],
    [],[],[],
    [38,[0,57, 1.05,61, 3.06,69, 6,68]],
    [45,[0,52, 1.96,61, 5.8,64],[.89,64,2.18, 3.43,66,1.19, 4.93,69,3.4]],
    [40,[1.14,56, 2.7,59, 3.94,66],[1.36,71,1.38, 3.02,68,2.5]],
    [47,[.06,57, 2.91,64],[.15,66,4.93]],
    [42,[.04,54, 1.28,61, 4.04,64]],
    [],[],[],[]
  ];
  function instrument(bank, t, midi, level, duration, p, sustain = 0) {
    const key = bank===piano, bow = bank===viol;
    const rise = key ? .007 : bow ? 1.04 : .16;
    const g = gain(place(score,p),0);
    const src = voice(g,bank,pitch(midi)/(key?220:bow?110:330),!key);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(level,t+rise);
    g.gain.linearRampToValueAtTime(level*.71,t+duration);
    g.gain.linearRampToValueAtTime(0,t+duration+sustain);
    if (key) wash(score,t,810,.9,.019,.006,.064);
    else if (!bow) {
      src.detune.setValueAtTime(-19,t);
      src.detune.linearRampToValueAtTime(0,t+.13);
      src.detune.linearRampToValueAtTime(-6,t+duration);
      wash(score,t,1660,.87,.014,.093,duration+.35);
    }
    src.start(t);
    src.stop(t+duration+sustain+.02);
  }
  function measure(t) {
    const [root,keys,melody] = air[bar];
    const beat = bar===7 || bar===15 ? .564 : .488;
    if (root) {
      instrument(viol,t,root,.074,beat*7.51,-.09,1.18);
      if (lit) instrument(viol,t+.23,root+7,.035,beat*6.73,.23,.97);
      for (let i=0;i<keys.length;i+=2) {
        const k = keys[i+1];
        instrument(piano,t+beat*keys[i],k,(i===0 ? .112 : .092)*between(.85,1.09),3.45,(k-62)*.029,.46);
      }
      if (melody) for (let i=0;i<melody.length;i+=3) {
        instrument(reed,t+beat*melody[i],melody[i+1],between(.049,.062),melody[i+2]*beat,.16,.31);
      }
    }
    bar = (bar+1)%air.length;
    return t+8*beat;
  }

  function breaker(t, amount) {
    const side = between(.12,.72), w = between(.82,1.18);
    const a = place(sea,side), b = place(sea,side-.71);
    wash(a,t,220,.97,.145*amount,1.48*w,7*w,130);
    wash(b,t+.34,468,.86,.083*amount,1.41*w,6.4*w,260);
    wash(a,t+1.12*w,1940,.73,.052*amount,.63*w,4.15*w,880);
    wash(b,t+1.48*w,2800,.68,.029*amount,.5*w,5.02*w,730);
  }
  function ember(t, level) {
    const f = place(logs,pan(fireX)+between(-.04,.04));
    const k = between(.46,1.19)*level;
    wash(f,t,between(1340,3800),.9,.102*k,.0016,between(.032,.106),1040);
    wash(f,t+.001,493,.8,.089*k,.002,.107);
    if (rand()<.33) wash(f,t+.047,3100,.65,.052*k,.002,.084);
  }
  function creak(t, bus, level) {
    const f = between(123,175);
    for (let i=0;i<6;i++) {
      const dt = t+i*.033+i*i*.003, a = level*Math.sin((i+.5)*Math.PI/6);
      wash(bus,dt,f*(1+i*.093),5,.16*a,.007,.131);
      wash(bus,dt,f*3.2*(1+i*.072),8,.104*a,.007,.125);
      mode(bus,dt,f*(1+i*.086),.009*a,.092,.009,f*(1.16+i*.086));
    }
  }
  function link(bus,t,level) {
    wash(bus,t,1705,.84,.088*level,.002,.069);
    const tune = between(.96,1.04);
    for (const [hz,a,d] of [[503,.017,.29],[1317,.012,.45],[2140,.009,.26],[3190,.003,.13]]) {
      mode(bus,t,hz*tune,a*level,d);
    }
  }
  function bell(t) {
    // The first doublet is the hum. Prime, tierce, quint and nominal
    // bloom in different directions. Soft high partials die away first.
    const pos = pan(bellX), body = place(direct,pos);
    body.connect(gain(hall,.79));
    wash(body,t,431,1.1,.24,.002,.18,180);
    wash(body,t,2010,.71,.097,.001,.103);
    mode(body,t,119,.068,.51,.004,88);
    mode(body,t,1521,.066,.33,.002);
    mode(body,t+.001,2813,.048,.176,.002);
    wash(body,t,1410,.67,.235,.002,.084,930);
    const modes = [
      [184.21,.112,11.3,.035],[184.99,.049,9.23,.048],
      [369.99,.14,8.73,.011],[370.54,.057,8.25,.018],
      [440.48,.057,6.39,.009],[554.33,.041,5.45,.013],
      [742.26,.079,4.85,.005],[744.04,.027,4.38,.009],
      [1007.8,.042,2.87,.003],[1248.1,.029,2.15,.008],
      [1505.8,.021,1.79,.003],[1928.8,.011,1.35,.003],
      [2497.3,.009,.98,.002],[3047.4,.007,.76,.002]
    ];
    for (const [hz,a,d,attack] of modes) mode(body,t,hz,a*(hz<400 ? .71 : 1),d,attack);
    for (const [delay,p,a] of [[.152,-.71,.31],[.283,.64,.22],[.527,-.39,.13]]) {
      const echo = ac.createDelay(1);
      echo.delayTime.value = delay;
      body.connect(echo).connect(filter(place(gain(direct,a),p),'lowpass',1780));
    }
  }
  // Larkwell answers a minor third above the tower. The open window is
  // left of the rope. Its first arrival is soft and the far walls answer
  // from the right. A ring against the lip excites the same upper modes.
  function larkwell(t,tap) {
    const tone = filter(place(direct,-.34),'lowpass',tap ? 4460 : 1730);
    tone.connect(gain(hall,tap ? .76 : 1.33));
    const modes = tap ? [
      [440.19,.018,1.91],[659.46,.024,1.45],
      [882.33,.061,1.74],[885.18,.036,1.18],
      [1457.6,.034,.76],[1769.8,.042,.42],
      [2241.3,.032,.26],[3125.9,.021,.14]
    ] : [
      [219.5,.056,8.66],[220.21,.028,7.52],
      [440.19,.076,7.36],[440.91,.028,6.54],
      [552.1,.027,4.7],[659.46,.035,4.52],
      [882.33,.038,3.93],[885.18,.014,3.31],
      [1196.2,.017,2.33],[1457.6,.013,1.6],[1769.8,.008,.86]
    ];
    for (const [hz,a,d] of modes) {
      mode(tone,t,hz,a*(tap ? .85 : .81),d*(tap ? .82 : .59),tap ? .0017 : .012 + 17/hz);
    }
    if (tap) {
      wash(tone,t,2710,1.13,.14,.001,.044,1420);
      mode(tone,t+.002,1264,.04,.049,.001,1211);
    } else {
      wash(tone,t,689,.85,.115,.013,.227,302);
      mode(tone,t,255,.048,.53,.016,197);
    }
    for (const [d,p,a] of [[.098,.41,.33],[.344,-.68,.22],[.618,.59,.15]]) {
      const echo=ac.createDelay(1);
      echo.delayTime.value=d;
      tone.connect(echo).connect(filter(place(gain(direct,a),p),'lowpass',1280));
    }
  }
  function step(run, surface) {
    if (!ac || paused) return;
    const t = ac.currentTime;
    if (t-lastStep < .087) return;
    lastStep = t;
    foot *= -1;
    const target = place(direct,pan(px)+foot*.046);
    // Keep the pan and heel weight of the original room. Suppress the
    // synthetic scuff only where a matching surface recording is present.
    const cue={grass:'stepGrass',stone:'stepStone',wood:'stepWood',dirt:'stepDirt',water:'stepWater'}[surface];
    const sampled=cue&&window.GameEffects&&window.EffectFiles?.[cue];
    if(sampled&&!muted)window.GameEffects.play(cue);
    const l = (run?1.23:.87)*between(.84,1.05)*(sampled ? .33 : 1);
    if (surface==='rug') {
      // The rug damps the boards. A short pile scuff follows the heel.
      wash(target,t,146,.88,.225*l,.012,.192,99);
      wash(target,t+.031,711,.68,.074*l,.024,.175,364);
      mode(target,t,between(86,99),.025*l,.157,.013,72);
      return;
    }
    const wood = surface==='wood', f = between(.94,1.07);
    wash(target,t,wood?196:265,.81,.32*l,.006,.164,133);
    wash(target,t+.016,wood?911:1260,.75,.081*l,.011,.13,470);
    wash(target,t+.046,wood?1300:2300,.89,.037*l,.019,.21,790);
    mode(target,t,(wood?101:84)*f,.043*l,.148,.004,64);
    if (wood) {
      mode(target,t+.002,217*f,.024*l,.23,.006);
      mode(target,t+.006,353*f,.014*l,.11,.004);
    } else wash(target,t+.012,3380,.71,.033*l,.004,.077);
  }
  function cue(name) {
    if (!ac || paused) return;
    const t = ac.currentTime;
    if (t-(last[name]??-100) < (name==='chime' ? 1.35 : .075)) return;
    last[name] = t;
    // The tower, its distant reply and the puzzle pipes each retain
    // their own pitches. Only the hand-operated actions get a recording.
    const effect={detent:'cursor',empty:'reject',turn:'lever',paper:'page',page:'page'}[name];
    if(effect&&!muted)window.GameEffects?.play(effect);
    const at = place(direct,pan(px));
    if(name.startsWith('pipe:')){
      const pitch=440*2**((Number(name.slice(5))-69)/12);
      mode(at,t,pitch,.082,1.41,.038);
      mode(at,t,pitch*2,.032,.98,.022);
      mode(at,t,pitch*3,.014,.62,.031);
      mode(at,t,pitch*.5,.052,1.3,.06);
      return
    }
    switch (name) {
      case 'chime': bell(t); break;
      case 'answer': larkwell(t,false); break;
      case 'ring': larkwell(t,true); break;
      case 'detent':
        link(at,t,.63);
        mode(at,t,337,.017,.139,.004,234);
        break;
      case 'empty':
        wash(at,t,1130,.83,.095,.056,.68,355);
        mode(at,t,124,.021,.277,.008,106);
        break;
      case 'turn':
        creak(t,at,1.16);
        [0,.088,.166,.232,.283,.417].forEach((d,i) => link(at,t+d,i===5?1.2:.55));
        mode(at,t+.42,143,.061,.405,.005,111);
        break;
      case 'ignite':
        wash(at,t,190,.79,.247,.17,2,680);
        wash(at,t+.093,1640,.94,.115,.28,1.77,340);
        for (let i=0;i<8;i++) ember(t+rand()*.87,1.4);
        break;
      case 'paper':
      case 'page': {
        const a = name==='paper'?1.09:.48;
        wash(at,t,3270,.82,.088*a,.014,.155,1720);
        wash(at,t+.028,929,.74,.131*a,.039,.268,3240);
        wash(at,t+.138,2190,.87,.083*a,.009,.101);
        break;
      }
      case 'brass':
        link(at,t,1.21);
        link(at,t+.109,.64);
        mode(at,t,371,.028,1.17,.006);
        mode(at,t+.003,741,.016,.71,.004);
        break;
      case 'water':
        breaker(t,1.69);
        wash(at,t,945,.63,.111,.142,.99,2280);
        for (let i=0;i<7;i++) {
          const f=between(480,1310);
          mode(at,t+rand()*.63,f,.014,.139,.006,f*1.67);
        }
        break;
      case 'fire':
        wash(at,t,580,.61,.129,.122,.98,185);
        for (let i=0;i<6;i++) ember(t+rand()*.75,1.46);
        break;
      case 'open':
      case 'close': {
        const up = name==='open';
        wash(at,t,up?510:1650,.64,.099,.026,.29,up?1820:465);
        mode(at,t,up?241:176,.025,.21,.006,up?218:132);
        wash(at,t+.061,855,1.75,.071,.003,.086);
        break;
      }
    }
  }
  function update(time, delta, state) {
    if (!ac || paused) return;
    const t = ac.currentTime, look = t+.24;
    px = state.x;
    py = state.y;
    lit = !!state.on;
    if (talking!==!!state.talk) {
      talking = !!state.talk;
      score.gain.setTargetAtTime(talking ? .72 : 1,t,.29);
    }
    if (t>=focusAt) {
      const near = (x,y) => Math.exp(-Math.hypot(px-x,py-y)/280);
      logs.gain.setTargetAtTime(.36+near(fireX,301)*1.23+(lit ? .12 : 0),t,.22);
      sea.gain.setTargetAtTime(.54+near(waterX,314)*.59,t,.24);
      focusAt = t+.094;
    }
    if (nextBar<look) nextBar = measure(Math.max(nextBar,t+.008));
    if (waveAt<look) {
      breaker(Math.max(t,waveAt),between(.81,1.21));
      waveAt = Math.max(t,waveAt)+between(4.41,8.13);
    }
    if (emberAt<look) {
      ember(Math.max(t,emberAt),1);
      emberAt = Math.max(t,emberAt)+between(.11,.88);
    }
    if (timberAt<look) {
      const dt = Math.max(t,timberAt);
      if (rand()<.56) creak(dt,place(room,-.48),.67);
      else {
        const hook = place(room,.59);
        link(hook,dt,.55);
        link(hook,dt+.183,.27);
      }
      timberAt = dt+between(7.1,15.6);
    }
  }
  function sync() {
    if (!ac || ac.state==='closed') return;
    if (paused) ac.suspend().catch(()=>{});
    else if (ac.state!=='running') ac.resume().catch(()=>{});
  }
  return {
    start() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ac) {
        try { ac = new Audio(); } catch { return; }
        build();
      }
      sync();
    },
    pause(value) { paused = !!value; sync(); },
    mute(value) {
      muted = !!value;
      if (master) master.gain.setTargetAtTime(muted?0:1,ac.currentTime,.012);
    },
    step, cue, update
  };
})();
