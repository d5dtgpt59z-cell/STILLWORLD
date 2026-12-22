"""Exercise the standalone Tide Room using Playwright and real keyboard events.

Requires playwright and the installed Chromium, WebKit and Firefox browsers.
Run after bundle.py. Optional --html FILE, --out FILE and --browsers chromium.
The injected frame clock advances the game's RAF callbacks in 50 ms increments.
It neither writes game state nor bypasses the game renderer, controls or movement.
"""

import argparse
import hashlib
import json
import math
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

STANDALONE = Path(__file__).resolve().parents[2] / "STILLWORLD-The-Tide-Room.html"
BROWSERS = ("chromium", "webkit", "firefox")
CLOCK = """
(() => {
  let serial=0, time=0;
  const callbacks=new Map();
  window.requestAnimationFrame=fn => (callbacks.set(++serial,fn),serial);
  window.cancelAnimationFrame=id => callbacks.delete(id);
  window.tickRoom=(count) => {
    for(let i=0; i<count; i++) {
      if(!callbacks.size) throw Error('Game stopped requesting frames');
      for(const [id,fn] of [...callbacks]) if(callbacks.delete(id)) fn(time);
      time+=50;
      const {x,y,actorRect:[l,t,w,h]}=tideState();
      if(![x,y,l,t,w,h].every(Number.isFinite) || l<0 || t<0 || l+w>960 || t+h>540)
        throw Error('Actor outside canvas at '+x+','+y);
    }
    return tideState();
  };
})();
"""


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def xy(state):
    return state["x"], state["y"]


def exercise(page, result):
    kb = page.keyboard

    def tick(n=1):
        return page.evaluate("n=>tickRoom(n)", n)

    def tap(key):
        kb.press(key)
        return tick()

    def hold(key, frames):
        kb.down(key)
        moved = tick(frames)
        kb.up(key)
        stopped = tick()
        require(xy(stopped) == xy(moved), f"Movement continued after releasing {key}")
        return stopped

    def reset():
        s = hold("KeyR", 26)
        require(s["mode"] == "explore" and xy(s) == start and not any(
            s[k] for k in ("on", "read", "heard", "ticks")), "Hold R did not reset the room")
        return s

    def section(label):
        result["checks"].append(label)
        print(f"  {label}", flush=True)

    def walk(axis, value):
        # Aim for the nearest 50 ms of actual travel. One full running step
        # is 9.4 field pixels. Only keydown and keyup can reposition Venn.
        s = tick(0)
        delta = value - s[axis]
        if abs(delta) < 5:
            return s
        key = ("KeyD" if delta > 0 else "KeyA") if axis=="x" else ("KeyS" if delta > 0 else "KeyW")
        kb.down("ShiftLeft")
        s = hold(key, max(1, round(abs(delta) / 9.4)))
        kb.up("ShiftLeft")
        require(abs(value-s[axis])<5, f"Could not reach {axis}={value} with {key}, stopped at {xy(s)}")
        return s

    def approach(name):
        goal = targets[name]
        walk("y", 440)
        walk("x", goal[0])
        s = walk("y", goal[1])
        require(s["near"] == name, f"Expected prompt for {name} at {xy(s)}, got {s['near']}")
        return s

    def dialogue(label, count, first=None):
        s = tick(0) if first is None else first
        lines = []
        for index in range(count):
            require(s["mode"]=="dialogue" and s["page"]==index,
                    f"{label}, expected page {index+1}, got {s['mode']} page {s['page']+1}")
            text = s["line"]
            require(s["speaker"] and text and text in page.locator("#live").text_content(),
                    f"{label}, missing dialogue or live region")
            widths = page.evaluate("text=>text.split('\\n').map(line=>RidgeType.width(line))", text)
            require(len(widths)<=2 and max(widths)<=580, f"{label}, text exceeds dialogue area")
            if s["reveal"] < len(text):
                s = tap("KeyE")
                require(s["line"]==text and s["reveal"]>=len(text), f"{label}, E did not reveal text")
            if label=="book" and index==0:
                page.mouse.click(450,440)
                require(tick()["line"]==text, "Click advanced dialogue")
            lines.append({"speaker":s["speaker"], "line":text})
            s = tap("KeyE")
        require(s["mode"] != "dialogue", f"{label}, unexpected extra page")
        result["dialogue"][label] = lines
        section(f"{label} · {len(lines)} pages")
        return s

    def inspect(name, count, label=None):
        before = approach(name)
        s = tap("KeyE")
        require(math.dist(xy(s),xy(before)) < .001, f"Auto-movement on interacting with {name}")
        require(s["near"]==name, f"Wrong interaction at {name}")
        return dialogue(label or name, count, s)

    def ring(repeat=False):
        before = approach("bell")
        s = tap("KeyE")
        require(s["mode"]=="ignite" and xy(s)==xy(before), "E did not trigger the bell in place")
        s = tick(8)
        require(s["on"] and s["mode"]=="ignite", "Bell did not light the room")
        s = tick(163)
        require(s["strokes"] == 6, "Incorrect Larkwell stroke count")
        require(s["heard"], "Missing bell reply")
        if repeat:
            require(s["mode"]=="explore", "Repeating the bell repeated its dialogue")
            section("Repeat bell")
        else:
            dialogue("reply", 5, s)

    scene = page.evaluate("""() => ({
      targets: Object.fromEntries(TideScene.points.map(({id,stop})=>[id,stop])),
      size: [view.width,view.height],
      loading: !document.querySelector('#loading').hidden,
      external: document.querySelectorAll('script[src],link[rel=stylesheet]').length,
      packed: Object.values(window.TidePacked||{}).filter(v=>v.startsWith('data:image/')).length,
      controls: document.querySelector('#instructions').textContent
    })""")
    targets = scene["targets"]
    require(scene["size"]==[960,540] and not scene["loading"], "Canvas failed to initialize")
    require(not scene["external"] and scene["packed"]>=6, "Incomplete standalone resources")
    start = xy(tick())
    section("Offline initialization")

    page.mouse.click(465, 193)
    require(xy(tick(15)) == start, "Click moved Venn")
    for key in ("ArrowRight","ArrowDown","ArrowLeft","ArrowUp"):
        s = hold(key, 3)
        require(xy(s)==start and s["mode"]=="explore", f"Unexpected action from {key}")
    require(not re.search(r"arrow|click",scene["controls"],re.I), "Old instructions in #instructions")
    section("No pointer or arrow movement")

    paused = tap("KeyH")
    s = hold("KeyW", 8)
    require(s["mode"]=="help" and xy(s)==start and paused["time"]==s["time"], "Help failed to pause")
    require(tap("Escape")["mode"]=="explore", "Escape failed to close help")
    require(tap("KeyM")["muted"] and not tap("KeyM")["muted"], "Mute did not toggle")
    tap("KeyM")
    s = hold("KeyA", 6)
    walking = start[0]-s["x"]
    require(walking>0 and s["dir"]=="W", "A did not move left")
    kb.down("ShiftLeft")
    run = hold("KeyD", 6)
    kb.up("ShiftLeft")
    require(run["x"]-s["x"] > walking*1.5 and run["dir"]=="E", "Running did not increase speed")
    require(hold("KeyR", 4)["x"]==run["x"], "Short R press restarted the room")
    reset()
    section("Pause, sound, walk, run, short and long R")

    inspect("stairs",2)
    inspect("fire",3)
    inspect("chart",2)
    inspect("sable",3)
    inspect("well",3)
    s = inspect("bell",2,"bell before book")
    require(not s["on"] and not s["read"], "Bell unlocked too early")
    s = inspect("book",7)
    require(s["read"] and s["mode"]=="wind", "Book failed to wind clock")
    s = tick(34)
    require(s["ticks"]==7 and (s["hour"],s["minute"])==(5,53) and s["mode"]=="explore", "Expected seven clock ticks")
    section("Seven clock ticks")
    inspect("book",2,"book before bell")
    inspect("sable",1,"Sable before bell")
    walk("y",440)
    walk("x",targets["bell"][0])
    outside = walk("y",390)
    s = tap("KeyE")
    require(outside["near"]!="bell" and s["mode"]=="explore" and xy(s)==xy(outside)
            and not s["on"], "Bell activated outside the rope's reach")
    section("Bell requires close approach")
    ring()
    ring(repeat=True)
    inspect("well",2,"well after bell")
    inspect("sable",2,"Sable after bell")
    inspect("book",2,"book after bell")
    inspect("stairs",1,"stairs after bell")
    reset()
    section("Reset after story")

    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("tideState().reduced",polling=50,timeout=2500)
    cam = tick(2)["cam"]
    s = hold("KeyD", 16)
    require(s["reduced"] and s["cam"]==cam and s["x"]>start[0], "Reduced-motion camera drift")
    section("Reduced motion")


def test_engine(engine, html):
    result = {"passed":False, "checks":[], "dialogue":{}, "errors":[]}
    print(f"Checking {engine.name}",flush=True)
    browser = page = None
    try:
        browser = engine.launch(headless=True)
        result["version"] = browser.version
        page = browser.new_page(viewport={"width":960,"height":540}, reduced_motion="no-preference")
        page.set_default_timeout(7000)
        page.add_init_script(CLOCK)
        # Block network while allowing file: navigation, including in WebKit.
        page.route(re.compile("^https?://"),lambda route:route.abort())
        page.on("request",lambda req: result["errors"].append("External request: "+req.url[:100])
                if req.resource_type!="document" and not req.url.startswith("data:") else None)
        page.on("pageerror",lambda err:result["errors"].append(str(err)))
        page.on("console",lambda msg:result["errors"].append(msg.text[:250]) if msg.type=="error" else None)
        page.goto(html.as_uri())
        page.wait_for_function("window.tideReady===true",polling=50)
        exercise(page, result)
    except Exception as e:
        result["errors"].append(str(e))
        if page and not page.is_closed():
            try:
                result["lastState"] = page.evaluate("window.tideState?.()")
            except Exception:
                pass
    finally:
        if browser:
            browser.close()
    result["passed"] = not result["errors"]
    print("PASS" if result["passed"] else result["errors"],flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html",type=Path,default=STANDALONE)
    parser.add_argument("--out",type=Path)
    parser.add_argument("--browsers",nargs="+",choices=BROWSERS,default=BROWSERS)
    args = parser.parse_args()
    html = args.html.resolve()
    report = {"sha256":hashlib.sha256(html.read_bytes()).hexdigest()}
    with sync_playwright() as pw:
        report["browsers"] = {name:test_engine(getattr(pw,name),html) for name in args.browsers}
    if args.out:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
    if not all(r["passed"] for r in report["browsers"].values()):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
