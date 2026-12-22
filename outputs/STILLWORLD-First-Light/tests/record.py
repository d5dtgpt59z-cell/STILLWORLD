"""Record a silent gameplay montage in one fresh Chromium session.

    python3 tests/record.py --route path.json --out highlights.mp4 [--fps 60]
    python3 tests/record.py --route path.json --out highlights.mp4 \
        --html ../STILLWORLD-First-Light.html --report timecodes.json

Requires Python 3.10+, Playwright with Chromium, FFmpeg with libx264 and ffprobe.
The route is a JSON array. Each wait unit is 50 ms of game time. For example:

    [["tap","KeyE"], ["wait",10], ["start","Walk"], ["down","KeyW"],
     ["wait",25], ["up","KeyW"], ["end"], ["wait",10],
     ["start","Examine"], ["tap","KeyE"], ["wait",50], ["end"]]

Input does not advance time. Every requested frame runs the game's own animation
callbacks. Only frames between start and end are encoded. The default 20 fps
uses one callback per wait unit. At 60 fps each wait unit runs three callbacks,
which can change the exact frame of a collision or command deadline.
"""
import argparse
import hashlib
import json
import secrets
import subprocess
import tempfile
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / 'index.html'
FRAME_BYTES = 960 * 540 * 4
BATCH = 6
CLOCK = """({fps, endpoint, batch}) => {
  let id = 0, frame = 0, captured = 0;
  const callbacks = new Map(), frames = [];
  window.requestAnimationFrame = fn => (callbacks.set(++id, fn), id);
  window.cancelAnimationFrame = id => callbacks.delete(id);
  async function flush() {
    if (!frames.length) return;
    const reply = await fetch(endpoint, {method:'POST',body:new Blob(frames)});
    if (!reply.ok) throw new Error('Video writer failed with HTTP ' + reply.status);
    frames.length = 0;
  }
  window.__recordSlice = async (count, capture) => {
    const canvas = document.querySelector('canvas');
    if (!canvas || canvas.width !== 960 || canvas.height !== 540)
      throw new Error('Expected the 960 × 540 game canvas');
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < count; i++) {
      if (!callbacks.size) throw new Error('Missing animation frame ' + (frame+1));
      const now = ++frame * 1000 / fps;
      for (const [key, fn] of [...callbacks]) if (callbacks.delete(key)) fn(now);
      if (capture) {
        frames.push(ctx.getImageData(0,0,960,540).data);
        captured++;
        if (frames.length === batch) await flush();
      }
    }
    if (!count) await flush();
    return {frame,captured};
  };
}"""


def plan(route, fps):
    if not isinstance(route, list):
        raise ValueError('Expected a JSON array of commands')
    clips, active = [], None
    frames = ticks = 0
    for i, cmd in enumerate(route):
        err = ValueError(f'Invalid command {i + 1}: {cmd!r}')
        if not isinstance(cmd, list) or not cmd:
            raise err
        op = cmd[0]
        if op == 'end' and len(cmd) == 1 and active:
            if active['firstFrame'] == frames:
                raise ValueError(f'No frames recorded in clip {active["name"]}')
            active.update(endTick=ticks, frames=frames - active['firstFrame'])
            clips.append(active)
            active = None
            continue
        if len(cmd) != 2:
            raise err
        v = cmd[1]
        if op == 'wait' and type(v) is int and v >= 0:
            ticks += v
            if active:
                frames += v * (fps // 20)
        elif op == 'start' and not active and isinstance(v, str) and v:
            active = dict(name=v, startTick=ticks, firstFrame=frames)
        elif op not in ('tap', 'down', 'up') or not isinstance(v, str) or not v:
            raise err
    if not clips or active:
        raise ValueError('Every clip needs a start, a positive wait and an end')
    return dict(fps=fps, routeTicks=ticks, frames=frames, seconds=frames / fps, clips=clips)


@contextmanager
def serve(html, pipe):
    """Serve local game files and stream raw pixels to FFmpeg in bounded batches."""
    root = html.parent
    endpoint = '/' + secrets.token_hex(20)

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args):
            super().__init__(*args, directory=str(root))

        def log_message(self, *args):
            pass

        def send_head(self):
            if self.path == '/favicon.ico':
                self.send_response(204)
                self.end_headers()
                return None
            path = Path(self.translate_path(self.path)).resolve()
            if not path.is_relative_to(root) or not path.is_file():
                self.send_error(404)
                return None
            return super().send_head()

        def do_POST(self):
            if self.path != endpoint:
                return self.send_error(404)
            length = int(self.headers.get('Content-Length', 0))
            if not 0 < length <= BATCH * FRAME_BYTES or length % FRAME_BYTES:
                return self.send_error(400)
            body = self.rfile.read(length)
            if len(body) != length:
                return self.send_error(400)
            try:
                pipe.write(body)
            except BrokenPipeError:
                return self.send_error(500)
            self.send_response(204)
            self.end_headers()

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            yield origin, endpoint
        finally:
            server.shutdown()


def perform(html, route, fps, pipe):
    errors = []
    with serve(html, pipe) as (origin, endpoint), sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, args=['--mute-audio'])
        page = browser.new_page(viewport={'width':960, 'height':540})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append(f'{r.status} {r.url[:120]}') if r.status >= 400 else None)
        config = json.dumps(dict(fps=fps, endpoint=endpoint, batch=BATCH))
        page.add_init_script(f'({CLOCK})({config})')
        page.goto(origin + '/' + quote(html.name))
        page.wait_for_function('!!window.sliceReady', polling=50, timeout=30000)
        capture = False
        for cmd in route:
            op = cmd[0]
            if op == 'start':
                print('Recording', cmd[1], flush=True)
                capture = True
            elif op == 'end':
                capture = False
            elif op == 'wait':
                n = cmd[1] * (fps // 20)
                page.evaluate('a => window.__recordSlice(...a)', [n, capture])
            else:
                getattr(page.keyboard, 'press' if op == 'tap' else op)(cmd[1])
            if errors:
                raise RuntimeError(errors[0])
        actual = page.evaluate('window.__recordSlice(0, false)')
        actual['browser'] = browser.version
        browser.close()
        if errors:
            raise RuntimeError(errors[0])
        return actual


def encode(html, route, video, report):
    fps = report['fps']
    command = [
        'ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '960x540',
        '-r', str(fps), '-i', 'pipe:0', '-an', '-vf',
        'scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
        '-colorspace', 'bt709', '-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-tune', 'animation',
        '-g', str(fps * 2), '-movflags', '+faststart', str(video)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        actual = perform(html, route, fps, encoder.stdin)
    if encoder.returncode:
        raise RuntimeError('FFmpeg failed')
    if actual['frame'] != report['routeTicks'] * (fps // 20) or actual['captured'] != report['frames']:
        raise RuntimeError(f'Unexpected captured frames: {actual}')
    streams = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-of', 'json', '-show_entries',
        'stream=codec_name,codec_type,nb_frames,width,height,duration,r_frame_rate', video]))['streams']
    if len(streams) != 1 or streams[0]['codec_name'] != 'h264' or int(streams[0]['nb_frames']) != report['frames']:
        raise RuntimeError(f'Unexpected video output: {streams}')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', video, '-f', 'null', '-'], check=True)
    report.update(chromium=actual['browser'], streams=streams,
                  videoHash=hashlib.sha256(video.read_bytes()).hexdigest())


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--route', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True, help='Silent MP4 output path')
    parser.add_argument('--html', type=Path, default=GAME, help='Source index.html or standalone build')
    parser.add_argument('--fps', type=int, default=20, choices=(20, 60))
    parser.add_argument('--report', type=Path, help='Optional JSON timecodes and hashes')
    opts = parser.parse_args()
    html = opts.html.resolve(strict=True)
    if opts.out.suffix.lower() != '.mp4':
        parser.error('--out must name an MP4 file')
    if opts.report and opts.report.resolve() in {html, opts.route.resolve(), opts.out.resolve()}:
        parser.error('Choose a separate file for --report')
    route = json.loads(opts.route.read_text())
    report = plan(route, opts.fps)
    report.update(routeHash=hashlib.sha256(opts.route.read_bytes()).hexdigest(),
                  htmlHash=hashlib.sha256(html.read_bytes()).hexdigest())
    opts.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=opts.out.parent) as tmp:
        video = Path(tmp) / 'capture.mp4'
        encode(html, route, video, report)
        video.replace(opts.out)
    if opts.report:
        opts.report.parent.mkdir(parents=True, exist_ok=True)
        opts.report.write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    print(f"{report['frames']} frames, {report['seconds']:.2f} s at {opts.fps} fps, {opts.out}")


if __name__ == '__main__':
    main()
