"""Record the two battle encounters from a keyboard score.

Requires Python 3.10+, playwright (python3 -m playwright install chromium),
and FFmpeg with libx264 and ffprobe on PATH for video.
Usage: python3 tests/record.py --out captures
Append --stills for stills, timeline and sheets only. Use a fresh folder per run.
The JSON score is {"duration": 3, "track": [[0,"down","KeyW"],[1,"up","KeyW"],
[1.3,"tap","Space"],[2,"shot","approach"]]}. Times are seconds from boot,
rounded to the nearest frame. Inputs are sent before the frame, shots taken after.
The full run first measures native RAF frequency on a separate page, holding W.
The movie uses an offline clock at 60 Hz and fades the final 850 ms of audio.
report.json logs timeline states and [frame, fraction of sampled pixels changed]
at 10 Hz. Inspect any issue codes, screenshots and review sheets manually.
Use --route FILE to override the built-in showcase.
"""
import argparse
import hashlib
import json
import re
import secrets
import statistics
import subprocess
import tempfile
import threading
from collections import defaultdict
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
FPS = 60

# Real, timed keyboard input. Wait mode keeps ATB still while choosing.
SHOWCASE = {"duration": 33.9, "track": [
    [0, "down", "KeyW"], [.48,"shot","01-bell-bridge"], [1.21,"shot","02-keeper-alert"],
    [2.1,"up","KeyW"], [2.88,"shot","03-the-bell-keeper"],
    [3.10,"tap","Digit2"], [3.62,"shot","04-counter"],
    [5.55,"tap","Digit2"], [6.24,"shot","05-survey"],
    [8.75,"tap","Digit2"], [9.34,"shot","06-redirect"],
    [11.24,"shot","07-stone-fist"], [12.02,"shot","08-relay-counter"],
    [15.20,"tap","Digit1"], [15.79,"shot","09-rush"],
    [16.40,"tap","KeyH"], [16.40,"tap","KeyQ"], [16.94,"tap","KeyQ"],
    [17.42,"down","KeyD"], [18.10,"shot","10-copper-lift"],
    [18.77,"up","KeyD"], [18.77,"down","KeyW"], [19.77,"up","KeyW"],
    [20.56,"shot","11-slagback-and-tinwhistle"],
    [20.86,"tap","Digit1"], [21.22,"tap","KeyD"], [21.72,"shot","12-tinwhistle"],
    [21.92,"tap","KeyE"],
    [24.40,"tap","Digit2"], [24.94,"tap","KeyE"], [25.61,"shot","13-exposed"],
    [27.95,"tap","Digit1"], [28.60,"tap","KeyE"], [29.17,"shot","14-express"],
    [32.75,"shot","15-hot-coals"]
]}


def parse(route):
    frames = round(route["duration"] * FPS)
    if frames < 1:
        raise ValueError("Duration must cover at least one frame")
    events = defaultdict(list)
    names = set()
    for sec, action, value in route["track"]:
        f = round(sec * FPS)
        if f == frames and action in ("up", "shot"):
            f -= 1
        if not 0 <= f < frames or action not in ("down", "up", "tap", "shot"):
            raise ValueError(f"Invalid cue at {sec}s: {action} {value}")
        if action == "shot":
            value = value.removesuffix(".png")
            if not re.fullmatch(r"[a-zA-Z0-9_-]+", value) or value in names or any(a=="shot" for a,v in events[f]):
                raise ValueError("Use one unique alphanumeric shot name per frame, e.g. 02-bridge")
            names.add(value)
        events[f].append((action, value))
    return frames, events, names


@contextmanager
def serve(root, dest, names, pipe):
    # Loopback only. Send full RGB samples straight to FFmpeg, no JPEG or
    # browser encoder in the middle. The writer accepts only known file names.
    token = "/" + secrets.token_hex(20) + "/"
    targets = {"shot/"+n: dest/(n+".png") for n in names}
    targets.update({"review/"+n: dest/"review"/(n+".png") for n in ("bridge","mine")})
    targets["audio"] = dest/"audio.f32"

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args):
            super().__init__(*args, directory=str(root))

        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.path == "/favicon.ico":
                self.send_response(204)
                self.end_headers()
            elif not Path(self.translate_path(self.path)).resolve().is_relative_to(root):
                self.send_error(403)
            else:
                super().do_GET()

        def do_POST(self):
            if not self.path.startswith(token):
                return self.send_error(404)
            stream = self.path[len(token):]
            body = self.rfile.read(int(self.headers['Content-Length']))
            if stream == "video" and pipe:
                pipe.write(body)
            elif stream in targets:
                targets[stream].write_bytes(body)
            else:
                return self.send_error(400)
            self.send_response(200)
            self.send_header("Content-Length", "0")
            self.end_headers()

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/index.html", token
        finally:
            server.shutdown()


def performance_test(browser, url):
    page = browser.new_page(viewport={"width":960,"height":540})
    page.goto(url)
    page.wait_for_function("window.combatReady===true")
    page.keyboard.down("KeyW")
    durations = page.evaluate("""() => new Promise(resolve => {
      let t0, last; const samples = [];
      function tick(t) {
        t0 ??= t;
        if (t-t0 > 250) samples.push(t-last);
        last=t;
        if (t-t0 < 2250) requestAnimationFrame(tick); else resolve(samples);
      }
      requestAnimationFrame(tick);
    })""")
    page.close()
    return {"test":"Live headless Chromium, KeyW held, after 250 ms warmup",
            "fps":round(1000/statistics.mean(durations),2),
            "frames":len(durations), "maxMs":round(max(durations),2),
            "over25ms":sum(d > 25 for d in durations)}


def play(dest, root, score, movie, perf):
    frames, events, names = parse(score)
    (dest/"review").mkdir()
    errors = []
    encoder = None
    if movie:
        encoder = subprocess.Popen(["ffmpeg","-v","error","-f","rawvideo","-pix_fmt","rgba",
            "-s","960x540","-r",str(FPS),"-i","pipe:0","-vf",
            "scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p",
            "-color_range","tv","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
            "-c:v","libx264","-crf","14","-preset","fast","-g","120","-tune","animation", str(dest/"video.mp4")],
            stdin=subprocess.PIPE)
    try:
        with serve(root, dest, names, encoder.stdin if encoder else None) as (url,token), sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            live = performance_test(browser, url) if perf else None
            page = browser.new_page(viewport={"width":960, "height":540})
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.on("requestfailed",lambda r: errors.append(r.url[:128]) if r.method=="GET" else None)
            page.on("response",lambda r: errors.append(f"{r.status} {r.url[:128]}") if r.status >= 400 else None)
            config = dict(frames=frames, record=movie, endpoint=token)
            page.add_init_script(f"({(HERE/'record.js').read_text()})({json.dumps(config)})")
            page.goto(url)
            page.wait_for_function("window.combatReady===true", polling=50, timeout=15000)
            page.evaluate("captureBattle.start()")
            def advance(end, shot=None):
                return page.evaluate("opts => captureBattle.step(opts)", dict(end=end,shot=shot))
            start = 0
            for f, group in sorted(events.items()):
                if f > start:
                    advance(f)
                shot = None
                for action, value in group:
                    if action == 'shot':
                        shot = value
                    else:
                        getattr(page.keyboard, 'press' if action == 'tap' else action)(value)
                state = advance(f+1, shot)
                print(f"{f/FPS:6.2f}s {group} {state['id']} {state['state']} actor {state.get('actor')} {state.get('action') or state.get('command') or ''} foe {state.get('foe')} HP {state.get('enemies')}", flush=True)
                start = f+1
            if start < frames:
                advance(frames)
            report = page.evaluate("captureBattle.finish()")
            report.update(frames=frames, fps=FPS, live=live, chromium=browser.version, route=score, errors=errors)
            browser.close()
    finally:
        if encoder:
            encoder.stdin.close()
            encoder.wait()
        if errors:
            print(errors)
    if live and live['fps'] < 50:
        report['issues'].append(dict(code='lowLiveFPS'))
    costs = sorted(report.pop("renderMs"))
    report["rafCallbackMs"] = {"median":statistics.median(costs), "p95":costs[int(.95*len(costs))]}
    if movie:
        if encoder.returncode:
            raise RuntimeError("FFmpeg video encoding failed")
        mux(dest, report)
    return report


def mux(dest, report):
    fade = min(0.85, report['frames']/FPS/4)
    start = report['frames']/FPS - fade
    video = dest/"gameplay.mp4"
    subprocess.run(["ffmpeg","-v","error","-i",dest/"video.mp4","-f","f32le","-ar","48000","-ac","2",
        "-i",dest/"audio.f32","-c:v","copy","-af",f"afade=t=out:st={start}:d={fade}",
        "-c:a","aac","-b:a","256k","-movflags","+faststart","-metadata","title=STILLWORLD · Bell Bridge and the Copper Lift",video], check=True)
    info = json.loads(subprocess.check_output(["ffprobe","-v","error","-of","json","-show_entries",
        "stream=codec_name,channels,sample_rate,start_time,duration,width,height,r_frame_rate,nb_frames,color_space,color_range",video]))
    report['streams'] = info['streams']
    v,a = report['streams']
    if int(v['nb_frames']) != report['frames'] or abs(float(v['duration'])-float(a['duration'])) > .025:
        raise RuntimeError("Unexpected frame count or stream timing")
    subprocess.run(["ffmpeg","-v","error","-xerror","-i",video,"-f","null","-"],check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--route',type=Path,default=None)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--root',type=Path,default=HERE.parent)
    parser.add_argument('--stills','--fast',action='store_true')
    parser.add_argument('--perf',action='store_true', help='Include live FPS in stills mode')
    opts = parser.parse_args()
    root = opts.root.resolve()
    opts.out.mkdir(parents=True, exist_ok=True)
    score = json.loads(opts.route.read_text()) if opts.route else SHOWCASE
    with tempfile.TemporaryDirectory(dir=opts.out) as folder:
        dest = Path(folder)
        report = play(dest, root, score, not opts.stills, opts.perf or not opts.stills)
        report["sha256"] = {str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest()
                            for p in [root/"index.html", *root.glob("*.js"), *root.glob("assets/*")] if p.is_file()}
        (dest/"report.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
        for name in ["report.json","*.png","review/*.png","gameplay.mp4"]:
            for src in dest.glob(name):
                target = opts.out / src.relative_to(dest)
                target.parent.mkdir(parents=True,exist_ok=True)
                src.replace(target)
        print("Live:",report["live"],"Issues:",report["issues"],"Broken images:",report["brokenImages"])
        if not opts.route:
            shots = report["shots"]
            if (report["encounters"] != ["bridge","mine"]
                or shots["08-relay-counter"]["state"]["relays"] < 1
                or shots["12-tinwhistle"]["state"]["foe"] != 1
                or shots["14-express"]["state"]["enemies"][1] > 0
                or shots["15-hot-coals"]["state"]["action"] != "coals"):
                raise SystemExit("The showcase missed a planned action. Review report.json.")
        if report["errors"] or report["brokenImages"] or any(i["code"] in ("silentChannel","audioOverload","missingRAF") for i in report["issues"]):
            raise SystemExit(1)


if __name__ == "__main__":
    main()
