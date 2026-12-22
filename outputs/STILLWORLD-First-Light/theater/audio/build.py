"""Reorchestrate the STILLWORLD theatrical cuts or verify the supplied audio offline."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
BANK = "5b85b6c2c61d10b2b91cddd41efcce7b25cd31c8271d511c73afafbef20b6fa3"
DURATIONS = dict(score=36, sound=36, promo=45, tide=14, wire=18, threshold=12, morning=30)
DURATIONS.update({f"vow{i}": 12 for i in range(8)})
RATE = 48000
F32 = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(*args, cwd=None):
    subprocess.run(args, cwd=cwd, check=True)


def build(bank, prefix, scratch, lossless):
    if not bank.is_file() or digest(bank) != BANK:
        raise ValueError("Supply MuseScore_General.sf3 v0.2 with --bank. See README.md for its hash.")
    exe = scratch / "stage"
    run(os.environ.get("CXX", "c++"), "-std=c++17", "-O2", HERE / "render.cpp",
        "-o", exe, "-I" + str(prefix / "include"), "-L" + str(prefix / "lib"), "-lfluidsynth")
    run(exe, bank.resolve(), cwd=scratch)
    if lossless:
        lossless.mkdir(parents=True, exist_ok=True)
    for name, length in {**DURATIONS, "opening": 36}.items():
        dry = scratch / (name + ".f32")
        if dry.stat().st_size != length * RATE * 8:
            raise ValueError("Incomplete render " + name)
        encode = ["ffmpeg", "-v", "error", "-y", *F32, "-i", dry]
        if lossless:
            run(*encode, "-c:a", "pcm_s24le", lossless / (name + ".wav"))
        if name != "opening":
            run(*encode, "-c:a", "libmp3lame", "-b:a", "224k", "-write_xing", "1",
                "-map_metadata", "-1", scratch / (name + ".mp3"))


def analyze(files, mix):
    cmd = ["ffmpeg", "-nostats", "-hide_banner"]
    for file in files:
        cmd += ["-i", file]
    if mix == "dialogue":
        # Web Audio centers the full mono voice in both speaker channels.
        chain = "[1:a]pan=stereo|FL=c0|FR=c0[v];[0:a][v]amix=inputs=2:duration=first:normalize=0,"
    elif mix == "opening":
        chain = "amix=inputs=2:duration=first:normalize=0,"
    else:
        chain = ""
    result = subprocess.run([*cmd, "-filter_complex", chain + "ebur128=peak=true",
                             *F32, "-"], capture_output=True, check=True)
    report = result.stderr.decode().split("Summary:")[-1]
    loudness, peak = [float(re.search(label + r":\s*([-0-9.]+)", report).group(1))
                      for label in ("I", "Peak")]
    if peak > -1 or not -38 < loudness < -13:
        raise ValueError(f"Check headroom and level for {files[0].stem}")
    return dict(frames48k=len(result.stdout) // 8, integratedLUFS=loudness, truePeakDBTP=peak)


def verify(folder, scratch):
    results = dict(stems={}, mixes={})
    for name, duration in DURATIONS.items():
        path = folder / (name + ".mp3")
        properties = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
            "stream=sample_rate,channels", "-of", "json", path])
        stream = json.loads(properties)["streams"][0]
        info = analyze([path], "single")
        if (int(stream["sample_rate"]), stream["channels"], info["frames48k"]) != (RATE, 2, RATE * duration):
            raise ValueError("Unexpected audio format or duration " + name)
        results["stems"][name] = dict(**info, sha256=digest(path), seconds=duration, channels=2)
    results["mixes"]["opening"] = analyze([folder / "score.mp3", folder / "sound.mp3"], "opening")
    # A voice track is never baked into the musical score.
    voice_js = HERE.parent.parent / "cinema/voices.js"
    if voice_js.exists():
        voices = json.loads(voice_js.read_text().partition("=")[2].strip().rstrip(";"))
        for name in ("tide", "wire"):
            voice = scratch / (name + "-voice.mp3")
            voice.write_bytes(base64.b64decode(voices[name]))
            results["mixes"][name] = analyze([folder / (name + ".mp3"), voice], "dialogue")
    return results


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--bank", type=Path, help="MuseScore General v0.2 orchestral bank")
    args.add_argument("--prefix", type=Path, default=Path("/opt/homebrew"), help="FluidSynth install prefix")
    args.add_argument("--lossless", type=Path, help="Also produce stereo 24-bit WAV files")
    args.add_argument("--report", type=Path, help="Optional path for the JSON check report")
    args.add_argument("--out", type=Path, default=HERE, help="MP3 folder to check or rebuild")
    args.add_argument("--verify", action="store_true", help="Only check the supplied MP3 files")
    opts = args.parse_args()
    if not opts.verify and not opts.bank:
        args.error("use --bank PATH or --verify")
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        if not opts.verify:
            build(opts.bank, opts.prefix, scratch, opts.lossless)
        data = verify(opts.out if opts.verify else scratch, scratch)
        if not opts.verify:
            opts.out.mkdir(parents=True, exist_ok=True)
            for src in scratch.glob("*.mp3"):
                if src.stem in DURATIONS:
                    shutil.copyfile(src, opts.out / src.name)
        report = json.dumps(data, indent=2)
        print(report)
        if opts.report:
            opts.report.write_text(report + "\n")


if __name__ == "__main__":
    main()

