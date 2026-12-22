"""Join the three complete story scenes in chapter order. Preserve the picture."""
from render import *
def reel():
    shots=[here/(label+'.mp4') for label,d in names.values()]
    dest=here.parent/'STILLWORLD-Cutscenes.mp4'
    with tempfile.TemporaryDirectory() as td:
        playlist=Path(td)/'index.txt'
        playlist.write_text(''.join("file '"+str(s).replace("'","'\\''")+"'\n" for s in shots))
        inputs=[v for s in shots for v in ('-i',s)]
        # Discard the padding of each independent AAC encode on its sample boundary.
        graph=''.join('[%d:a]atrim=end_sample=%d,asetpts=PTS-STARTPTS[a%d];'%(j,d*48000,j) for j,(_,d) in enumerate(names.values(),1))
        graph+='[a1][a2][a3]concat=n=3:v=0:a=1[sound]'
        cmd('-f','concat','-safe','0','-i',playlist,*inputs,'-filter_complex',graph,'-map','0:v','-map','[sound]','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','-metadata','title=STILLWORLD · The Seventh Minute | Three story scenes','-metadata','artist=Magnusoft','-t','47',dest)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,duration,nb_frames,r_frame_rate,sample_rate,channels',dest]))['streams']
    print(info,flush=True)
    assert int(info[0]['nb_frames'])==2820 and all(float(s['duration'])==47 for s in info)
    cmd('-xerror','-i',dest,'-f','null','-')
if __name__=='__main__':reel()
