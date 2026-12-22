/* STILLWORLD · The Road Home. A twelve-bar air in F♯ minor.
   Numbers are MIDI pitches. The harp and flute use eighth-note offsets
   inside a 12/8 bar. The last phrase leaves the opening interval unanswered. */
window.StillSound = function StillSound() {
  'use strict';
  const score = [
    // low strings, harp [offset,pitch,...], flute [offset,pitch,length,...]
    [[42,49], [0,57, 2,61, 3,68, 7,66], []],
    [[38,54], [0,57, 4,61, 5,64, 9,57], [6,69,2.6, 9,73,1.7, 11,71,3.9]],
    [[45,52], [0,59, 3,61, 7,64], [4,68,5.4]],
    [[40,47], [0,56, 2,59, 6,66, 8,64], []],
    [[47,50], [0,54, 3,61, 7,57], [1,66,3.5, 5,69,1.8, 7,68,3.5]],
    [[45,49], [0,54, 2,61, 5,64, 10,57], [0,61,7]],
    [[38,45], [1,54, 4,61, 6,64], [6,69,2.5, 9,73,1.6, 11,71,4.4]],
    [[37,44], [0,54, 3,56, 7,61], [5,68,4.8]],
    [[42,52], [0,57, 2,61, 5,68, 7,66], [1,69,4, 6,73,2.4, 9,76,1.75, 11,73,2.7]],
    [[38,45], [0,54, 4,57, 8,61], [2,69,4, 7,66,3.6]],
    [[40,47], [0,56, 4,59, 7,64], [0,64,4.8, 6,61,3.8]],
    [[37,49], [1,56, 6,54], []]
  ];
  const coda = [
    [[42,49], [0,57, 3,61, 8,68], []],
    [[38,45], [2,66], []],
    [[47,54], [0,61, 4,57], []],
    [[37,44], [], []]
  ];
  let ac, out, horizon, dry, bank, phrase, timer, next, bar;
  let muted = false, paused = false, state = 'reset';

  // Fixed, periodic phase modulation supplies the texture for wind, breath
  // and room reflections. All samples are made once, in memory.
  function build() {
    const tau = 2 * Math.PI, sin = Math.sin;
    function sample(seconds, channels, fill, rate = 16000) {
      const b = ac.createBuffer(channels, Math.floor(rate * seconds), rate);
      for (let c = 0; c < channels; c++) {
        const v = b.getChannelData(c);
        for (let n = 0; n < v.length; n++) v[n] = fill(n / rate, n, c);
      }
      return b;
    }
    const texture = sample(2, 1, t =>
      sin(193 * sin(tau * 37.5 * t) + 113 * sin(tau * 59 * t) + 91 * sin(tau * 113 * t))
    ).getChannelData(0);
    const air = sample(6, 2, (t, n, c) => {
      const i = n + 13671 * c;
      return texture[i % 32000] * texture[(i * 7 + Math.floor(i / 3)) % 32000];
    });
    const impulse = sample(2.25, 2, (t, n, c) => {
      if (t < .026) return 0;
      return Math.exp(-3.1 * t) * texture[(n + 17017 * c) % 32000] * texture[(n * 19 + 729) % 32000];
    }, ac.sampleRate);
    const strings = sample(4, 2, (t, n, c) => {
      const x = tau * t;
      // Three bows per channel with different tunings and vibrato rates.
      const a = x * 128 + .078 * sin(x * 4.5);
      const b = x * (c ? 128.5 : 127.5) + .11 * sin(x * 4.75) + .48;
      const d = x * (c ? 127.25 : 128.75) + .08 * sin(x * 5.25) + 1;
      return .28 * (sin(a) + .53 * sin(2*a) + .26 * sin(3*a) + .13 * sin(4*a) +
        .52 * sin(b + .62 * sin(b)) + .43 * sin(d + .5 * sin(2*d)));
    });
    const harp = sample(4, 1, t => {
      const x = tau * 220 * t, e = Math.exp(-1.55 * t);
      return .50 * e * (sin(x) + .36 * sin(x * 1.004)) +
        .23 * e*e * sin(2.001 * x) + .12 * e*e*e * sin(3.006 * x) + .065 * e**6 * sin(4.013 * x);
    });
    const flute = sample(1, 1, (t, n) => {
      const x = tau * 440 * t + .39 * sin(tau * 5 * t);
      return .63 * sin(x) + .135 * sin(2*x) + .039 * sin(3*x) + .013 * texture[n];
    });
    bank = { strings:[strings,128], harp:[harp,220], flute:[flute,440] };
    out = ac.createGain();
    out.gain.value = muted ? 0 : 1;
    out.connect(ac.destination);
    horizon = ac.createGain();
    horizon.gain.value = 0;
    horizon.connect(out);
    dry = ac.createGain();
    dry.connect(horizon);
    const room = ac.createConvolver(), wet = ac.createGain(), shade = ac.createBiquadFilter();
    room.buffer = impulse;
    wet.gain.value = .50;
    shade.frequency.value = 2900;
    dry.connect(room).connect(shade).connect(wet).connect(horizon);
    const wind = ac.createBufferSource(), low = ac.createBiquadFilter(), high = ac.createBiquadFilter();
    const gust = ac.createOscillator(), depth = ac.createGain(), level = ac.createGain();
    wind.buffer = air;
    wind.loop = true;
    high.type = 'highpass';
    high.frequency.value = 125;
    low.frequency.value = 360;
    gust.frequency.value = .068;
    depth.gain.value = 158;
    level.gain.value = .088;
    gust.connect(depth).connect(low.frequency);
    wind.connect(high).connect(low).connect(level).connect(horizon);
    wind.start();
    gust.start();
  }

  function note(kind, pitch, when, length, gain) {
    const src = ac.createBufferSource(), env = ac.createGain();
    const [buffer, base] = bank[kind];
    src.buffer = buffer;
    src.loop = kind !== 'harp';
    src.playbackRate.value = 440 * 2 ** ((pitch - 69) / 12) / base;
    if (kind === 'flute') {
      src.detune.setValueAtTime(-17, when);
      src.detune.linearRampToValueAtTime(0, when + .115);
    }
    const attack = kind === 'harp' ? .006 : kind === 'flute' ? .155 : .75;
    const release = kind === 'strings' ? .95 : .29;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(gain, when + attack);
    env.gain.linearRampToValueAtTime(gain * .77, when + length);
    env.gain.linearRampToValueAtTime(0, when + length + release);
    const track = phrase;
    src.connect(env).connect(track.bus);
    track.voices.add(src);
    src.onended = () => {
      src.disconnect();
      env.disconnect();
      track.voices.delete(src);
      if (track !== phrase && !track.voices.size) track.bus.disconnect();
    };
    src.start(when);
    src.stop(when + length + release + .02);
  }

  function schedule() {
    if (!phrase || paused || next > ac.currentTime + .38) return;
    const ending = state === 'end', chart = ending ? coda : score;
    const step = ending ? .415 : .306, volume = ending ? .64 : 1;
    const [chord, harp, flute] = chart[bar++ % chart.length];
    const t = Math.max(next, ac.currentTime + .022);
    note('strings', chord[0], t, 11.1 * step, .131 * volume);
    note('strings', chord[1], t + .073, 10.9 * step, .088 * volume);
    for (let i = 0; i < harp.length; i += 2) {
      note('harp', harp[i+1], t + harp[i]*step, 2.95, (i === 0 ? .124 : .096) * volume);
    }
    for (let i = 0; i < flute.length; i += 3) {
      note('flute', flute[i+1], t + flute[i]*step, flute[i+2]*step, .072);
    }
    next = t + 12 * step;
  }
  function clock() {
    clearInterval(timer);
    if (phrase && !paused) {
      schedule();
      timer = setInterval(schedule, 130);
    }
  }
  function change() {
    const time = ac.currentTime;
    const quiet = state === 'listen' || state === 'still';
    const fade = state === 'listen' ? .155 : state === 'still' ? .015 : .08;
    if (phrase) {
      phrase.bus.gain.setTargetAtTime(0, time, fade);
      for (const src of phrase.voices) src.stop(time + 7 * fade);
      phrase = null;
    }
    horizon.gain.setTargetAtTime(quiet ? 0 : 1, time, quiet ? fade : .18);
    if (!quiet) {
      bar = state === 'return' ? 4 : 0;
      next = time + .03;
      phrase = {bus:ac.createGain(), voices:new Set()};
      phrase.bus.connect(dry);
    }
    clock();
  }
  function sync() {
    if (!ac || ac.state === 'closed') return;
    if (paused) ac.suspend().catch(() => {});
    else if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  return {
    start() {
      try {
        if (!ac) {
          const Audio = window.AudioContext || window.webkitAudioContext;
          if (!Audio) return;
          ac = new Audio();
          build();
          change();
        }
        sync();
      } catch (_) { /* The scene also works without Web Audio. */ }
    },
    mute(value) {
      muted = !!value;
      if (out) out.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, .014);
    },
    cue(name) {
      // Ordinary dialogue turns leave the music uninterrupted.
      if (name === 'page' || (name === state && name !== 'reset')) return;
      state = name;
      if (horizon) change();
    },
    pause(value) {
      paused = !!value;
      sync();
      clock();
    }
  };
};
