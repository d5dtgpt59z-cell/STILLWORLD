"""Add the game's score and battle sounds to a 60 fps reel from highlights.py.

    python3 tests/highlight_sound.py silent.mp4 scored.mp4

Reads silent.json beside the video. Requires local Playwright Chromium, FFmpeg
and ffprobe. No server, network, real-time recording or video re-encode.
"""
import argparse
import base64
import json
import math
import re
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

SYNTH = Path(__file__).resolve().parents[1] / 'combat' / 'sound.js'
FPS = 60
RATE = 48000
PCM = ['-f', 'f32le', '-ar', str(RATE), '-ac', '2']


def tracks(video):
    raw = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams',
                                   '-of', 'json', str(video)])
    return {s['codec_type']: s for s in json.loads(raw)['streams']}


def soundtrack(events):
    # The shots share a score. Let its phrase continue across cuts unless the
    # previous battle started a different section. Every cue carries its room.
    cues = []
    restart = True
    for cue in events:
        t, kind, move, room = cue
        if kind == 'reset':
            if not restart:
                continue
            restart = False
        if kind in ('end', 'phase'):
            restart = True
        # A move may wind up in the last frames of a shot and again at the
        # start of the next one. Keep the windup belonging to the shown hit.
        if kind == 'begin' and cues:
            prev_t, prev_kind, prev_move, prev_room = cues[-1]
            if (prev_kind == 'begin' and prev_room == room and t - prev_t < .15
                    and all(prev_move.get(k) == move.get(k) for k in ('key', 'actor', 'foe'))):
                cues.pop()
        cues.append(cue)
    return cues


def render(trace, path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True)
        page.add_script_tag(path=str(SYNTH))
        frames = page.evaluate("""async ([duration, cues]) => {
            const mix = await BattlePreviewAudio(duration, cues);
            if (mix.numberOfChannels !== 2 || mix.sampleRate !== 48000)
                throw Error('Expected stereo at 48 kHz');
            const L = mix.getChannelData(0), R = mix.getChannelData(1);
            window.chunk = start => {
                const n = Math.min(65536, mix.length - start);
                const data = new Float32Array(2 * n);
                for (let i = 0; i < n; i++) {
                    data[i*2] = L[start+i]; data[i*2+1] = R[start+i];
                }
                const bytes = new Uint8Array(data.buffer);
                let str = '';
                for (let j = 0; j < bytes.length; j += 16384)
                    str += String.fromCharCode(...bytes.subarray(j,j+16384));
                return btoa(str);
            };
            return mix.length;
        }""", [trace['count'] / FPS, soundtrack(trace['sounds'])])
        with path.open('wb') as out:
            for start in range(0, frames, 65536):
                out.write(base64.b64decode(page.evaluate('i => chunk(i)', start)))
        browser.close()
    if path.stat().st_size != trace['count'] * (RATE // FPS) * 8:
        raise ValueError('Unexpected PCM length')


def levels(path, raw=False):
    proc = subprocess.run(['ffmpeg', '-nostdin', '-nostats', *(PCM if raw else []),
                           '-i', str(path), '-map', '0:a:0', '-af',
                           'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
                          stderr=subprocess.PIPE, text=True, check=True)
    loudness, peak = [float(re.search(pattern, proc.stderr).group(1)) for pattern in
                      (r'I:\s+([\d.-]+) LUFS', r'Peak:\s+([\d.-]+) dBFS')]
    print(f'{path.name}   {loudness:.1f} LUFS   {peak:.1f} dBTP')
    if not math.isfinite(loudness + peak) or loudness < -40:
        raise ValueError('Invalid or silent mix')
    return loudness, peak


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    source, output = args.source.resolve(), args.output.resolve()
    if source == output or output.suffix.lower() != '.mp4':
        parser.error('Use a separate .mp4 output')
    trace = json.loads(source.with_suffix('.json').read_text())
    video = tracks(source)['video']
    duration = trace['count'] / FPS
    if (video['codec_name'] != 'h264' or int(video['nb_frames']) != trace['count']
            or abs(float(video['duration']) - duration) > .001):
        parser.error('Expected matching 60 fps H.264 video and frame log')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        pcm = Path(temp) / 'game.f32le'
        mux = Path(temp) / 'reel.mp4'
        render(trace, pcm)
        # Use constant gain to retain the attack dynamics. Allow headroom
        # for AAC reconstruction peaks and measure the decoded file as well.
        loudness, peak = levels(pcm, raw=True)
        gain = min(-17 - loudness, -2 - peak)
        for _ in range(2):
            subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(source),
                            *PCM, '-i', str(pcm), '-map', '0:v:0', '-map', '1:a:0',
                            '-c:v', 'copy', '-af', f'volume={gain:.2f}dB',
                            '-c:a', 'aac', '-b:a', '256k', '-ar', str(RATE),
                            '-movflags', '+faststart', str(mux)], check=True)
            _, peak = levels(mux)
            if peak <= -1:
                break
            gain -= peak + 1.5
        result = tracks(mux)
        audio = result['audio']
        if (peak > -1 or audio['codec_name'] != 'aac' or int(audio['sample_rate']) != RATE
                or audio['channels'] != 2 or abs(float(audio['duration']) - duration) > 1/FPS
                or result['video']['nb_frames'] != video['nb_frames']):
            raise ValueError('Unexpected output level, stream or duration')
        mux.replace(output)
    print(f'{output}   {trace["count"]} frames   {duration:.3f}s   stereo AAC 48 kHz')


if __name__ == '__main__':
    main()
