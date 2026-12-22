"""Compose two matching STILLWORLD highlight reels, with audio from the second.

    python3 tests/compare.py before.mp4 after.mp4 comparison.mp4
"""
import argparse
import base64
import json
import math
import subprocess
import tempfile
from fractions import Fraction
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1]
WIDTH, HEIGHT = 2048, 680
LEFT, RIGHT, TOP = 38, 1050, 94
RATE = 60

# Draw once, using exactly the face, star, jewel, filigree and frame of the HUD.
SURROUND = """([w,h,left,right,top]) => {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d');
  const {box,grad,rhomb,star,ruby,rule,centered,frame,ink,brass,gold}=BellPaint(c);
  box(0,0,w,h,grad(0,h,['#111125','#21223f','#121528','#0b0b1c']));
  for(const [x,title] of [[left,'BEFORE'],[right,'AFTER']]){
    const cx=x+480;
    const glow=c.createRadialGradient(cx,72,0,cx,72,500);
    glow.addColorStop(0,'#52528691');glow.addColorStop(1,'#44456900');
    box(cx-500,0,1000,250,glow);
    // A sparse, mirrored strip of stars above each title.
    for(const side of [-1,1]){
      for(const [dx,y,r] of [[181,29,1],[204,52,2],[294,37,1],
          [337,46,4],[361,27,1],[424,53,2],[468,32,1]]){
        star(cx+dx*side,y,r,r>2?'#c68f5d':'#8e7a77');
      }
    }
    const spacing=3, edge=RidgeType.width(title,spacing)+29;
    for(const side of [-1,1]){
      const at=cx+edge*side;
      rule(at+side*13,39,196,side>0);
      rhomb(at,39,6,ink);
      rhomb(at,39,5,brass);
      rhomb(at,39,4,'#462e36');
      star(at,39,4,gold);
    }
    centered(title,cx,25,grad(25,28,['#fff8df','#ffecba','#e9ad60']),2,spacing);
    frame(x-14,top-14,988,568);
    box(x-3,top-3,966,546,'#070714');
    box(x-1,top-1,962,542,'#855a44');
  }
  // A brass spindle in the gutter, outside both sets of pixels.
  const x=w/2, y=top+270;
  for(const dy of [-1,1]){
    for(let j=0;j<76;j++)
      box(x,y+dy*(j+18),1,1,'rgba(224,168,93,' + (.72*(1-j/76)) + ')');
    rhomb(x,y+dy*18,2,brass);
    rhomb(x,y+dy*11,1,gold);
  }
  ruby(x,y,7);
  return canvas.toDataURL().split(',')[1];
}"""


def surround(path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True)
        for script in ('type.js', 'combat/paint.js'):
            page.add_script_tag(path=str(GAME / script))
        encoded = page.evaluate(SURROUND, [WIDTH, HEIGHT, LEFT, RIGHT, TOP])
        path.write_bytes(base64.b64decode(encoded))
        browser.close()


def probe(path):
    data = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams',
                                    '-of', 'json', str(path)])
    return {s['codec_type']: s for s in json.loads(data)['streams']}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ('before', 'after', 'output'):
        parser.add_argument(arg, type=Path)
    parser.add_argument('--seconds', type=float, help='render only the opening seconds')
    args = parser.parse_args()
    before, after, output = (path.resolve() for path in (args.before, args.after, args.output))
    if output in (before, after) or output.suffix.lower() != '.mp4':
        parser.error('Use a separate MP4 destination')
    if args.seconds is not None and (not math.isfinite(args.seconds) or args.seconds <= 0):
        parser.error('Choose a positive duration')
    a, b = probe(before), probe(after)
    for source in (a, b):
        v = source['video']
        if ((v['width'], v['height']) != (1920, 1080) or Fraction(v['avg_frame_rate']) != RATE
                or abs(float(v['start_time'])) > .001):
            parser.error('Expected two 1920 x 1080, 60 fps reels from highlights.py')
    if a['video']['nb_frames'] != b['video']['nb_frames']:
        parser.error('The two reels have different frame counts')
    if b.get('audio', {}).get('codec_name') != 'aac':
        parser.error('Expected the second reel to include AAC from highlight_sound.py')
    frames = int(b['video']['nb_frames'])
    if args.seconds is not None:
        frames = min(frames, max(1, round(args.seconds * RATE)))
    duration = frames / RATE
    # Each source is a 2x integer enlargement of a 960x540 canvas. Average
    # just the four encoded copies of each pixel and preserve the BT.709 range.
    reduce = 'scale=960:540:flags=area+accurate_rnd,setsar=1,setpts=PTS-STARTPTS'
    filters = (
        f'[0:v]{reduce}[before];[1:v]{reduce}[after];'
        '[2:v]scale=in_range=full:out_range=limited:out_color_matrix=bt709,'
        'format=yuv420p,loop=loop=-1:size=1:start=0,setpts=N/(60*TB)[decor];'
        f'[decor][before]overlay=x={LEFT}:y={TOP}:shortest=1[left];'
        f'[left][after]overlay=x={RIGHT}:y={TOP}:shortest=1,setsar=1[pair]'
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        png = Path(folder) / 'surround.png'
        target = Path(folder) / 'comparison.mp4'
        surround(png)
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-i', str(before), '-i', str(after),
            '-framerate', str(RATE), '-i', str(png), '-filter_complex', filters,
            '-map', '[pair]', '-map', '1:a:0', '-c:a', 'copy', '-t', f'{duration:.9f}',
            '-c:v', 'libx264', '-preset', 'fast', '-tune', 'animation', '-crf', '15',
            '-g', '120', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_range', 'tv',
            '-color_trc', 'bt709', '-color_primaries', 'bt709', '-movflags', '+faststart',
            str(target)], check=True)
        mux = probe(target)
        if (int(mux['video']['nb_frames']) != frames or
                abs(float(mux['video']['duration']) - duration) > .001 or
                abs(float(mux['audio']['duration']) - duration) > .023):
            raise ValueError('Comparison audio and video durations do not match')
        target.replace(output)
    print(f'{output}   {WIDTH}x{HEIGHT}   {RATE} fps   {frames} frames   {duration:.3f}s')


if __name__ == '__main__':
    main()
