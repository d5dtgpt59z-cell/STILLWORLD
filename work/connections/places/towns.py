from pathlib import Path
s=Path('tests/town-links.py').read_text()
s=s[:s.index(' for(const stage of')] + """ const worlds=[];for(const chapter of [9,16]){
 const broken=chapter>=8;
 const map=worlds[+broken]??=TideWorld.make(host.im,broken),dummy={draw(){}};
 for(const q of map.pts.filter(q=>q.stage&&q.chapter<=chapter&&['city','bay','pilgrim'].includes(q.id))){
  const stage=q.id==='lane'&&chapter===16?'morning':q.stage;
  const r=TownLinks(stage).find(a=>a.id===q.id);
  const name=chapter+'-'+q.id;
  try{
   const p=G.restore(),noop=()=>{},f={broken,joined:true};
   G.beginChapter(p);G.recruit(p);
   for(let i=3;i<=chapter;i++){G.beginVoyage(p,i);if(i<=6)G.join(p,i+1);if(i===8)p.reunited=true;for(let h=1;h<8;h++)G.recover(p,h)}
   let returned=false;
   const api={...host,keys:new Set(),passage:{},checkpoint:noop,step:noop,tip:noop,live:noop,fx:noop,age:140,
    reduced:false,lineKey:null,say:noop,localLine:noop,music:{cue:noop},flag:k=>f[k],mark:(k,b)=>{f[k]=true;Object.assign(f,b)},playFilm:noop};
   const ctx={chapter,x:q.x,y:q.y,stage:'review',room:'review',who:'venn',book:{},patrols:[]};
   const world=s=>WorldJourney(api,p,ctx,dummy,map,()=>returned=true,s);
   const start=world();assure(start.status().near===q.id,'marker '+start.status().near);
   start.key('KeyE');
   if(chapter===7&&q.id==='lane'){assure(!start.inTown,'early entry to Larkwell');gates.push(name);continue}
   assure(start.inTown,'no entry');start.tick(.05);start.draw(false);
   const snap=start.bookmark();assure(snap.town.room===r.main,'square missing');
   if([7,9,16].includes(chapter))await capture(name+'-arrival');
   if(chapter===16){
    for(const k of ['lit','home','fixed'])f['lanes_'+q.id+'_'+k]=true;
    start.draw(false);await capture(name+'-repaired')
   }
   if(chapter===16){
    const homes=[...new Set(Object.values(r.ends.room).filter(v=>v[0]!==r.main).map(v=>v[0]))];
    for(const id of homes)assure(start.state().targets.some(z=>z[0]==='visit_'+id),'no front door '+id+' '+start.state().targets);
    const v=SurveyView(api),h=start.status();v.draw(map,{...h,x:q.x-9,y:q.y+12},false,true);await capture(name+'-restored');
   }
   const check=world(snap);assure(check.inTown&&check.state().room===r.main,'load square');
   check.draw(false);check.key('KeyX');assure(!check.inTown&&!returned,'leave square');
   for(const part of ['street','room'])for(const end of ['east','west']){
    const [id,x,y]=r.ends[part][end],state={...snap,town:{id:r.id,part:'square',room:id,x,y,dir:'S'}};
    const g=world(state);g.tick(.25);g.draw(false);assure(g.inTown&&g.state().room===id,'target missing '+id);
    g.key('KeyE');const entered=g.state();assure(entered.district===part&&entered.near===end,'link '+[part,end,id,x,y,entered.x,entered.y,entered.near]);
    const legacy=g.bookmark();delete legacy.town.from;delete legacy.origin;
    const j=world(legacy);j.tick(.4);j.draw(false);if(chapter===16&&end==='west')await capture(name+'-'+part);
    assure(j.state().near===end,'link restore failed');
    j.key('KeyE');
    if(chapter===q.chapter&&r.gate&&part==='room'&&end==='west'){
     assure(j.state().district==='room','gate bypass');gates.push(name);
     ctx.stage=stage;for(const k of r.gate[0].split(' '))ctx.book[k]=true;
     const unlocked=world(legacy);unlocked.key('KeyE');assure(unlocked.state().room===id,'gate stayed locked');doors.push(name+'-'+part+'-'+end);continue
    }
    assure(j.state().room===id,'roundtrip '+[part,end,id,j.state().room]);
    j.tick(.4);j.draw(false);if(chapter===16&&end==='west')await capture(name+'-'+part);
    doors.push(name+'-'+part+'-'+end)
   }
   visits.push(name)
  }catch(e){errors.push([name,e.stack])}
 }
 }
 return {visits,doors,gates,paid:[...paid],errors}
}
""" + s[s.index('import base64')-4:]
s=s[:s.index('assert not result')]+'''assert not result['errors'] and len(result['doors'])==len(result['visits'])*4'''
s=s.replace("['--disable-audio-output']","['--disable-audio-output','--allow-file-access-from-files']").replace("const snap=start.bookmark();","const snap=start.bookmark();const pic=LocalSurvey.chart(({pilgrim:'pilgrim',bay:'bayAfter',city:'canalLate'})[q.id]); if(pic)await record([name+'-map',pic.toDataURL('image/jpeg',.9)]);")
exec(compile(s,'districts','exec'))
