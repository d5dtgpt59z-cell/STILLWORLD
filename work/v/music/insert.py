from pathlib import Path
d=Path('../../work/v/music')
p=Path('ridge/sound.js')
s=p.read_text()
assert 'const spire' not in s
(d/'before.js').write_text(s)
s=s.replace('  const charts = {',(d/'charts.txt').read_text()+'''  const charts = {
    // Chart, pulse in seconds, level, lead level, pulses per bar.
    quay: [quay, .210, .92, .082, 12],
    city: [city, .290, .90, .083, 12],
    spire: [spire, .169, .87, .085, 14],
    home: [home, .257, .92, .081, 12],
    lost: [lost, .358, .92, .103, 12],''')
s=s.replace('    // Buffer, reference',(d/'instruments.txt').read_text()+'    // Buffer, reference')
s=s.replace('    bank = {','''    bank = {
      lute:[lute,220,.004,.157,false], reed:[reed,440,.092,.219,true],
      drum:[drum,110,.006,.184,false], chime:[chime,440,.005,.279,false],''')
s=s.replace('  function schedule() {',(d/'parts.txt').read_text()+'\n  function schedule() {')
s=s.replace('const [chart, step, volume, lead]', 'const [chart, step, volume, lead, pulses]')
s=s.replace('    if(chart===sound){','''    if(pulses){
      crossing(chart,index,step,volume,lead,t);
      next=t+pulses*step;
      return
    }
    if(chart===sound){''')
p.write_text(s)
