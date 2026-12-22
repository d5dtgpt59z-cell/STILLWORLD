from pathlib import Path
s=Path('../warcut/edit.js').read_text()
s=s[:s.index('const cuts=')]+'const cuts='+Path('cuts.json').read_text()+';'+s[s.index(' let scene'):]
s=s.replace('../iron/','../linkage/').replace('id===4?Math.floor(u*179):','id===26&&start===54?Math.floor(len*(.69+.30*u)):id===4?Math.floor(u*179):')
s=s.replace('1.5,10,19,23.75,33,38.25,44.5,50.5,55.5','1.75,7.25,18.25,37,43,55.5').replace('t<13.5||t>=45&&t<53.5','t<10||t>=39.5&&t<44.5').replace('start===53.5?1-k/6:0,id===1?1-(n-k)/8:0','start===23?1-k/8:0,id===2||start===54?1-(n-k)/10:0')
s=s[:s.index('   const line=[')]+"""   const line=[
    [0,3.25,'','THE WAR OF SEVERANCE TORE THE CITY APART.'],
    [3.25,5.5,'GIRL','Wait! My mum’s still up there!'],
    [5.5,8.25,'','THEY BUILT THE PRESERVATION MACHINE.'],
    [8.25,10,'ENGINEER','Keep them safe.'],
    [10,12,'','GENERATIONS LATER'],
    [12,14.75,'DAD','Write it down. Paper waits.'],
    [14.75,16.75,'VENN','For how long?'],
    [16.75,20,'','THE MACHINE FROZE LARKWELL IN TIME.'],
    [20,23,'VENN','Years later, I still owed him an answer.'],
    [23.5,26.75,'PIP','You put a fork at the empty place again.'],
    [26.75,28.5,'VENN','Dad always came in late.'],
    [28.5,32,'VENN','If I put it away, it feels like I’ve decided he won’t.'],
    [32,35,'PIP','I’ll do the washing up. Leave that one.'],
    [35,36.5,'ORRIK','Feet up.'],
    [36.75,39.5,'PIP','I can see the whole route from here.'],
    [45,47,'SABLE','Venn. Look at the map.'],
    [48.25,49.75,'VENN','That’s the kitchen.'],
    [49.75,51.25,'PIP','Can you see him?'],
    [51.25,55.35,'VENN','No. But he always left that lamp on for me.']
   ].find(([a,b])=>a<=t&&t<b);
   if(line){
     const [a,b,who,msg]=line,fade=Math.min(1,(t-a)*11,(b-t)*10);
     if(who){
       text(who,969,28,6,fade);
       c.save();c.globalAlpha=clip(fade);c.font='54px Georgia, serif';c.textAlign='center';c.fillStyle='#fff5dd';
       c.fillText(msg,960,1043,1710);c.restore()
     }else text(msg,1011,52,5,fade)
   }
   return out.toDataURL('image/jpeg',.95).split(',')[1]
 }
}
"""
Path('edit.js').write_text(s)
