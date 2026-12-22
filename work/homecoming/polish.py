from pathlib import Path
w=Path('../../work/homecoming')
p=w/'art.cjs';s=p.read_text().replace("child:'walk'","child:'walk',neighbors:'neighbors',vanished:'vanished'").replace("k==='walk'?","['walk','neighbors'].includes(k)?").replace("split?640:", "k==='vanished'?800:split?640:").replace("split?360:", "k==='vanished'?450:split?360:")
p.write_text(s)
p=Path('childhood.js');s=p.read_text();i=s.index('   if(im.residents)');j=s.index('   c.globalAlpha=.36;',i)
s=s[:i]+"""   const crowd=im.home_neighbors;
   function local(pos,base,frame,h){
     const w=Math.round(h*crowd.width/4/crowd.height);
     c.drawImage(crowd,frame*crowd.width/4,0,crowd.width/4,crowd.height,Math.round(pos-cam-w/2),Math.round(base-top-h),w,h)
   }
   local(415,561,1,139);
   const r=b.step<3?711:b.step>3?1082:Math.min(1082,711+(t-b.start)*157);
   local(r,558-118*Math.max(0,Math.cos(Math.max(-1.57,Math.min(1.57,(r-844)/142)))),b.step===3&&r<1082?2+Math.floor(t*8)%2:3,107);
   local(1305,563,0,153);
"""+s[j:]
s=s.replace('let t=b.start||0','let t=0').replace("case 2:b.start=t;","case 2:b.start=t;").replace("case 3:return advance(4,'Bryn',t-b.start<2.9?", "case 3:return advance(4,'Bryn',b.won?").replace('   b.x=Math.max', '   b.x=Math.max').replace('tread+=Math.abs(dx);','''tread+=Math.abs(dx);
   if(b.step===3&&b.x>=1020&&b.won==null)b.won=t-b.start<2.36;''').replace('const near=()=>Math.abs','const near=()=>b.step===3?b.x>=1020:Math.abs')
s=s.replace('b.step=step;api.checkpoint()', 'b.step=step;api.checkpoint()').replace("if(line)return;","if(line)return;").replace('bookmark:()=>({...b})','bookmark:()=>({...b,start:b.step===3?b.start-t:0})')
s=s.replace("if(k==='KeyX'){adult();return}","if(k==='KeyX'){adult();return}").replace('Mum is whistling in the kitchen.','Mum is whistling in the kitchen.').replace("if(!film||!api.playFilm", "if(film==='kettle'&&api.reduced)GameScore.kettle();\n   if(!film||!api.playFilm")
p.write_text(s)
p=w/'check.py';p.write_text(p.read_text().replace('go(1015)','go(1030)'))
p=Path('homecoming.js');s=p.read_text().replace('window.HomeExpand=k=>[k];','')
s=s.replace(" const reel=", """ // Cut from a recollection to the same valley. Keep the original
 // voice timings and the length of the approach intact.
 const at=Reels.ridge.shots.findIndex(s=>s.id==='The missing streets');
 const old=Reels.ridge.shots[at];
 Reels.ridge.shots.splice(at,1,{...old,frames:old.frames-84},
   cut('village',26,[leaf()]),cut('vanished',58,[fog(58,220)]));
 const reel=""")
p.write_text(s)
p=Path('game.js');s=p.read_text().replace("if(cue&&!a.seen.has(key)){","if(cue&&!a.seen.has(key)&&!(key==='mAnswer'&&flags.heardRelays)){\n   if(key==='mAnswer')flags.heardRelays=true;")
p.write_text(s)
p=Path('tests/overland.py');s=p.read_text().replace("        self.depart(9, 'soundings')\n        self.tap('i')","""        self.depart(9, 'soundings')
        self.tap('i')
        self.check(self.s['film'] and self.s['film']['id']=='home_flight','Missing first flight')
        self.wait(36)
        self.record('first-flight')
        self.tap('x')""")
p.write_text(s)
