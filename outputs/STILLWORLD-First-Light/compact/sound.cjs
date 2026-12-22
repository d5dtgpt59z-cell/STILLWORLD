// Offline audio bank for the small edition. Keep the original masters, timeline,
// Web Audio player and credits. Opus here requires a WebM-capable browser.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const cache = path.resolve(root, '../../work/compact/sound/cache');
const audio = path.join(root, 'audio');
const album = require('../audio/album.json');
const presets = {
  music: ['38k', '24000', '2'],
  'theater/stems.js': ['64k', '48000', '2'],
  'cinema/voices.js': ['32k', '48000', '1']
};
const names = { 'theater/stems.js':'TheaterAudio', 'cinema/voices.js':'FilmVoices' };

function encode(mp3, kind, id, loopEnd = 0) {
  const [rate, sampleRate, channels] = presets[kind];
  const args = ['-map', '0:a:0', '-map_metadata', '0', '-c:a', 'libopus',
    '-b:a', rate, '-ar', sampleRate, '-ac', channels, '-vbr', 'constrained',
    '-application', 'audio', '-fflags', '+bitexact', '-flags:a', '+bitexact',
    '-f', 'webm'];
  const digest = createHash('sha256').update(JSON.stringify(args)).update(mp3).digest('hex');
  const output = path.join(cache, digest + '.webm');
  fs.mkdirSync(cache, {recursive:true});
  if (!fs.existsSync(output)) {
    // A seekable input preserves MP3 gapless trimming and the film's time origin.
    const temp = fs.mkdtempSync(path.join(cache, 'encode-'));
    const input = path.join(temp, 'input.mp3'), result = path.join(temp, 'result.webm');
    try {
      fs.writeFileSync(input, mp3);
      execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', input, ...args, result]);
      fs.renameSync(result, output);
    } finally {
      fs.rmSync(temp, {recursive:true, force:true});
    }
  }
  const webm = fs.readFileSync(output);
  // The local FFmpeg muxer writes Info/Duration as a float64 of milliseconds.
  // Read only the header. WebKit 26.4 accepts Opus in WebM but rejects Ogg.
  const header = webm.subarray(0, 4096);
  const head = header.indexOf('OpusHead'), duration = header.indexOf(Buffer.from([0x44,0x89,0x88]));
  if (head < 0 || header[head+9] !== Number(channels) || duration < 0 ||
      !(header.readDoubleBE(duration+3) > loopEnd*1000)) {
    throw Error('Invalid compact audio or missing loop tail for ' + kind + '/' + id);
  }
  return webm.toString('base64');
}

function sound(practice = false) {
  const music = {}, effects = {};
  for (const [id, {title, start, end, page, use}] of Object.entries(album)) {
    if (practice && !['fight','boss','win','loss'].includes(id)) continue;
    const mp3 = fs.readFileSync(path.join(audio, 'music', id+'.mp3'));
    const src = 'data:audio/webm;base64,' + encode(mp3, 'music', id, end);
    music[id] = {title, start, end, page, use, src};
  }
  // Leave the short effects alone. They also serve as native playback fallbacks.
  const dir = path.join(audio, 'effects');
  for (const file of fs.readdirSync(dir).sort()) {
    if (file.endsWith('.mp3')) effects[file.slice(0,-4)] =
      'data:audio/mpeg;base64,' + fs.readFileSync(path.join(dir, file)).toString('base64');
  }
  const credit = 'Music composed by Jonathan Shaw (www.jshaw.co.uk), RPG Orchestral Essentials. Creative Commons Attribution 3.0, https://creativecommons.org/licenses/by/3.0/. Edited, normalized, looped and encoded in stereo Opus for STILLWORLD. Track titles and original sources accompany each recording. Additional effects by Kenney and Peludo (RNAn), CC0.';
  return '// ' + credit + '\nwindow.ScoreFiles=' + JSON.stringify(music) +
    ';\nwindow.EffectFiles=' + JSON.stringify(effects) + ';\n';
}

sound.extra = function(file) {
  if (!Object.hasOwn(names, file)) throw Error('Unknown audio script '+file);
  const name = names[file];
  const js = fs.readFileSync(path.join(root, file), 'utf8').trim();
  if (!js.startsWith('window.'+name+'=')) throw Error('Unexpected audio format '+file);
  const bank = JSON.parse(js.slice(js.indexOf('=')+1).replace(/;$/, ''));
  for (const [id, value] of Object.entries(bank)) bank[id] = encode(Buffer.from(value,'base64'), file, id);
  return 'window.' + name + '=' + JSON.stringify(bank) + ';\n';
};
module.exports = sound;
