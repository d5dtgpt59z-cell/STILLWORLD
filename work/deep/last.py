exec(open('../../work/deep/wire.py').read().split("edit('index.html'")[0])
edit('tests/depths.py',("        right('city')","""        self.hold('w',8)
        self.tap()
        room('grotto')
        self.hold('d',38)
        self.press('e','s','e')
        self.dialogue()
        right('ruins')
        scene(4)
        assert self.s['flags']['tideBow']
        right('city')"""),("            win_battle(self,self.s['encounter'])","""            if k=='starIron':
                for _ in range(9):
                    self.tap('Digit7')
                    if self.d.get('ultimate'):break
                    self.tap('Digit1')
                    self.wait(400,['command','win'])
                assert self.d.get('ultimate'),self.mode
                self.wait(10)
                self.record('ultimate')
            if k=='emberPet':
                self.tap('Digit6')
                assert 'brine' in self.d['summon']['ids']
                self.tap()
                self.wait(22)
                self.record('summon')
            win_battle(self,self.s['encounter'])"""))
edit('audio/score.js',(' async function start(id,token,resume){',""" // The conductor’s three-note call, answered in four voices. Schedule
 // the prelude on the score clock so pause, mute and crossfade stay shared.
 function lastTrain(bus,at){
   function voice(note,beat,length,amp,timbre,pan){
     const begin=at+beat*.72,end=begin+length*.72;
     const o=ctx.createOscillator(),v=ctx.createGain(),stereo=ctx.createStereoPanner();
     const bell=timbre==='bell';
     stereo.pan.value=pan;o.type=bell?'sine':timbre;
     o.frequency.value=440*2**((note-69)/12);
     const env=v.gain;env.setValueAtTime(.00001,begin);
     env.linearRampToValueAtTime(amp,begin+(bell?.008:.21));
     env.exponentialRampToValueAtTime(.00001,end);
     o.connect(v);v.connect(stereo);stereo.connect(bus);o.start(begin);o.stop(end);
     o.onended=()=>{o.disconnect();v.disconnect();stereo.disconnect()}
   }
   const chords=[[38,57,62,65],[34,53,58,62],[41,57,60,65],[36,55,60,64],[31,55,58,62],[38,53,57,62],[33,52,57,61],[38,54,57,62]];
   const call=[69,74,77,76,72,69,67,72,76,74,72,67,70,74,79,77,74,69,73,76,81,78,74,69];
   chords.forEach(([bass,...triad],i)=>{
     voice(bass,i*3,5,.12,'triangle',0);
     triad.forEach((n,j)=>{
       voice(n,i*3+.04*j,5,.052,'triangle',j*.5-.5);
       voice(n+12,i*3+j,1.65,.038,'bell',.45-j*.45)
     });
     if(i%2===0)voice(bass+24,i*3,4,.071,'sine',-.23)
   });
   call.forEach((n,i)=>voice(n,i,i===22?3:1.64,.078,'sine',.14));
   return 19.4
 }
 async function start(id,token,resume){"""),("source.start(t,offset);active={id,source,volume,offset,at:t}", """const prelude=id==='end'&&!resume&&typeof ctx.createStereoPanner==='function'?lastTrain(volume,t):0;
     source.start(t+prelude,offset);active={id,source,volume,offset,at:t+prelude}"""))
edit('sequel/morning.js',("['ON THE ROAD HOME',","['THE LAST TRAIN','A prelude for the conductor','Three notes from Platform Seven.'],\n       ['ON THE ROAD HOME',"))
