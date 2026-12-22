// The test driver runs only when injected by record.py.
({frames, record, endpoint}) => {
  const hz = 60, rate = 48000;
  const realTime = performance.now.bind(performance);
  // Sprite sheets loaded via new Image() are typically absent from document.images.
  const assets = new Set();
  window.Image = new Proxy(window.Image, {construct(target,args) {
    const img = Reflect.construct(target,args);
    assets.add(img);
    return img;
  }});
  let index = 0, id = 0, now = 0;
  const callbacks = new Map(), timers = new Map();
  window.requestAnimationFrame = fn => (callbacks.set(++id, fn), id);
  window.cancelAnimationFrame = n => callbacks.delete(n);
  performance.now = () => now;
  const ctx = new OfflineAudioContext(2, record ? frames * rate / hz : 128, rate);
  const resume = ctx.resume.bind(ctx), pause = ctx.suspend.bind(ctx);
  window.AudioContext = window.webkitAudioContext = function AudioContext() {return ctx};
  window.AudioContext.prototype = OfflineAudioContext.prototype;
  ctx.resume = ctx.suspend = () => Promise.resolve();
  if (!record) Object.defineProperty(ctx, 'currentTime', {get: () => now / 1000});

  // The app's first keyboard gesture starts its audio graph. Yield at each
  // audio render quantum closest to the next game frame (128 samples).
  const waits = [];
  let sound, canvas, pixels, prev, previousState;
  const report = {timeline: [], issues: [], changes: [], shots: {}, renderMs: [], encounters: []};
  const sheets = {}, blocks = [];
  function issue(code) {
    if (!report.issues.some(v => v.code === code)) report.issues.push({frame:index, code});
  }
  async function send(stream, data) {
    const response = await fetch(endpoint + stream, {method:'POST', body:data});
    if (!response.ok) throw new Error('Capture writer failed for ' + stream);
  }
  function start() {
    canvas = document.querySelector('canvas#view');
    if (canvas.width !== 960 || canvas.height !== 540) throw new Error('Expected 960×540 canvas#view');
    pixels = canvas.getContext('2d');
    // Keep native timers through asynchronous boot, then use the capture clock.
    function timer(repeat, fn, ms, args) {
      const delay = Math.max(1, ms || 0);
      timers.set(++id, {repeat, fn, args, delay, due:now + delay});
      return id;
    }
    window.setInterval = (fn, ms, ...args) => timer(true, fn, ms, args);
    window.setTimeout = (fn, ms, ...args) => timer(false, fn, ms, args);
    window.clearInterval = window.clearTimeout = n => timers.delete(n);
    if (record) for (let f=1; f<frames; f++) waits.push(pause(f/hz));
  }
  function collect(name) {
    const cols=3, rows=4, w=320, h=180;
    if (!sheets[name]) {
      const sheet = document.createElement('canvas');
      sheet.width = w * cols;
      sheet.height = h * rows;
      sheets[name] = {sheet, count:0, samples:[]};
    }
    const s = sheets[name];
    if (s.count === cols * rows) return;
    const dst = s.sheet.getContext('2d');
    dst.imageSmoothingEnabled = false;
    const left = s.count % cols * w, top = Math.floor(s.count / cols) * h;
    dst.drawImage(canvas, left, top, w, h);
    dst.fillStyle = 'rgba(0,0,0,.75)';
    dst.fillRect(left,top,62,18);
    dst.font = '12px monospace';
    dst.fillStyle = 'white';
    dst.fillText((index/hz).toFixed(2)+' s', left+4,top+13);
    s.count++;
    s.samples.push(index);
  }
  function inspect(state, sample, shot) {
    const moving = state.state === 'field' && state.field?.speed > 0;
    if (state.state === 'field') {
      const {x,y} = state.field;
      if (![x,y].every(Number.isFinite) || x<0 || x>960 || y<0 || y>540) issue('outsideField');
    }
    if (state.state === 'action') {
      // Select recognizable beats in each move, including hit-stop and recovery.
      const from = previousState?.action === state.action ? previousState.actionTime : 0;
      const times = state.id==='mine' ? [.25,.47,.73] :
        state.action==='fist' ? [.34,.62,1.14,1.42] : [.27,.59];
      if (times.some(t=>from<t && state.actionTime>=t)) collect(state.id);
    }
    if (state.state === 'command' && !report.encounters.includes(state.id)) report.encounters.push(state.id);
    if (sample) {
      const current = new Uint32Array(sample.buffer);
      let changes=0;
      if (prev) {
        for (let p=0;p<current.length;p+=11) if (current[p] !== prev[p]) changes++;
        const fraction = +(changes / Math.ceil(current.length/11)).toFixed(5);
        report.changes.push([index, fraction]);
        if (!changes && moving) issue('noPixelChangeWhileMoving');
      }
      prev = current;
    }
    const point = {frame:index, seconds:+(index/hz).toFixed(4), state};
    if (shot || index % 6 === 0 || index === frames - 1 || previousState?.state !== state.state || previousState?.id !== state.id || previousState?.action !== state.action || previousState?.foe !== state.foe || previousState?.relays !== state.relays)
      report.timeline.push(point);
    if (shot) report.shots[shot] = point;
    previousState = state;
  }
  async function step({end, shot}) {
    for (; index<end; index++) {
      for (const [n, t] of [...timers]) if (timers.has(n) && t.due <= now) {
        if (t.repeat) t.due += t.delay;
        else timers.delete(n);
        t.fn(...t.args);
      }
      const startTime = realTime();
      if (!callbacks.size) issue('missingRAF');
      for (const [n, cb] of [...callbacks]) if (callbacks.delete(n)) cb(now);
      report.renderMs.push(+(realTime() - startTime).toFixed(3));
      const state = window.combatState();
      const raw = (record || index % 6 === 0) ? pixels.getImageData(0,0,960,540).data : null;
      const take = (index===end-1) && shot;
      inspect(state, index % 6 === 0 ? raw : null, take);
      if (take) await send('shot/'+shot, await png(canvas));
      if (record) {
        blocks.push(raw);
        if (blocks.length >= 8 || index === frames-1) {
          await send('video', new Blob(blocks));
          blocks.length = 0;
        }
        if (!index) sound = ctx.startRendering();
        else await resume();
        if (index < frames-1) await waits[index];
      }
      now = (index+1) * 1000 / hz;
    }
    return previousState;
  }
  const png = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  async function finish() {
    if (record) {
      const audio = await sound;
      const data = new Float32Array(audio.length * 2);
      let peak = 0;
      const rms = [0,0];
      for (let ch=0;ch<2;ch++) {
        const src = audio.getChannelData(ch);
        for (let i=0;i<audio.length;i++) {
          data[i*2+ch] = src[i];
          peak = Math.max(peak, Math.abs(src[i]));
          rms[ch] += src[i] ** 2;
        }
        rms[ch] = Math.sqrt(rms[ch] / audio.length);
      }
      if (!Number.isFinite(peak) || peak >= 1) issue('audioOverload');
      if (rms.some(n => n < 0.00001)) issue('silentChannel');
      report.audio = {peak,rms,rate,samples:audio.length};
      await send('audio', data);
    }
    report.reviewFrames = {};
    for (const [name, {sheet,samples}] of Object.entries(sheets)) {
      await send('review/'+name, await png(sheet));
      report.reviewFrames[name] = samples;
    }
    if (report.changes.length >= 10 && !report.changes.some(pair=>pair[1]>.0001)) issue('staticScene');
    for (const img of document.images) assets.add(img);
    report.imagesChecked = assets.size;
    report.brokenImages = [...assets].filter(i=>i.src && (!i.complete || !i.naturalWidth)).map(i=>i.src.slice(0,128));
    return report;
  }
  window.captureBattle = {start,step,finish};
}
