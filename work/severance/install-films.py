from pathlib import Path
def edit(file,old,new):
 p=Path(file);s=p.read_text();assert old in s,old;p.write_text(s.replace(old,new,1))
def g(old,new):edit('game.js',old,new)
edit('index.html','<script src="game.js">','''<script src="severance-art.js"></script>
<script src="severance.js"></script>
<script src="theater/dub.js"></script>
<script src="theater/session.js"></script>
<script src="local-survey.js"></script>
<script src="game.js">''')
g('load(),LoadHomeArt(im)','load(),LoadSeverance(im),LoadHomeArt(im)')
g('if(media.matches||film)return false;',"""if(media.matches&&id!=='severance'||film)return false;""")
g('if(HomeThemes.film(a,bus,film.id,film.duration))return;',"""if(HomeThemes.film(a,bus,film.id,film.duration)&&!Reels[film.id].audio.some(t=>t.voice))return;""")
g('if(!resume||resume.ridge?.childhood)scene=YoungVenn(api,resume?.ridge,adult);',"""if(!resume||resume.ridge?.childhood){
     scene=YoungVenn(api,resume?.ridge,adult);
     if(!resume)playFilm('severance',()=>{save();live(scene.goal())})
   }""")
g("stage==='morning'&&baseScore==='end'?'morningAfter':baseScore","stage==='morning'&&scene?.state?.()?.state==='complete'?'title':baseScore")
edit('theater/play.js','const scene=Reels[id],stage=StillTheater.create(scene,api.im);',"""const src=Reels[id],scene=api.reduced?{...src,shots:src.shots.map(s=>({...s,offset:Math.floor(s.frames*.55),rate:0,transition:null}))}:src;
 const stage=StillTheater.create(scene,api.im);""")
edit('tests/run.py',"        if self.mode=='childhood':self.tap('x',2)","        if self.mode=='cinema' and self.s['film']['id']=='severance':self.tap('x',2)\n        if self.mode=='childhood':self.tap('x',2)")
edit('sequel/morning.js','const roll=pages(api,b,p),index=Math.floor(t/7)%roll.length,phase=t%7;',"""const roll=pages(api,b,p),phase=t%7;
     const end=t-roll.length*7;
     if(end>=0&&end<128)return ClosingRoll(c,im,end,api.reduced);
     const index=end>=128?roll.length-1:Math.floor(t/7);""")
edit('sequel/morning.js','const {art,title,line,after}=roll[index];','const {art,title,line,after}=roll[index];')
edit('sequel/morning.js','c.globalAlpha=api.reduced?1:Math.min(1,phase','c.globalAlpha=api.reduced||end>=128?1:Math.min(1,phase')
edit('sequel/morning.js','return ((Math.floor(t/7)+direction+count)%count)*7+.4','''if(t>=count*7)return direction>0?.4:(count-1)*7+.4;
     return ((Math.floor(t/7)+direction+count+1)%(count+1))*7+.4''')
