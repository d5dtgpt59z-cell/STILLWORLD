"""Film chapter seven's outfitter and party menus with real keyboard input.

python3 tests/wardrobe_reel.py --music path/to/spinning-tavern.mp3 --out review/menu.mp4

A fresh browser uses chapter seven's title shortcut. The script only observes
the party and clock, with no save fixture or authored menu overlays.
"""
import argparse
import base64
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from types import SimpleNamespace

sys.dont_write_bytecode = True
from wardrobe import Wardrobe, TRAVELERS, CLOCK, sync_playwright
from pause_reel import CHUNK

GAME = Path(__file__).resolve().parents[1]
FPS = 30
TOTAL = 24 * FPS
# A beat is half a second. First buy a grip for Venn and a braid for Pip.
# Pip takes the grip in exchange, then we turn through all eight skill pages.
KEYS = {
    30: 'e', 45: 'e', 60: 's', 75: 'Tab', 90: 'Tab', 120: 'e', 135: 'e',
    150: 'Digit2', 180: 'e', 195: 'w', 225: 'e', 240: 'Digit1', 255: 'e',
    285: 'Tab', 330: 'Tab', 375: 'Tab', 420: 'Tab', 465: 'Tab', 510: 'Tab',
    555: 'Tab', 570: 'd', 585: 'e', 600: 'Digit3', 630: 'e', 660: 'd',
    675: 's', 690: 'e',
}
# Mirror the game's bus gains, scheduling each accepted command at the
# frame that actually dispatched its effect (rather than wall-clock time).
GAIN = {'cursor':.23,'accept':.37,'page':.25,'shop':.39,
        'coin':.40,'equip':.39,'pickup':.42}
AUDIO = """async ({seconds,clips,hits,rate})=>{
  const ac=new OfflineAudioContext(2,seconds*48000,48000);
  const audio={};
  for(const [name,clip] of Object.entries(clips)){
    const bytes=Uint8Array.from(atob(clip),c=>c.charCodeAt(0));
    audio[name]=await ac.decodeAudioData(bytes.buffer);
  }
  for(const [frame,name,volume] of hits){
    const src=ac.createBufferSource(),gain=ac.createGain();
    src.buffer=audio[name];gain.gain.value=volume;
    src.connect(gain);gain.connect(ac.destination);src.start(frame/rate)
  }
  const rendered=await ac.startRendering(),samples=new Float32Array(2*rendered.length);
  let peak=0;
  for(let j=0;j<2;j++){
    const ch=rendered.getChannelData(j);
    for(let i=0;i<ch.length;i++){
      samples[2*i+j]=ch[i];peak=Math.max(peak,Math.abs(ch[i]));
    }
  }
  window.samples=new Uint8Array(samples.buffer);
  return [window.strokes,peak,samples.byteLength]
}"""


def enter_shop(page, html):
    clock = CLOCK.replace('++frame*50', '(window.present=(window.present||0)+(window.interval||50))')
    page.add_init_script(clock)
    page.goto(html.resolve().as_uri(), timeout=90000)
    page.wait_for_function('window.sliceReady', polling=75, timeout=90000)
    options = SimpleNamespace(html=html, chapter=7, paced=None, alternate=False, all=False)
    walk = Wardrobe(page, options, None)
    walk.wait(3)
    walk.tap('Digit7')
    walk.enter('spire')
    walk.dialogue()
    walk.wait(8)
    walk.use('kitBoat', (813, 697))
    walk.go('kit')
    page.evaluate("""fps=>{
      window.interval=1000/fps;window.strokes=[];window.hits=[];window.exposure=0;
      const chime=PauseChimes.play;
      PauseChimes.play=(key,muted)=>{
        if(key&&!muted)strokes.push([window.exposure/fps,key]);
        chime(key,muted)
      };
      GameEffects.play=key=>hits.push([window.exposure,key])
    }""", FPS)
    walk.tap()
    walk.dialogue()
    walk.book('shop', hero=0, row=0)
    # The shot begins as the shop opens, after Kit's spoken introduction.
    page.evaluate("window.hits=hits.filter(([frame,name])=>frame||name!=='page')")


def capture(page, root):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-i', 'pipe:0',
           '-vf', 'scale=1920:1080:flags=neighbor:out_color_matrix=bt709,format=yuv420p',
           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
           '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', str(root/'picture.mp4')]
    visited, compared = set(), set()
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for frame in range(TOTAL):
            if frame in KEYS:
                page.evaluate('n=>window.exposure=n', frame)
                page.keyboard.press(KEYS[frame])
            # Drive the same RAF as normal gameplay, including the brush and
            # portrait movement between key presses. Every exposure is live.
            png = page.evaluate("""()=>{
              __walkSlice([1,[],false]);
              return document.getElementById('view').toDataURL('image/png').split(',')[1]
            }""")
            if frame in KEYS or not frame:
                state = page.evaluate('sliceState()')
                book, party = state['book'], state['growth']
                assert book and state['mode']=='paused', state
                mode, hero = book['mode'], book['hero']
                print(frame, mode, TRAVELERS[hero], book['row'], book['bag'], flush=True)
                if mode == 'training':
                    visited.add(hero)
                elif mode == 'shop':
                    compared.add(hero)
                if frame == 195:
                    assert party['weapon'][:3] == [0,-1,1] and book['bag'] == 0
                if frame == 225:
                    assert party['weapon'][:3] == [1,-1,0]
                if frame == 600:
                    assert party['skills'][2] == 1 and party['skills'][1] == 2
                if frame == 690:
                    assert mode == 'lineup' and party['lineup'][0] == 7 and party['lineup'][1] != 1
            ff.stdin.write(base64.b64decode(png))
    finally:
        ff.stdin.close()
        code = ff.wait()
    assert not code and visited == set(range(8)) and compared == {0,1,2}


def effects(page, root):
    assets = GAME/'audio'/'effects'
    clips = {n: base64.b64encode((assets/(n+'.mp3')).read_bytes()).decode() for n in GAIN}
    hits = [[f, n, GAIN[n]] for f,n in page.evaluate('window.hits')]
    sounds, peak, size = page.evaluate(AUDIO, dict(seconds=TOTAL/FPS, clips=clips, hits=hits, rate=FPS))
    print('Chimes',len(sounds),'Foley',len(hits),'Peak',round(peak,3),flush=True)
    assert not sounds and 0.001<peak<1, sounds
    assert hits[0][:2]==[0,'shop'] and [f for f,_,_ in hits]==[0,*KEYS], hits
    with (root/'effects.pcm').open('wb') as dst:
        for start in range(0,size,196608):
            dst.write(base64.b64decode(page.evaluate(CHUNK,start)))


def finish(root, music, out):
    mix = ('[1:a]volume=1.0[fx];[2:a]aresample=48000,volume=0.58[score];'
           '[fx][score]amix=inputs=2:normalize=0:duration=first,'
           'volume=5.4dB,afade=t=in:d=0.18,afade=t=out:st=22.65:d=1.35[a]')
    movie = root/'finished.mp4'
    credit = ('Music: "Spinning Tavern" composed by Jonathan Shaw (www.jshaw.co.uk). '
              'Excerpt with fades and sound effects. CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ '
              'https://opengameart.org/content/spinning-tavern-rpg-orchestral-essentials-funny-music')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/'picture.mp4'),
                    '-f','f32le','-ar','48000','-ac','2','-i',str(root/'effects.pcm'),
                    '-ss','0.103','-i',str(music),'-filter_complex',mix,
                    '-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','224k',
                    '-metadata','title=STILLWORLD | The Outfitter and the Party',
                    '-metadata','composer=Jonathan Shaw (www.jshaw.co.uk)',
                    '-metadata','comment='+credit,'-movflags','+faststart',str(movie)],check=True)
    probe = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format',
                                                '-of','json',str(movie)]))
    v,a = probe['streams']
    assert int(v['nb_frames'])==TOTAL and a['codec_name']=='aac'
    assert all(abs(float(s['duration'])-TOTAL/FPS)<.01 for s in [v,a])
    assert 'Spinning Tavern' in probe['format']['tags']['comment']
    movie.replace(out)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--html',type=Path,default=GAME/'index.html')
    cli.add_argument('--music',type=Path,required=True)
    cli.add_argument('--out',type=Path,required=True)
    args=cli.parse_args()
    args.out.parent.mkdir(parents=True,exist_ok=True)
    assert args.music.is_file()
    with tempfile.TemporaryDirectory(dir=args.out.parent) as tmp, sync_playwright() as pw:
        root=Path(tmp)
        browser=pw.chromium.launch(args=['--disable-audio-output','--allow-file-access-from-files'])
        page=browser.new_page(viewport=dict(width=960,height=540))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            enter_shop(page,args.html)
            capture(page,root)
            effects(page,root)
        finally:
            browser.close()
        assert not errors,errors
        finish(root,args.music,args.out)


if __name__=='__main__':
    main()
