// Exposure sheets. Times are local frames at 24 fps. The chapter host owns
// subtitles, pause, skip, camera projection, audio context and accessibility.
(()=>{
 const {base,light,move:m,dust,wash,flash,mechanism,fall}=RoadNegative;
 const {fog,steam,lamp,performer,prop,rope,bell}=HomeRig;
 const glow=[[0,.15],[26,.46],[31,.27],[54,.42],[75,.2]];
 const leaf=()=>fall([[0,100,85,-25,116,338,-14,190,.48,74],[19,97,534,-8,-88,350,35,145,.32,70]]);
 const dial=(minute=0)=>{
   const glass=mechanism(6,minute);
   if(minute)glass[3].rotation=[[0,-90],[10,-84],[17,-78],[23,-72],[30,-66],[37,-60],[43,-54],[50,-48]];
   return {x:320,y:166,scale:.82,children:glass}
 };
 const cut=(name,n,objects=[],dx=0)=>({id:name,frames:n,camera:{x:m(-dx,dx,n-1)},layers:[
   {src:name.startsWith('/')?'plates/lift-'+name.slice(1)+'.png':'home_'+name,x:-22,y:-13,width:684,height:386,depth:.62},
   ...objects.flat(4),dust(n,.47,1.5)]});
 const clerk=(x,cel)=>({src:'home_salute',sheet:{width:384,height:512,columns:4},width:372,height:496,x,y:-46,cel,depth:1.2});
 const dim=wash('#090612',.43),black=wash('#070513',[[0,0],[48,0],[78,1]]);
 const confess=(bg,who,text,n=87)=>cut(bg,n,[dim,performer(who,n,text),fog(n,283)]);
 // Cut from a recollection to the same valley. Keep the original
 // voice timings and the length of the approach intact.
 const at=Reels.ridge.shots.findIndex(s=>s.id==='The missing streets');
 const old=Reels.ridge.shots[at];
 Reels.ridge.shots.splice(at,1,{...old,frames:old.frames-84},
   cut('village',26,[leaf()]),cut('vanished',58,[fog(58,220)]));
 const reel=(id,title,shots,captions=[])=>{
   shots.forEach((s,i)=>s.id=title+' / '+(i+1));
   Reels['home_'+id]={...base,title,registration:4096,shots,captions,audio:[]}
 };
 reel('kettle','The tune in the kitchen',[
   cut('village',64,[leaf()],-29),cut('mother',102,[steam(330,-28,98),light(91,144,1.5,glow)]),cut('childface',79,[leaf()],13)
 ],[[8,58,'Venn','Before the war.'],[70,157,'Mum','There. Your turn.'],[169,237,'Venn','It stops before I know how it goes.']]);
 reel('tower','The seven minutes',[cut('dad',96,[light(485,56,1.5,glow)],16),cut('village',82,[dim,dial(7)])],
 [[3,92,'Dad','From here to the ferry, at a run.'],[98,177,'Venn','What if Mrs. Fenn walks?']]);
 reel('boots','A letter for later',[cut('boots',95,[leaf()],19),cut('childface',68,[], -14),cut('wages',104,[fog(93,214)])],
 [[3,91,'Dad','Write it down. Paper waits.'],[100,158,'Venn','For how long?'],[171,257,'Venn','Years later, I still owed him an answer.']]);
 const spill=()=>cut('apples',49,[light(102,218,1,glow),
   {src:'home_fruit',px:17,py:17,x:m(236,-42,48,'linear'),
    y:[[0,143],[17,298,'in'],[25,253,'out'],[33,307,'in'],[39,285,'out'],[47,311,'in']],rotation:m(0,-268,48,'linear'),scale:1.12}],13);
 reel('apple','On the coast road',[spill(),spill(),cut('wave',100,[lamp(66,-61,.54)]),cut('chart',84,[leaf(),black],16)],
 [[54,95,'Sable','Again.'],[103,190,'Venn','There’s a boy in the orchard house.'],[201,274,'Sable','Keep looking at him.']]);
 reel('letter','Undelivered',[cut('wages',86,[fog(85,188)],19),confess('wages','Venn','I put it through the door and ran.')],
 [[4,83,'Venn','My last pay packet.'],[90,169,'Venn','I put it through the door and ran.']]);
 reel('hush','The night clerk',[cut('platform',79,[fog(79,156),steam(464,14,79)],-25),cut('hand',72,[light(355,171,1.2,glow)]),cut('/rail',51,[fog(50)])],
 [[81,147,'In pencil','Don’t close the line.']]);
 reel('abbey','The first shelter',[cut('war',115,[fog(102,227),flash(104,88,2,[[0,0],[22,0],[24,.82],[43,0]])],26),cut('/city',94,[rope(75,-50,1.1),rope(534,-70,1.3)]),cut('wave',85,[black])],
 [[7,105,'School register','The last class went down in the mail lift.'],[120,200,'A recording','Keep counting. We can still hear you.'],[215,279,'A recording','Stay where you are. You’re safe.']]);
 reel('drawer','Returned unopened',[cut('hand',98,[lamp(573,-72,.67)],23),cut('/rail',87,[dim,clerk(96,[[0,0],[37,1]]),fog(86,252)])],
 [[8,92,'Pip','The same hand on every one.'],[104,175,'Pip','These go back to the war.']]);
 reel('soup','Just for tonight',[cut('village',91,[leaf()],-28),cut('boots',80,[light(260,87,2,glow)]),cut('soup',130,[steam(234,60,109),steam(449,45,119)],18)],
 [[13,86,'Venn','Mrs. Fenn still has her stall.'],[97,163,'Dad','You wore the heels clean through.'],[184,281,'Dad','Tomorrow we’ll get you a new pair.']]);
 reel('rupture','Six everywhere',[cut('soup',66,[steam(141,81,65)]),cut('village',60,[dial()]),cut('/vault',58,[bell(320,-29,.86),flash(319,192,2,glow)]),cut('collapse',101,[fog(98,172)],28),cut('sea',107,[steam(390,150,101)],-23),cut('chart',72,[leaf()]),cut('collapse',83,[black])],
 [[72,121,'Sable','Six.'],[134,182,'The Archive','Shelter extended.'],[199,275,'Vesper','I can hear the sea moving.'],[302,383,'Pip','Where’s the other end of the bridge?'],[399,458,'Sable','The coast is coming apart.']]);
 reel('alone','No answer',[cut('sea',87,[fog(87)],24),cut('alone',125,[fog(121,243)]),confess('alone','Pip','I’ve got the bag. Anyone?',92)],
 [[227,299,'Pip','I’ve got the bag. Anyone?']]);
 reel('latch','A signature',[cut('boots',83,[light(147,182,1.8,glow)]),confess('boots','Venn','Can you hold it still for me?'),confess('hand','Pip','Take your time.')],
 [[87,166,'Venn','Can you hold it still for me?'],[175,250,'Pip','Take your time.']]);
 reel('chart','The missing street',[cut('chart',90,[leaf()],-22),cut('sea',81,[fog(81,199)],18)],
 [[3,87,'Sable','I was paid by the clean sheet.'],[96,164,'Sable','It takes an instant to erase a street.']]);
 reel('orrik','Certified safe',[cut('orrik',121,[steam(452,99,107)],26),cut('/field',94,[lamp(388,-86,.74)])],
 [[8,111,'Orrik','He used to tap the gauge with his wedding ring.'],[129,210,'Orrik','I still listen for it.']]);
 reel('noll','The spare key',[cut('/rail',65,[prop(1,m(224,330,58),m(300,162,58),.51,{rotation:m(-38,9,58)})]),cut('noll',119,[light(357,224,1,glow)],16)],
 [[70,179,'Noll','Her hand closed round it before she woke.']]);
 reel('sign','Here',[cut('hand',75,[light(251,184,1.4,glow)]),cut('hat',105,[fog(95,231)],-18),cut('pair',104,[light(319,155,1.1,glow)]),cut('/galley',89,[dim,clerk(127,[[0,2],[32,3],[68,2]]),lamp(565,-75,.72)])],
 [[94,176,'Pip','You can leave it blank.'],[194,278,'Pip','I’ll still keep your place.']]);
 reel('crew','Eight places',[cut('morrow',89,[leaf()]),cut('vesper',91,[flash(499,87,1.1,glow)]),cut('/galley',108,[steam(164,33,94),lamp(566,-28,.5)])],
 [[6,81,'Morrow','They’re asleep at last.'],[94,174,'Vesper','Leave the speaking tube open.'],[185,280,'Pip','I like hearing everybody downstairs.']]);
 reel('flight','The house takes wing',[cut('/galley',64,[lamp(98,-21,.6)]),cut('/sky',76,[fog(74,226)],23),cut('flight',136,[fog(132,270),light(496,51,2.2,glow)],-31)],
 [[8,61,'Orrik','Feet up.'],[151,264,'Pip','I can see the whole route from here.']]);
 reel('truth','Separate lines',[cut('/city',86,[rope(186,-50,1.14),rope(443,-35,1.08)]),cut('/glove',78,[prop(1,324,m(290,147,65),.53,{rotation:m(25,-12,68)})])]);
 reel('heart','Last instruction',[cut('war',102,[fog(99)],22),cut('/vault',100,[dim,dial(),light(318,168,2.5,glow)])],
 [[8,98,'The Archive','I opened once. The shells were still falling.'],[108,195,'The Archive','I learned to wait.']]);
 reel('silence','The wheels run down',[cut('/vault',89,[bell(319,-64,.78),black]),cut('/city',61,[fog(61,245)])]);
 reel('wait','On the step',[cut('wait',168,[light(448,119,1.1,[[0,.12],[90,.29],[167,.09]])])]);
 reel('morning','The first round',[cut('village',104,[leaf()],25),cut('pair',78,[lamp(86,-65,.55)])]);
})();
window.HomeCue={coastStop:'home_apple',bayArrival:'home_hush',pip:'home_letter',aPast:'home_abbey',cBelow:'home_drawer',tSoup:'home_soup',tTower:'home_rupture',tLost:'home_alone',rName:'home_latch',saltMap:'home_chart',deepLoss:'home_orrik',lNoll:'home_noll',nLast:'home_sign',oChart:'home_crew',mEntry:'home_heart',mWeight:'home_silence',mAnswer:'home_truth',mWait:'home_wait',mTalk:'home_wait',dReturn:'home_morning'};

// Text remains readable when the player skips the photography.
Object.assign(ChapterLines,{
coastWitness:`S0 Watch the woman at the bend. Red apples. One rolls into the ditch.
V4 She drops the basket twice. There’s only one apple in the ditch.
S0 Her boy was waving to us. I drew his house yesterday. Look. The ink’s gone right through the page.
V0 You can still see the little dents where you drew the windows.
S0 Keep hold of that corner. If it takes the bay I want proof someone lived there.`,
bayClerk:`S0 Who left this under the rope?
V0 There was a coat on the far landing. I thought somebody was in it.
S0 “Don’t close the line.” It’s written on the back of an old ticket.
V4 There’s a drop hanging off the brim of that hat. It hasn’t fallen yet.`,
firstPost:`V0 I came home once with a whole week’s pay. Nineteen years old. I’d counted it out on the ferry three times.
S0 What did you buy him?
V0 Got as far as the step. Put the envelope through the letter box.
S0 Was he in?
V4 I tell people I ran. Truth is, I stood on the loose board to see if he’d come.
S0 And?
V0 Then I stood on the other one.`,
pipChooses:`P0 My instructions say to send it back if the address is gone.
V0 Then you’ve done your job.
P0 He hasn’t read it. Come on. We’ll check the list together.`,
oldClerk:`P0 Look at the duty photographs. New bridge. Old bridge. No bridge at all. Same patch on the left cuff.
J0 I let the first boat go. It came back empty.
P0 So you held the others.
J0 I thought somebody would come and tell me when to stop.`,
chairs:`Y0 I found your note in those little boots. “Don’t mend them. I mean to grow.”
V1 How big did I get?
Y0 Come here. Stand against the door.
V0 You kept the pencil marks.
Y0 Turn around. You’ve grown another inch.`,
bags:`P0 If anybody can hear me, I’ve got the bag.
P4 I think I let somebody’s hand go to keep it.
P0 I’m going to call the names now. You can answer any time.`,
forwarding:`P0 There’s a little arrow. Where to try next if nobody answers.
P0 One, two... Six arrows. Last one just says “Hush, night office.”
P0 You could’ve asked me. I’m good at finding people.`,
sableMargin:`S0 I copied that sheet for the pilots. There was still a little mark for a settlement in the margin.
V0 Did you put it on yours?
S0 I asked for a boat to check it. They said I could have one in spring.
P0 What did you do?
S0 Sent mine to press without the mark. When the relief boats went past, that was my name in the corner.
V0 Have you still got the plate?
S0 Yes. And I can tell you exactly what a boat would have cost me out of my own pocket.`,
seedlings:`M0 I kept pulling those shoots out. They were coming up through the names.
P0 That one’s got a ribbon on it.
M0 The children tied it there. They want to see how tall it’ll be next year.
M0 I think we’ll let it grow.`,
brother:`C0 If I sign again it’ll be in the square, where the families can see me do it.
S0 Would you like me beside you?
C0 Yes. And bring both readings.`,
listenFirst:`A0 For years I played over it. A little louder and I could sleep.
P0 Do you want me to take the tube?
A0 Stay here. When I have to put it down, you listen.`,
emptyHands:`G0 I gave the last key back. I don’t have anything else they need.
P0 Good. I’ve been saving you the window seat.
G0 All the way?
P0 All the way.`,
ownPlace:`P0 Six little arrows telling me where to try next. Nothing after yours.
J0 Night office is a place of work. Forwarding address left blank.
P0 I know a house with a blue door.
J0 Who takes the next request if I go there?
P0 We take turns.
J0 You have a round.
P0 I do. Now you’re going to have to wait for me at the window.`,
care:`V0 Pass me the bag.
P0 I can carry it.
V0 I know. I want to know what you do with your hands when you’re walking.
P1 Oh. I think I used to swing them.`
});
const beforeHome={coastStop:'coastWitness',bayArrival:'bayClerk',pip:'firstPost',nLast:'ownPlace'};
const afterHome={pip:'pipChooses',cBelow:'oldClerk',tSoup:'chairs',tLost:'bags',tLetters:'forwarding',saltMap:'sableMargin',leafHome:'seedlings',deepLoss:'brother',deepBelow:'listenFirst',lNoll:'emptyHands',oChart:'care'};
window.HomeExpand=k=>[beforeHome[k],k,afterHome[k]].filter(Boolean);
for(const [key,intro] of Object.entries(beforeHome)){HomeCue[intro]=HomeCue[key];delete HomeCue[key]}

// Isolate one of the basket apples for a repeatable foreground bounce.
window.HomeProps=im=>{
 const c=document.createElement('canvas');c.width=c.height=34;
 const g=c.getContext('2d');g.beginPath();g.arc(17,17,16,0,2*Math.PI);g.clip();
 g.drawImage(im.home_apples,239,206,34,34,0,0,34,34);im.home_fruit=c
};
