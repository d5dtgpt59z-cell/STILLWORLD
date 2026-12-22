'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),asset=n=>'stillworld/'+n+'.webp'+(n==='Venn'?'?portrait=2':'');
const features=[
['The missing town','Venn comes home to an empty valley. Trace a missing bell keeper across sixteen chapters of animated scenes, branching conversations and playable journeys. Revisit earlier chapters or stay for one last morning after the credits.',[['scene-city','Beneath the tide'],['scene-rail','Pip on the Drowned Line'],['postroad','The western road']]],
['Across the islands','Cross a changing seasonal map, sail from Rillport and call a walking landship. Fit a beacon, rest in the galley and explore four decks. In Chapter IX the same ship takes flight above a world that wraps around the horizon.',[['air','Above the islands'],['mount-moving','The walking landship'],['boat','The packet boat'],['galley','The galley'],['play-engine','The engine room'],['atlas','World atlas']]],
['Towns & dungeons','Follow side streets into shops and homes. Trade gear, take errands and check the journal for clues. Open shortcuts through connected dungeons, map both levels of a bridge and solve machinery puzzles to get a head start against guardians.',[['netloft','A repaired route in Lantern Reach'],['street-door','Town streets'],['nell-weapon','The shop counter'],['shortcut','A hidden shortcut'],['device','Dungeon machinery'],['explored','Local survey']]],
['Active time battles','Dodge roaming enemies or let them catch you. Study enemy counters in the bestiary, time a guard, swap ready fighters and pair allies for team moves. Each of the eight travelers has a distinct ultimate attack.',[['play-starIron','The Brass Sexton'],['guide','The field guide'],['lineup','Party formation'],['ultimate','Last Hammer']]],
['Training & summons','Reserves share XP up to level 50. Spend training points, compare equipment and hunt rare foes for special gear. Befriend pets, play with them, help them evolve and call one into battle. Two secret summons await explorers.',[['play-summon','A companion answers'],['training','Skill training'],['equipment','Equipment']]],
['Personal quests','Lead each traveler through a personal puzzle and boss encounter. Earn a signature weapon and a permanent skill upgrade. Your answers change later conversations. Replay the ending from the quest menu.',[['talk','On the post road'],['quests','Eight personal quests'],['weapon','Signature weapons']]],
['The Underworld','From Chapter XII, take a postal lift to ten optional locations. Ring for the last train at Platform Seven, follow a clue into the Singing Caves and face the Hollow King for a permanent relic. Your choices echo in the credits.',[['play-rail','Platform Seven'],['play-vault','Meridian Vault'],['ring_glass','A hidden trial']]],
['New Game +','Finish the playable epilogue and press N at the credits. A separate save keeps your completed journey safe. Recover your signature upgrades as travelers rejoin. Secret summons return when companions unlock.',[['play-sky','The observation deck'],['scene-rail','The postal lifts']]]
];
const party=[
['Venn','Last seen on the ridge','His father rings the bell in Larkwell. When the town vanishes, Venn goes looking for the man who should have been in the tower.','The Short Handle','Millwright’s Fist','Anvil'],
['Sable','Cartographer','The orchard is still standing. Sable can see the trees. But on her map the orchard has already vanished, and she can see which road goes next.','The Shore in Pencil','True North','Landfall'],
['Pip','Clockwork courier','Pip tried to deliver a letter this morning. The front step disappeared under his foot. He still has the letter.','One Stamp Short','Penny Black','Postpaid'],
['Morrow','Underbough','Morrow remembers the family names painted on a set of plates. In Wick Orchard, a lamp and an old memory are waiting.','The Blank Lamp','Heartwood','Kindle'],
['Orrik','Mechanic','Orrik knows the sound of the seven pipes at the flooded station. At the Old Pump House, there’s unfinished business at the workbench.','A Place at the Bench','Twin Ratchet','Twin Pawl'],
['Vesper','West Choir','A gap in a recording sends Vesper back to the choir. In battle, pair Vesper with Hush to turn an enemy’s own attack against it.','The Missing Rest','Hushstring','Cadence'],
['Noll','Salvager','Buttons, keys and a thimble travel inside Noll. A handful of scrap can hurt an enemy and help a wounded friend in the same turn.','Property of Nobody','Anchor Button','All Hands'],
['Hush','Night clerk','An empty coat tips a hat. A gloved hand picks up a pencil. Pip would know that handwriting anywhere.','In My Own Hand','Freehand','Ink Echo']
];
const posters=[['','The mail didn’t vanish'],['-Last-Train','Seven tickets. Eight coats.'],['-Wings','Grow wings!'],['-Six','The last bell'],['-Party','Seven missing. One mailman.'],['-Hush','Hush speaks in ink.']].map(([key,name])=>['STILLWORLD-Back-Cover'+key+'.jpg',name]);
let section=0,slide=0,list=[],index=0,resume=false;
function selectFeature(i){
 section=i;
 all('#tabs > button').forEach((b,j)=>{b.setAttribute('aria-expanded',i===j);b.nextElementSibling.hidden=i!==j});
 showShot(0)
}
function showShot(i){
 const images=features[section][2];slide=(i+images.length)%images.length;
 const [pic,caption]=images[slide];$('#shot').src=asset(pic);$('#shot').alt=caption;$('#shotname').textContent=caption+'  ·  '+(slide+1)+' / '+images.length
}
features.forEach(([title,copy],i)=>{
 const b=document.createElement('button'),p=document.createElement('p');
 b.innerHTML='<small>0'+(i+1)+'</small>'+title;p.textContent=copy;p.id='feature'+i;b.setAttribute('aria-controls',p.id);
 b.onclick=()=>{selectFeature(i);if(innerWidth<=760){p.after($('.show'));b.scrollIntoView({block:'start'})}};$('#tabs').append(b,p)
});
selectFeature(0);
$('.show .prev').onclick=()=>showShot(slide-1);$('.show .next').onclick=()=>showShot(slide+1);
$('.screen').onclick=()=>openImages(features[section][2].map(([pic,name])=>[asset(pic),name]),slide);
party.forEach(([name,tag,story,quest,weapon,skill],i)=>{
 const b=document.createElement('button');b.innerHTML='<img alt="" src="'+asset(name)+'">'+name;
 b.onclick=()=>{all('#crew button').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',t===b)});$('#portrait').src=asset(name);$('#portrait').alt=name;$('#bio').innerHTML='<label>'+tag+'</label><h3>'+name+'</h3><p>'+story+'</p><dl><dt>Personal quest</dt><dd>'+quest+'</dd><dt>Weapon</dt><dd>'+weapon+'</dd><dt>Skill</dt><dd>'+skill+'</dd></dl>'};$('#crew').append(b)
});
$('#crew button').click();
posters.forEach(([src,name],i)=>{const b=document.createElement('button');b.innerHTML='<img loading="lazy" width="880" height="1362" style="height:auto" src="'+src+'" alt="'+name+'">';b.onclick=()=>openImages(posters,i);$('#posters').append(b)});
const viewer=$('#viewer'),sound=$('#sound'),music=$('#music');
function frame(i){
 index=(i+list.length)%list.length;
 $('#media').innerHTML='<img src="'+list[index][0]+'" alt="'+list[index][1]+'">';$('.controls span').textContent=list[index][1]
}
function openImages(images,i){list=images;frame(i);$('.controls').hidden=false;viewer.showModal()}
$('.controls .prev').onclick=()=>frame(index-1);$('.controls .next').onclick=()=>frame(index+1);
viewer.onkeydown=e=>{if(!list.length)return;if(e.key==='ArrowRight')frame(index+1);if(e.key==='ArrowLeft')frame(index-1)};
$('.close').onclick=()=>viewer.close();viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{$('#media').replaceChildren();list=[];if(resume)sound.play().catch(()=>{});resume=false};
$('.trailer').onclick=()=>film('trailer');
all('[data-clip]').forEach(b=>b.onclick=()=>film(b.dataset.clip));
function film(file){
 resume=!sound.paused;sound.pause();$('.controls').hidden=true;
 $('#media').innerHTML='<video controls playsinline preload="metadata" src="stillworld/'+file+'.mp4">'+(file==='trailer'?'<track kind="captions" srclang="en" label="English" src="stillworld/captions.vtt">':'')+'</video>';
 viewer.showModal();$('#media video').play().catch(()=>{})
};
sound.volume=.32;music.onclick=()=>sound.paused?sound.play().catch(()=>{}):sound.pause();
sound.onplay=sound.onpause=()=>{music.setAttribute('aria-pressed',!sound.paused);music.setAttribute('aria-label',sound.paused?'Play music':'Pause music');$('#music span').textContent=sound.paused?'Sound off':'Sound on'};
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open);$('#menu').textContent=open?'×':'☰'}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
const links=all('nav a');function track(){
 $('header').classList.toggle('scrolled',scrollY>40);
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=150).pop();links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',track,{passive:true});track();
for(let i=0;i<34;i++){let sp=document.createElement('i');sp.style.cssText='left:'+Math.random()*96+'%;top:'+(32+Math.random()*70)+'%;animation-delay:-'+Math.random()*10+'s';$('.embers').append(sp)}
const phone=matchMedia('(max-width:760px)');
function alignShot(){
 if(phone.matches)all('#tabs > p')[section].after($('.show'));
 else $('.feature').append($('.show'))
}
alignShot();phone.addEventListener('change',alignShot);

const plates=[["harbor", "The first delivery"], ["giant", "Bell Bridge"], ["ascent", "When the road runs out"], ["oldroad", "The road to Larkwell"], ["print-key", "Seven letters"], ["print-Six", "The broken bell"], ["print-Party", "Eight travelers"], ["print-Wings", "Sable and Pip"], ["print-Hush", "The night clerk"], ["print-Last-Train", "Platform Seven"], ["war-frontline", "The War of Severance"], ["war-engine", "The Preservation Machine"], ["war-allclear", "The all clear"]];
all('[data-print]').forEach(b=>b.onclick=()=>openImages(plates.map(([src,name])=>[asset(src),name]),plates.findIndex(([key])=>key===b.dataset.print)));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=all('.spread,.folio');
let pending=false;
function shift(){
 pending=false;
 for(const section of scenes){
  const r=section.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)continue;
  const amount=(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height);
  section.style.setProperty('--drift',motion.matches?'0px':Math.round(-amount*64)+'px')
 }
}
function requestShift(){if(!pending){pending=true;requestAnimationFrame(shift)}}
addEventListener('scroll',requestShift,{passive:true});addEventListener('resize',requestShift);
motion.addEventListener('change',requestShift);shift();

// The film loads only on request. Preserve the page score on dismissal.
const premiere=$('#premiere'),movie=$('#flight'),startFilm=$('#startFilm');
let idleTimer,restoreAudio=false;
function icons(){
 premiere.classList.add('showTools');
 clearTimeout(idleTimer);
 idleTimer=setTimeout(()=>premiere.classList.remove('showTools'),1550);
}
function playFlight(){
 movie.play().catch(()=>{if(premiere.open)icons()})
}
function toggleFlight(){
 if(movie.paused)playFlight();else movie.pause()
}
startFilm.onclick=()=>{
 restoreAudio=!sound.paused;sound.pause();
 premiere.showModal();movie.focus({preventScroll:true});
 if(!movie.getAttribute('src'))movie.src='stillworld/harbor-flight.mp4';
 else movie.currentTime=0;
 playFlight()
};
premiere.onclose=()=>{
 clearTimeout(idleTimer);movie.pause();premiere.classList.remove('showTools');
 if(restoreAudio)sound.play().catch(()=>{});
 restoreAudio=false
};
premiere.onpointermove=icons;
premiere.onkeydown=e=>{
 if(e.key==='Tab')icons();
 if(e.target===movie&&[' ','Enter'].includes(e.key)){e.preventDefault();toggleFlight()}
};
movie.onclick=toggleFlight;movie.onended=()=>premiere.close();
movie.onplaying=()=>premiere.classList.remove('showTools');
$('#leaveFilm').onclick=()=>premiere.close();
$('#resumeFilm').onclick=playFlight;
movie.onerror=()=>{if(premiere.open){premiere.close();window.location.href='stillworld/harbor-flight.mp4'}};
