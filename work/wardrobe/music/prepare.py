from pathlib import Path
import numpy as np,hashlib,subprocess,json,re,concurrent.futures,os
os.chdir(Path(__file__).parent)
dest=Path('../../../outputs/STILLWORLD-First-Light/audio')
(dest/'music').mkdir(exist_ok=True,parents=True)
chart={
 'title':('a-dream-of-first-flight','Title and chapter selection'),
 'road':('the-world-at-your-door','World map and western roads'),
 'bay':('a-tale-of-wind-and-water','Lantern Bay and the returning tide'),
 'post':('in-tranquil-spring','Redpost before the loss'),
 'works':('the-tread-of-war','Millworks and dry dock'),
 'homecoming':('memories-of-a-lost-autumn','The kitchen and the Copper Cap inn'),
 'store':('spinning-tavern','All outfitter interiors and shop counters'),
 'letter':('thoughts','Sorting shed and wire room'),
 'bridge':('treading-the-unknown','Bell Bridge and Lantern Grove'),
 'mine':('heated-lands','Copper Lift'),
 'bough':('a-tale-of-peace','Underbough and ferry office'),
 'vault':('a-bitter-hope','The Lower Gate and Station Nine'),
 'rill':('market-on-the-sea','Rillport'),
 'salt':('cold-sanctuary','The Salt Walk and the gauge house'),
 'abbey':('morning-frost','Cantor Abbey and the cloister'),
 'sky':('visions-of-freedom','Skyglass summit and darkroom'),
 'hall':('midnight-creeping','Orison night office'),
 'spire':('land-of-misdeeds','The Spindle and gear train'),
 'engine':('encounter-of-misdeeds','The governor chamber'),
 'fight':('a-fight-in-the-fields','Travel encounters'),
 'boss':('a-slave-to-no-one','Bell Keeper through Choir Warden'),
 'final':('showdown-of-misdeeds','Breakwater, Toll Clerk and Crown Warden'),
 'win':('cant-stop-winning','Battle won'),
 'loss':('the-fallen','Battle lost'),
 'end':('wipe-away-those-tears','Chapter close')
}
rate=32000
def run(k):
 name,use=chart[k]; meta=json.loads(Path(name+'.json').read_text());key,seconds,period,corr,head,tail=json.loads(Path(name+'.loops').read_text())
 def ff(args,raw=None):return subprocess.run(['ffmpeg','-v','error','-nostdin','-y',*args],input=raw,capture_output=True,check=True).stdout
 a=np.frombuffer(ff(['-i',name+'.mp3','-ar',str(rate),'-ac','2','-f','f32le','-']),np.float32).reshape((-1,2))
 # Snap the period and the splice to matching passages. Keep the first attack.
 n=round(rate*period)
 p0=round(rate*max(2.,seconds-2*period-tail+2.0));hi=min(n-1,p0+rate*16)
 errors=[((a[p0:hi:13]-a[p0+n+j:hi+n+j:13])**2).mean() for j in range(-9,10)]
 n+=int(np.argmin(errors))-9
 window=rate//4
 diff=a[p0:hi]-a[p0+n:hi+n]
 env=np.sum(diff**2,axis=1).reshape(-1)
 energy=np.r_[0.,np.cumsum(env,dtype=float)]
 matched=p0+int(np.argmin(energy[window:]-energy[:-window]))
 start=min(int(rate*max(head-.1,0)),p0-1)
 # Match the second pass into the corresponding section of the first pass.
 loopIn=matched+window-start;loopOut=loopIn+n
 audio=a[start:start+loopOut+rate//8].copy()
 assert len(audio)>loopOut
 q=.5-.5*np.cos(np.linspace(0,np.pi,window))[:,None]
 audio[loopOut-window:loopOut]=audio[loopOut-window:loopOut]*(1-q)+audio[loopIn-window:loopIn]*q
 audio[loopOut:]=audio[loopIn:loopIn+len(audio)-loopOut]
 audio[:320]*=np.linspace(0.,1.,320)[:,None]
 # Integrated loudness, with a separate sample peak ceiling.
 args=['-f','f32le','-ar',str(rate),'-ac','2','-i','-']
 probe=subprocess.run(['ffmpeg','-hide_banner',*args,'-af','ebur128','-f','null','-'],input=audio.tobytes(),capture_output=True,check=True).stderr.decode()
 lufs=float(re.findall(r'I:\s*(-?[\d.]+) LUFS',probe)[-1])
 gain=min(.81/(abs(audio).max()+1e-6),10**((-18.-lufs)/20))
 track=dest/'music'/(k+'.mp3')
 ff([*args,'-codec:a','libmp3lame','-b:a','112k','-metadata','artist=Jonathan Shaw (www.jshaw.co.uk)','-metadata','title='+meta['title'],'-metadata','copyright=CC BY 3.0. Edited for STILLWORLD. '+meta['page'],str(track)],(audio*float(gain)).astype('f').tobytes())
 print(k,round(loopIn/rate,3),round(loopOut/rate,3),round(lufs+20*np.log10(gain),1))
 return k,dict(title=meta['title'],page=meta['page'],use=use,start=loopIn/rate,end=loopOut/rate,sourceSha256=meta['sourceSha256'])
with concurrent.futures.ThreadPoolExecutor(3) as pool: result=dict(pool.map(run,chart))
(dest/'album.json').write_text(json.dumps(result,indent=2)+'\n')
(dest/'CREDITS.md').write_text("""# STILLWORLD music credits

The following selections from RPG Orchestral Essentials were composed by [Jonathan Shaw](https://www.jshaw.co.uk). Each track was downloaded from the linked OpenGameArt release under [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/). For STILLWORLD, the recordings were trimmed, matched at the repeat, level adjusted and encoded as stereo MP3. The tracks keep their original license. These credits also apply to the menu preview, which uses Spinning Tavern.

| Track | Placement | First repeat | Loop length |
| --- | --- | ---: | ---: |
"""+''.join(f"| [{a['title']}]({a['page']}) | {a['use']} | {a['end']:.2f} s | {a['end']-a['start']:.2f} s |\n" for a in result.values())+"""
The original STILLWORLD themes continue in story scenes including the Ridge, Tide Room, Pearl Quay, Orison, Mill Lane and Pip’s walk after the loss. The opening and the films retain their own synchronized scores. Silence during the organ puzzle and the break in time is intentional.

[Sound effects, authors and source files](effects.md)
""")
