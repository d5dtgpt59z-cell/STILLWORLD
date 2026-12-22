from pathlib import Path
def edit(file,*pairs):
 f=Path(file);s=f.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 f.write_text(s)
edit('world/land.js',(" ['post','Redpost'", """ ['wick','Wick Island',841,274,3],['watch','Last Watch',696,482,14],
 ['post','Redpost'"""),("broken?!['spindle','cliff'].includes(q.id):q.chapter<9","broken?!['spindle','cliff'].includes(q.id):q.chapter<9"))
edit('world/landmarks.js',("    case 'archive':","""    case 'wick':
    case 'watch':{
     const high=id==='watch',y=high?13:22;
     fir(9,40,14);fir(37,40,19);
     wall(22,41,8,41-y,stone);band(22,39,9,slate);band(22,y,10,gold);
     wall(22,y-1,5,5,high?teal:gold);roof(22,y-6,8,5,high?slate:green);
     star(22,y-4,high?teal[0]:cream);steps(22,41,5,3);break
    }
    case 'archive':"""))
edit('world/travel.js',("   if(flying())h.nearAction", """   if(q&&!afloat()&&!allowed(q)&&!onward(q))h.nearAction='Inspect '+q.name;
   if(flying())h.nearAction"""),("   const note={","""   if(q.id==='wick'){
     if(chapter<3)return say('The keeper is out on the packet run.');
     if(api.flag('wickLens'))return api.localLine(q.name,'A second light answers from the island south of the Sunwheel. The keeper calls it Last Watch.');
     api.mark('wickLens');api.fx('chest');
     return api.localLine('Keeper','You brought the post! Here, take my spare lens. Fit it aboard and you’ll see trouble coming a little sooner.')
   }
   if(q.id==='watch'){
     if(api.flag('watchWon'))return api.localLine(q.name,'The lamp is steady. A moth has settled on the warm glass.');
     if(chapter<14)return api.localLine(q.name,'The watch book ends in the middle of a name. Come back after the last train, in Chapter XIV.');
     if(!api.flag('beacon'))return api.localLine(q.name,'The lamp needs a lens. Try Wick Island east of Pearl Quay, then fit it aboard the ship.');
     return api.choose('A ray circles the lamp. Face the Last Watch?',['Leave it be','Light the beacon'],j=>{if(j)api.watchBattle()})
   }
   const note={"""),("},savedDeck);","},savedDeck,p);"),("     if(k==='KeyZ'||","     if(cabin.key(k))return;\n     if(k==='KeyZ'||"),("   if(afloat())return moor();\n   if(flying())","   if(afloat())return moor();\n   if(flying())"))
edit('game.js',("  workbench(){","""  watchBattle(){
    const q=TrailGrowth.roam(growth,'ray');
    if(!q||flags.watchWon)return;
    q.watch=true;flags.saw_ray=true;
    groveBattle(q,won=>{
      if(won)localLine('Last Watch','Inside the lamp is a brass star. You fasten it to the mast. Every traveler now carries 24 extra HP into battle.');
      save()
    })
  },
  crew:()=>TrailGrowth.present(growth),
  workbench(){"""),(" if(foe?.roam){flags", " if(foe?.watch)flags.watchWon=true;\n if(foe?.roam){flags"),("    if(flags.rested)for", """    if(flags.beacon&&foe?.roam&&!foe.watch)party.prepared=true;
    if(flags.watchWon)for(const b of party)b.hp=(b.hp||0)+24;
    if(flags.rested)for"""))
edit('combat/battle.js',(" const rank=roam?", " const watch=roam?.watch===true&&id==='ray';\n const rank=roam?"),("return Math.round(hits[kind]", "return Math.round((watch?6:1)*hits[kind]"),("const roamingPower=roam?", "const roamingPower=watch?1.65:roam?"),("return {i,id:kind,name,hp,max:hp","return {i,id:kind,name:watch?'Last Watch':name,hp,max:hp"),("   if(key==='dredge')","""   // Commit to a target when the warning appears so Guard can answer it.
   if(watch){
     const live=team.filter(living);
     if(e.phase===2)key=e.turn%2?'glare':'refract';
     if(key==='glare'&&live.length)index=live.reduce((a,b)=>a.time>=b.time?a:b).i
   }
   if(key==='dredge')"""),("if(b.hp&&['keeper','warden','choir','regent','postmaster'].includes(b.id)&&","if(b.hp&&(watch||['keeper','warden','choir','regent','postmaster'].includes(b.id))&&"),("title:b.id==='postmaster'","title:watch?'The lamp splits in two':b.id==='postmaster'"))
