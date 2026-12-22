"""Rebuild the 45-second STILLWORLD trailer score from the adjacent MP3.

Music: Joth, Fantasy Orchestral Theme, CC0.
Run with Python 3.9+ and FFmpeg on PATH. All times refer to the decoded
master, including its original lead-in. No downloads or third-party modules.
"""
from array import array
from math import cos, sin, pi, log10
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "FantasyOrchestralTheme.mp3"
OUTPUT = HERE / "Score-45.wav"
SR, DURATION = 48000, 45
BAR = 4 * 60 / 124
FIRST = 0.365
BASE = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats"]
RAW = ["-f", "f32le", "-ar", str(SR), "-ac", "2"]
N = SR * DURATION


def bar(i):
    return round((FIRST + i * BAR) * SR)


def gain(db):
    return 10 ** (db / 20)


def little_float(samples):
    if sys.byteorder == "little":
        return samples.tobytes()
    copy = samples[:]
    copy.byteswap()
    return copy.tobytes()


def gain_curve(samples, points):
    """Half-cosine stereo automation with smooth ends on every ramp."""
    knots = [(round(t * SR), gain(db)) for t, db in points]
    for (lo, a), (hi, b) in zip(knots, knots[1:]):
        if a == b == 1:
            continue
        k = pi / (hi - lo)
        for frame in range(lo, hi):
            v = a if a == b else a + (b-a) * .5 * (1 - cos((frame-lo)*k))
            i = frame*2
            samples[i] *= v
            samples[i+1] *= v


def join(dest, source, at, here, start, finish, incoming_db=0):
    """Place source[here] at dest[at] and blend over relative seconds."""
    start_at = at + round(start * SR)
    end_at = at + round(finish * SR)
    offset = 2 * (here - at)
    incoming = gain(incoming_db)
    for i in range(start_at, end_at):
        u = (i - start_at) / (end_at - start_at)
        # Ease into the equal-power splice without clipping the pickup.
        a = u*u*(3-2*u)*pi/2
        out, ins = cos(a), sin(a) * incoming
        for j in (2*i, 2*i+1):
            dest[j] = out * dest[j] + ins * source[j+offset]
    tail = source[2*end_at+offset:2*N+offset]
    if incoming_db:
        tail = array("f", (v * incoming for v in tail))
    dest[2*end_at:] = tail
    assert len(dest) == N * 2


def measure(samples):
    log = subprocess.run(BASE + RAW + ["-i", "pipe:0", "-af",
        "ebur128=peak=true", "-f", "null", "-"], input=little_float(samples),
        stderr=subprocess.PIPE, check=True).stderr.decode().split("Summary:")[-1]
    vals = [float(re.search(r"\b" + key + r":\s*([-\d.]+)", log).group(1))
            for key in ("I", "LRA", "Peak")]
    return vals


def edit(source):
    out = source[:2*N]
    # The original wind melody over C, Am and F. Let each of its bright
    # top notes bloom, then return a little space to the quiet responses.
    gain_curve(out, [(0,-3.4), (1.08,-3.4), (1.7,0), (7.48,0),
                     (8.08,-3.4), (8.96,-3.4), (9.5,0)])
    # Match the held F harmony into the D minor pickup. Keep six bars of
    # the live arrangement intact, including its lift into bar 48 at 15.85.
    join(out, source, bar(6), bar(46), -.195, -.014)
    # The new downbeat takes the last eight bars of the full orchestra.
    # Complete the short blend after the preceding low drum at beat 3.5.
    join(out, source, bar(12), bar(72), -.135, -.016)
    # Preserve the natural orchestral landing and the bass decay while
    # bringing the master's final F chord into the foreground for the title.
    # At 182.50 the coda has relaxed out of the 124 bpm grid.
    join(out, source, bar(20), round(182.50 * SR), -.049, .92, 1.7)
    # Let the reverb decay into silence rather than truncating the master.
    gain_curve(out, [(43.65,0), (45,-105)])
    return out


def main():
    data = subprocess.check_output(BASE + ["-v","error","-i",str(SOURCE),
        "-af","aresample=48000:filter_size=64:cutoff=0.97"] + RAW + ["pipe:1"])
    pcm = array("f")
    pcm.frombytes(data)
    del data
    if sys.byteorder != "little":
        pcm.byteswap()
    if len(pcm) < SR * 189 * 2:
        raise ValueError("Incomplete master")
    out = edit(pcm)
    del pcm
    loudness, span, peak = measure(out)
    # Leave headroom for the final effects and encoding stage. Use only
    # linear gain on the mix so that transient attacks remain intact.
    adjust = min(-16.5-loudness, -2.3-peak)
    gain_curve(out, [(0,adjust), (DURATION,adjust)])
    print("Edit loudness %.1f LUFS, range %.1f LU, true peak %.1f dBTP" % tuple(measure(out)))
    subprocess.run(BASE + ["-y","-v","error"] + RAW + ["-i","pipe:0","-c:a","pcm_s24le",
        "-metadata","title=STILLWORLD · The Seventh Minute",
        "-metadata","artist=Joth","-metadata","comment=Fantasy Orchestral Theme, CC0. 45-second trailer edit.",
        str(OUTPUT)], input=little_float(out), check=True)
    print("Stereo, 48 kHz, 24-bit PCM, %d frames" % N)
    for i, scene in ((0,"opening"),(6,"rise"),(8,"travel"),(12,"battle"),(20,"title")):
        print("%7.3f s  %s" % (bar(i)/SR, scene))


if __name__ == "__main__":
    main()
