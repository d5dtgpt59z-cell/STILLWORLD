from pathlib import Path
def sub(file,a,b):
 p=Path(file);s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
def g(a,b):sub('game.js',a,b)
sub('index.html','<script src="audio/score.js"', '<script src="audio/motifs.js"></script>\n<script src="audio/score.js"')
sub('index.html','<script src="game.js"','<script src="home-art.js"></script>\n<script src="childhood.js"></script>\n<script src="homecoming.js"></script>\n<script src="game.js"')
g('[load(),PauseLettering','[load(),LoadHomeArt(im),PauseLettering')
g('const id=atlas?', 'const baseScore=atlas?')
g(' const shop=id=',""" const trip=travel?.status();
 const id=HomeThemes.route(scene?.childhood?'childhood':stage==='morning'&&baseScore==='end'?'morningAfter':baseScore,stage,scene?.room,trip?.mode,trip?.cabin,flags.broken,dialogue?.pages?.[dialogue.page]?.speaker,growth.clears.archive);
 const shop=id=""")
g('   ChapterMix(a,bus','   if(HomeThemes.film(a,bus,film.id,film.duration))return;\n   ChapterMix(a,bus')
g('ridge:!film?', 'ridge:!film||scene?.childhood?')
g("scene=SliceRidge(api,resume?.ridge);if(!resume?.ridge)playFilm('ridge',()=>scene.afterFilm());else music.cue('return')", """
   function adult(data){
     keys.clear();scene=SliceRidge(api,data);
     if(!data)playFilm('ridge',()=>scene.afterFilm());else music.cue('return');
     save()
   }
   if(!resume||resume.ridge?.childhood)scene=YoungVenn(api,resume?.ridge,adult);
   else adult(resume.ridge)
 """)
g("['ridge','race','listen'", "['childhood','ridge','race','listen'")
g('const cue={gFuneral:', 'const cue=HomeCue[key]||{gFuneral:')
g('   a.seen.add(key);',"""   a.seen.add(key);
   if(key==='mWeight')GameScore.wind?.();""")
g('pages:names.flatMap(storyPages)', 'pages:names.flatMap(HomeExpand).flatMap(storyPages)')
sub('theater/lifts.js',' function shot(id,n,plate',' window.HomeRig={performer,prop,bell,rope,lamp,steam,fog};\n function shot(id,n,plate')
sub('world/travel.js',"if(!api.flag('wingsSeen'))api.mark('wingsSeen');","if(!api.flag('wingsSeen')){api.mark('wingsSeen');api.playFilm('home_flight',()=>{})}")
sub('tests/run.py',"self.s['film']['id'].startswith('post')","self.s['film']['id'].startswith(('post','home_'))")
sub('tests/run.py',"        self.enter('ridge')","        self.enter('ridge')\n        if self.mode=='childhood':self.tap('x',2)")
sub('ridge/story.js','I sent him a letter.\\nI hope he got it.', 'I wrote to say I was coming back.\\nWhat if he won’t open the door?')
