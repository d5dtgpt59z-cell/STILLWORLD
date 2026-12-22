// Keep the four existing page numbers stable for the map, notes, party and guide.
const pages=['home','map','notes','party','guide','settings','controls','title'];
const pauseView=PauseScreen(c,im);
let selectedPage='resume',option=0,backToMenu=false;
function canTrain(){return stage!=='title'&&!film&&!flags.broken&&(flags.joined||growth.harbor)}
function menuItems(){
 const items=['resume'];
 if(stage!=='title'&&!film){
   if(canTrain())items.push('party');
   items.push('notes','map');
   if(sightings().length)items.push('guide')
 }
 items.push('settings','controls');
 if(stage!=='title')items.push('title');
 return items
}
function pauseState(){
 return {page:pages[tab],selected:selectedPage,items:menuItems(),option}
}
function fieldNotes(){
 return scene?.notes?.()||[
   [stage==='ridge'?'':'Larkwell','A blue door on Mill Lane. The tower ran seven minutes fast.'],
   [flags.boats?'Mail skiff':'','A broken claim ticket for the east arch.'],
   [tide.heard?'Last ferry':'','5:53 by the harbor clock. Six strokes, then a small tap.'],
   [flags.joined?'Night delivery':'',flags.taken?'Venn has the letter.':'Pip has the letter.'],
   [flags.pouch?'Copper wire':'','Two knocks to call Dad home. One means another minute.'],
   [flags.wheel?'Brake':'','Forge, cart, mill. A tag at each station gives its signal.'],
   [flags.fights?'Road victories':'',String(flags.fights||0)+'    '+['Veilcap','Pallbear','Glass Ray'].filter((_,i)=>flags['met_'+['parasol','coffin','ray'][i]]).join('   ·   ')]
 ].filter(r=>r[0])
}
function travelingParty(d){
 const party=BellBattle.rules.party;
 // Before their introductions, the save already contains Sable and Pip's stats.
 const solo=stage==='ridge'&&['ridge','race','listen','gone','stranger','reply'].includes(d.id);
 const ids=d.heroes?d.heroes.map(id=>party.findIndex(([name])=>name.toLowerCase()===id)):
   flags.broken?[2]:solo?[0]:!flags.joined?[0,1]:TrailGrowth.active(growth);
 return ids.map((i,slot)=>{
   const [name,hp]=party[i],maxHP=d.maxHP?.[slot]??(hp+TrailGrowth.stats(growth,i).hp);
   return {name,maxHP,hp:d.party?.[slot]??maxHP}
 })
}
function journal(){
 if(tab===4){fieldGuide.draw();return}
 if(tab===3){teamBook.draw(growth);return}
 const d=current()?.state?.()||{},chapter=voyage()||(stage==='bough'?2:1);
 const title=stage==='title',playing=!title&&!film;
 const place=scene?.place?.()||places[route.indexOf(stage)];
 const battle=!!d.heroes?.length;
 const lv=TrailGrowth.level(growth.xp);
 pauseView.draw({...pauseState(),title,film,chapter,chapterTitle:chapter===1?places[0]:places[chapter+12],
    location:battle?d.names.join(' & '):place,objective:goal(),party:playing?travelingParty(d):[],
    battle,tonics:d.tonics,level:lv,xp:growth.xp,threshold:TrailGrowth.thresholds[lv],coins:growth.coins,
    elapsed,storeWorks,broken:flags.broken,notes:tab===2?fieldNotes():null,
    timing,mute,zoom,fullscreen:!!document.fullscreenElement,reduced:media.matches})
}

