// Same timed mix in the live game and the offline film renderer.
window.ChapterMix=async function(ac,destination,id,offline=false){
  const raw=Uint8Array.from(atob(FilmVoices[id]),ch=>ch.charCodeAt(0));
  let buffer;
  try{buffer=await ac.decodeAudioData(raw.buffer)}
  catch(error){if(offline)throw error}
  if(ac.state==='closed')return;
  const bus=ac.createGain(),music=ac.createGain();
  bus.connect(destination);music.connect(bus);
  const anchor=offline?0:ac.currentTime+.045;
  const score=CinemaSound(ac,music,id,anchor);
  let source;
  if(buffer){
    const windows={ridge:[[.49,3.84],[4.15,7.74],[11.56,13.21]],tide:[[7.94,13.91]],wire:[[4.24,8.43],[9.49,17.88]]};
    const env=music.gain;
    env.setValueAtTime(.94,anchor);
    for(const [start,end] of windows[id]){
      env.setValueAtTime(.94,anchor+start-.14);
      env.linearRampToValueAtTime(.51,anchor+start+.035);
      env.setValueAtTime(.51,anchor+end-.035);
      env.linearRampToValueAtTime(.94,anchor+end+.135)
    }
    source=ac.createBufferSource();source.buffer=buffer;source.connect(bus);source.start(anchor)
  }
  return {anchor,voiced:!!source,stop(){
    const now=ac.currentTime;
    bus.gain.setTargetAtTime(0,now,.007);source?.stop(now+.067);score.stop()
  }}
};
