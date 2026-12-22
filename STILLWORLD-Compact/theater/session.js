// Voices are premixed on the film clock. Replace legacy speech only, retain music and effects.
for(const [id,scene] of Object.entries(Reels)){
 if(FilmScript[id])scene.captions=FilmScript[id];
 if(!TheaterAudio['dub_'+id])continue;
 scene.audio=scene.audio.filter(t=>!t.voice).map(t=>{
   const v=t.volume??1,d=id==='severance'?1:.47;
   return {...t,volume:Array.isArray(v)?v.map(([f,x,...opts])=>[f,x*d,...opts]):v*d}
 });
 scene.audio.push({src:'dub_'+id,voice:true})
}
// Deliberate silence at the step and during the wind-down. The last tick has no speech over it.
window.ClosingRoll=(()=>{
 const roles=['A game by','Written and directed by','The War of Severance','The people of Larkwell','Venn and the bell keeper','Sable’s survey','Pip and the night post','Morrow and the lanterns','Orrik and the waterworks','Vesper and the choir','Noll’s lost property','Hush and the seven letters','World design','Towns and interiors','The walking post office','The postal lifts','Character design','Monster design','Pixel art direction','Cinematic direction','Storyboards','Camera and lighting','Voice direction','Dialogue editing','Music direction','Sound design','Battle system','Companions and quests','The Preservation Machine','Animation programming','Tools and engineering','The Morning Shift','Produced by'];
 return (c,im,t,reduced)=>{
  const {type,keys,banner,paper,gold,mint,gradient}=MenuInk(c,im);
  c.save();c.fillStyle='#0b0921';c.fillRect(0,0,960,540);
  c.globalAlpha=.38;c.drawImage(im.war_crane,0,0,960,540);c.globalAlpha=1;
  gradient(0,0,960,540,[[0,'#07041cff'],[.26,'#110b24a8'],[.73,'#100623aa'],[1,'#070419ff']]);
  const offset=reduced?Math.min(5196,Math.floor(t/6.5)*284+260):Math.min(roles.length*142+510,t*43);
  const y=520-offset;
  banner('STILLWORLD',480,y,61,paper,800,.5);
  roles.forEach((role,i)=>{
    const py=y+149+i*142;if(py<-64||py>539)return;
    type(role,480,py,gold,.5,800,2);banner('Magnus VonRobotsson',480,py+51,39,paper,850,.5)
  });
  banner('The End',480,y+roles.length*142+258,65,paper,720,.5);
  gradient(0,0,960,540,[[0,'#080418ff'],[.18,'#08041800'],[.79,'#08041800'],[.91,'#080418ef'],[1,'#080418ff']]);
  keys([['A D','Album'],['E','Visit Larkwell'],['N','New Game +'],['X','Title']],493);
  c.restore()
 }
})();
