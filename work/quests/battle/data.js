// The eight personal trials are independent of the chapter guardians.
// Their names, colors and tactics are shared by the field, ATB and guide.
const signatures=[
 {name:'Anvil',detail:'Counter refills 30% of Venn’s gauge when he strikes back.',tint:'#ff984c'},
 {name:'Landfall',detail:'Survey also drains 30% of the target’s gauge.',tint:'#abf7ff'},
 {name:'Postpaid',detail:'Redirect heals every standing ally for 24 HP on return.',tint:'#ffbf60'},
 {name:'Kindle',detail:'Split also wards each standing ally for at least 24 HP.',tint:'#9ff280'},
 {name:'Twin Pawl',detail:'Construct fires a shot now and stores two more.',tint:'#78edff'},
 {name:'Cadence',detail:'Attune also fills each ally’s time gauge by 16%.',tint:'#f6adff'},
 {name:'All Hands',detail:'Refit also heals the other standing allies for 32 HP.',tint:'#56ffbf'},
 {name:'Ink Echo',detail:'Mimic repeats the copied strike at half power.',tint:'#bebaff'}
];
const quests={
 vow0:{name:'Milljaw',hp:1580,chapter:9,arena:'works',place:'West Mill',base:'slag',tint:'#ff994b',dye:'#ad3221',
   pattern:[['mallet',0],['sawdust',-1],['mallet',2],['mallet',0],['sawdust',-1],['mallet',1]],
   phases:['The teeth catch'],tip:'Counter the hammer. Blocking Mallet exposes Milljaw for three hits.',
   note:'The teeth bear two sets of file marks. Somebody had to stand on a box to make the lower ones.',
   loss:'Guard Mallet with the named traveler.\nVenn’s Counter opens the same gap.',
   line:'Dad let me cut the first tooth.\nThere. The crooked one.'},
 vow1:{name:'White Squall',hp:1660,chapter:9,arena:'pilgrim',place:'Chalk Head',base:'leviathan',tint:'#b2f4ff',dye:'#8bacd5',
   pattern:[['crosswind',1],['whiteout',-1],['crosswind',0],['whiteout',-1],['crosswind',2]],
   phases:['The coast disappears'],tip:'Survey the squall. Each strike on an exposed point drains 12% of its gauge.',
   note:'My first line crossed the breakers. The pilots penciled in a second one just below it.',
   loss:'Survey, then strike the exposed point.\nEach hit pushes back the wind.',
   line:'Give me the pencil, please.\nI can see the whole inlet now.'},
 vow2:{name:'Dead Weight',hp:1720,chapter:9,arena:'office',place:'Parcel Loft',base:'postmaster',tint:'#f7d678',dye:'#677648',
   pattern:[['tariff',1],['tariff',0],['mailbag',-1],['tariff',2],['mailbag',-1]],
   phases:['Postage owing'],tip:'Redirect Tariff. A successful return advances every charging gauge by 25%.',
   note:'A penny due on a card weighing less than a feather. It takes both of us to lift the bag.',
   loss:'Pip can return Tariff to give the party\na head start. Guard the falling bags.',
   line:'I could have sworn I paid for that.\nWell. Most of it.'},
 vow3:{name:'Wick Eater',hp:1740,chapter:10,arena:'groveFloor',place:'Wick Orchard',base:'briar',tint:'#f5a6ff',dye:'#84307b',
   pattern:[['wick',2],['embers',-1],['wick',1],['wick',0],['embers',-1],['wick',0]],
   phases:['The lamps go dark'],tip:'A clean Wick Bite steals 60 HP. Use Split to stop it and expose the stag.',
   note:'The old keeper kept one lamp above his own door. He used to let the smallest moths sleep in it.',
   loss:'Guard Wick Bite to stop the healing.\nMorrow’s double can expose the stag.',
   line:'There’s oil enough for one more.'},
 vow4:{name:'Backlash',hp:1810,chapter:11,arena:'tideWorks',place:'Old Pump House',base:'diver',tint:'#98ffd4',dye:'#00866c',
   pattern:[['kickback',1],['bleed',-1],['kickback',2],['bleed',-1],['kickback',0]],
   phases:['The pump skips'],tip:'Each crab shot takes 20% off the pump’s gauge. Guard Kickback to stop its head start.',
   note:'Two wrenches fit the pump. One has the initials O.B. in a careful hand. The other has a row of ducks.',
   loss:'Construct, then attack to fire a shot.\nGuard Kickback or it gains time.',
   line:'There. We always tightened that one\na quarter turn past the mark.'},
 vow5:{name:'Undertone',hp:1870,chapter:11,arena:'organHall',place:'West Choir',base:'warden',tint:'#cdabff',dye:'#503391',
   pattern:[['overtone',-1],['bass',0],['overtone',-1],['bass',1],['bass',2],['overtone',-1]],
   phases:['The pipes answer'],tip:'Attune exposes Undertone for two hits. Guard Overtone to keep your gauge.',
   note:'The organist scratched a tiny rest into the wood. It sits just where a singer would draw breath.',
   loss:'Vesper can slow and expose Undertone\nwith Attune. Guard the high notes.',
   line:'Let the sound die away.\nI want to hear what comes after.'},
 vow6:{name:'Keel Collector',hp:1920,chapter:12,arena:'drydock',place:'Tide Store',base:'coffin',tint:'#65f6e2',dye:'#144c85',
   pattern:[['washout',-1],['dredge',0],['dredge',0],['washout',-1],['dredge',0]],
   phases:['The tide comes in'],tip:'Dredge aims at the weakest traveler. A successful repair with Refit exposes the keel.',
   note:'A hook for a hat, a hook for a belt, a hook for a sleeve. Where do you hang the person who wore them?',
   loss:'Watch who the hook names. Repair\nan ally with Refit to expose the keel.',
   line:'Look at the hem. I sewed that myself.\nTwice, by the look of it.'},
 vow7:{name:'The Facsimile',hp:2010,chapter:13,arena:'indexHall',place:'Carbon Room',base:'bailiff',tint:'#b4c7ff',dye:'#5b5480',
   pattern:[['blot',0],['copies',-1],['blot',2],['copies',-1],['blot',1],['blot',0]],
   phases:['The ink runs'],tip:'Mimic an enemy strike to expose the copy for three hits. Guard while you wait.',
   note:'Two copies, letter for letter, down to the tea stain. Only the signature runs beyond the line.',
   loss:'Guard the first strike. Use Mimic\nafterward to expose the copy.',
   line:'Hush draws a line through the copy.\nThere is room underneath.'}
};
const trialMoves={
 mallet:['Mallet',97,4.88,'Guard, Counter, Split or Redirect this single blow. Blocking the hammer leaves three exposed hits, including any return strike.'],
 sawdust:['Sawdust',33,5.45,'The mill scatters chips over everyone. Guard, then watch for the Mallet.'],
 crosswind:['Crosswind',89,4.55,'A single gust. Survey first. Each hit that spends an exposure also drains 12% from the squall’s time gauge.'],
 whiteout:['Whiteout',34,5.18,'The spray reaches everyone. Guard the wave, then strike the marks Sable drew.'],
 tariff:['Tariff',91,5.02,'Pip can return this demand with Redirect. Each charging traveler gains 25% of a gauge on return, even during a relay.'],
 mailbag:['Bag Drop',32,5.24,'The whole rack comes down. Guard the bags, then set Redirect for the next single attack.'],
 wick:['Wick Bite',94,4.86,'An unguarded bite restores up to 60 HP to the stag. Use Split to expose it for two hits, including the double’s return.'],
 embers:['Cold Embers',34,5.41,'A rain of spent wicks reaches everyone. Use Guard. Reserve Split for the next bite if you can.'],
 kickback:['Kickback',103,4.99,'A clean blow advances the pump’s next gauge by 30%. Guard, or wind Orrik’s crab. Each shot drains 20% from the pump.'],
 bleed:['Relief Valve',37,5.28,'Steam hits everyone. Guard to soften the blow. Use Attack or Survey to trigger a charged crab shot.'],
 overtone:['Overtone',36,5.24,'All unguarded travelers lose 15% of a partial gauge. Attune can answer by slowing the pipes and exposing them for two hits.'],
 bass:['Low C',106,4.95,'One deep note strikes the named traveler. Defend or return it. Attune opens two hits on the pipes.'],
 dredge:['Dredge',110,5.36,'The hook picks the lowest share of remaining HP when it rises. Guard with the named traveler. Refit exposes the keel if it heals an ally.'],
 washout:['Washout',37,5.25,'Brine spills over everyone. Refit after the wave to mend a companion and expose the keel for two hits.'],
 blot:['Ink Blot',119,5.23,'Guard the blot. Hush can copy its full force with Mimic, even after guarding. Copying the ink exposes the foe for three hits.'],
 copies:['Carbon Paper',40,5.46,'The copies rain over the party. Use Guard, then Mimic to expose the original for three hits.']
};
for(const [hero,g] of Object.values(quests).entries()){
  g.hero=hero;g.resume='Back to '+g.place+'.';g.placeWin=g.name+' yields.';
  g.win=[];g.win[hero]=g.line;
}
const champions={...guardians,...quests};
Object.assign(guardianMoves,trialMoves);
