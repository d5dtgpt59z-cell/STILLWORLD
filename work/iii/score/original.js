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
  // Underbough • A light in the window. D major, 12/8. A two-note
  // pickup lifts into A. Its answer falls through B minor. The second
  // turn borrows a B-flat before the opening D comes back into focus.
  const bough = [
    [[38,45], [0,54, 2,57, 3,61, 6,64, 8,61, 9,57], [1,74,1.5, 3,76,1.6, 5,73,.85, 6,69,4.5]],
    [[37,45], [0,52, 2,57, 3,61, 6,64, 9,59, 11,57], [0,71,1.7, 2,73,.8, 3,76,3.8, 8,73,1.5]],
    [[35,42], [0,50, 2,54, 3,57, 5,61, 6,62, 9,57], [0,74,3.8, 5,73,.8, 6,71,1.8, 8,69,.9, 9,66,2.4]],
    [[43,50], [0,55, 2,59, 3,62, 5,66, 7,64, 9,59], [0,67,4.2, 6,69,1.9, 9,71,1.9]],
    [[42,50], [0,54, 3,57, 5,62, 6,64, 8,62, 9,57], [0,69,4.4, 6,66,2.2, 9,64,2.1]],
    [[40,47], [0,55, 2,59, 3,62, 6,66, 8,62, 9,59], [0,64,3.9, 5,66,.9, 6,67,3.4]],
    [[43,50], [0,55, 2,59, 3,62, 6,64, 8,67, 9,62], [0,71,1.7, 2,73,.8, 3,74,5.3]],
    [[45,52], [0,57, 2,61, 3,64, 6,67, 9,64], [0,73,3.5, 6,69,2.8, 10,66,.9, 11,69,.9]],
    [[47,54], [0,59, 2,62, 3,66, 6,69, 8,66, 9,62], [0,74,2.4, 3,76,1.6, 5,78,2.6, 8,76,1.3, 10,74,1.6]],
    [[42,49], [0,57, 2,61, 3,64, 6,66, 8,64, 9,61], [0,73,4.4, 6,69,1.7, 8,68,.85, 9,66,2.3]],
    [[43,50], [0,55, 3,59, 5,62, 6,69, 9,67, 11,62], [0,67,2.3, 3,69,1.7, 5,71,4.9]],
    [[45,50], [0,54, 2,57, 3,62, 6,66, 8,64, 9,62], [0,69,3.7, 5,66,2.1, 9,62,2.4]],
    [[40,47], [0,55, 2,59, 3,62, 6,66, 9,64], [0,64,3.3, 5,66,.8, 6,67,2.4, 9,71,2.4]],
    [[43,50], [0,55, 2,58, 3,62, 6,64, 9,58], [0,70,4.2, 6,67,1.9, 9,64,2.3]],
    [[45,50], [0,54, 2,57, 3,62, 6,66, 9,62], [0,66,4.8, 6,69,3.4]],
    [[45,52], [0,55, 2,61, 3,64, 6,69, 8,64, 9,61], [9,66,1.6, 11,69,.8]]
  ];
  // Lantern Grove • Forty-three lamps. The low harp walks in pairs
  // beneath a rising B, C-sharp, D. The last F-sharp hangs across the
  // seam as a common tone between the dominant and the returning tonic.
  const grove = [
    [[35,42], [0,47, 3,54, 6,47, 8,54, 9,62], [3,59,2.4, 6,61,2.2, 9,62,4.6]],
    [[33,40], [0,45, 3,52, 6,45, 9,61], [3,64,2.2, 6,66,3.6]],
    [[31,38], [0,43, 3,50, 6,43, 8,50, 9,59], [0,67,4.7, 6,66,2.1, 9,62,2.3]],
    [[30,37], [0,42, 3,49, 6,42, 9,58], [0,61,5.4]],
    [[40,47], [0,52, 3,59, 6,52, 8,59, 9,67], [3,64,2.3, 6,66,2.2, 9,67,4.1]],
    [[38,47], [0,50, 3,54, 6,50, 9,62], [3,69,1.9, 6,71,4.7]],
    [[36,43], [0,48, 3,55, 6,48, 8,55, 9,64], [0,72,3.8, 6,71,2.2, 9,67,2.3]],
    [[30,37], [0,42, 3,49, 6,42, 9,58], [0,66,2.4, 3,64,2.3, 6,61,4.4]],
    [[35,42], [0,47, 3,54, 6,47, 8,54, 9,62], [0,59,1.9, 3,61,2.4, 6,62,1.6, 8,64,.9, 9,66,4.4]],
    [[31,38], [0,43, 3,50, 6,43, 9,59], [3,67,2.3, 6,71,4.5]],
    [[40,47], [0,52, 3,59, 6,52, 8,59, 9,64], [0,67,3.9, 6,64,2.1, 9,62,2.4]],
    [[30,37], [0,42, 3,49, 6,58], [0,61,3.7, 6,58,1.9, 9,66,4.4]]
  ];
  const charts = {
    bough: [bough, .246, .91, .070],
    grove: [grove, .352, .92, .064],
    end: [coda, .415, .64, .072]
  };
  const road = [score, .306, 1, .072];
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
    // A source can start one sample before the first automation point.
    // Keep that sample silent even at fractional bar boundaries.
    env.gain.value = 0;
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
    const [chart, step, volume, lead] = Object.hasOwn(charts, state) ? charts[state] : road;
    const [chord, harp, flute] = chart[bar++ % chart.length];
    const t = Math.max(next, ac.currentTime + .022);
    note('strings', chord[0], t, 11.1 * step, .131 * volume);
    note('strings', chord[1], t + .073, 10.9 * step, .088 * volume);
    for (let i = 0; i < harp.length; i += 2) {
      note('harp', harp[i+1], t + harp[i]*step, 2.95, (i === 0 ? .124 : .096) * volume);
    }
    for (let i = 0; i < flute.length; i += 3) {
      note('flute', flute[i+1], t + flute[i]*step, flute[i+2]*step, lead);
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
