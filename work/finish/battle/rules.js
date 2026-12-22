// After the loss. One definition drives the forecast, guide and results.
// The last mechanism opens in thirds. All other guardians change at half HP.
const guardians={
 leviathan:{name:'Leviathan',hp:1590,arena:'saltmead',place:'Saltmead',tint:'#6ce6ff',
   pattern:[['tug',0],['breakers',-1],['tug',2],['tug',1],['breakers',-1],['tug',0]],
   phases:['The tide turns'],tip:'Guard Undertow to keep your time and expose Leviathan.',
   note:'The red line around its throat is the station bell rope. I can still hear the bell under the water.',
   placeWin:'The rope comes loose.',resume:'Back to Saltmead.',
   loss:'Guard Undertow to save your time.\nPip can turn it back with Redirect.',
   win:['You can stop pulling now, Pip.','I could see the old street under it.','I’ll get the knots out on the train.']},
 briar:{name:'Briar King',hp:1630,arena:'rootBridge',place:'The crossing',tint:'#acff93',
   pattern:[['sap',1],['seeds',-1],['sap',0],['seeds',-1],['sap',2]],
   phases:['The antlers bloom'],tip:'Guard Sap Draw. A clean hit restores the Briar King’s HP.',
   note:'Each antler carries a little lamp. Morrow knows which window every one came from.',
   placeWin:'A path opens in the roots.',resume:'Back to the crossing.',
   loss:'Guard Sap Draw to stop the healing.\nRedirect works too.',
   win:['There’s somebody on the other side.','Look. Two sets of footprints.','Are those lamps heavy?','Easy, old friend. Mind the little ones.']},
 diver:{name:'The Diver',hp:1800,arena:'soundingGallery',place:'Sounding gallery',tint:'#59f0dd',
   pattern:[['auger',0],['vent',-1],['auger',2],['vent',-1],['auger',1],['vent',-1]],
   phases:['The pump restarts'],tip:'Guard Steam Vent. The next three hits catch the Diver with its visor up.',
   note:'The needle climbs as the helmet fills. When the steam clears there is a second or two of air.',
   placeWin:'The gauge settles.',resume:'Back to the gallery.',
   loss:'Guard the steam. Save your strongest\nattacks for the open visor.',
   win:['We can hear each other again.','I can read the gauge from here.','My hat’s full of water.','Give that moss a minute.','The pipe’s clear. Listen.','It’s the same note on both sides.']},
 conductor:{name:'The Conductor',hp:1800,arena:'sidingLate',place:'The siding',tint:'#ffb165',
   pattern:[['express',0],['steam',-1],['express',2],['express',1],['steam',-1],['express',0]],
   phases:['The whistle blows'],tip:'Guard Express to stop the Conductor getting a head start.',
   note:'He turns the lamp green just before he moves. Noll says that used to be somebody else’s job.',
   placeWin:'The wheels slow to a stop.',resume:'Back to the siding.',
   loss:'An unguarded Express gives the train\na head start. Guard or turn it back.',
   win:['Can we get the doors open?','We’re still on the right line.','I think we missed our stop.','A fine place to put down roots.','I’d like a look at that brake.','That whistle’s a little sharp.','I’ve still got everybody’s tickets.']},
 bailiff:{name:'The Bailiff',hp:1920,arena:'scalesLate',place:'The scales',tint:'#f6a3ff',
   pattern:[['weigh',0],['appeal',-1],['weigh',0],['weigh',0],['appeal',-1]],
   phases:['The scales tip'],tip:'Judgment weighs the healthiest traveler. Guard to tip the scales for three hits.',
   note:'A request to stay and a request to leave weigh exactly the same. I tried it twice.',
   placeWin:'The scales balance.',resume:'Return to the petitions.',
   loss:'Judgment picks the traveler with the\nmost HP. Guard with the named target.',
   win:['All these names.','Can I borrow that pen?','I’ll sort them by street.','I know this hand.','Very fine work on those scales.','Even the feathers are numbered.','I’ll take the heavy end.','Hush sets the papers in order.']},
 sentinel:{name:'Door Sentinel',hp:2110,arena:'gateLate',place:'The threshold',tint:'#a7caff',
   pattern:[['deadbolt',0],['keyring',-1],['deadbolt',2],['deadbolt',1],['keyring',-1],['deadbolt',0]],
   phases:['The lock gives way'],tip:'Guard Deadbolt or turn it back. Either opens the lock for three hits.',
   note:'There are hundreds of keys on that ring, and a single thumb latch on the inside.',
   placeWin:'The door swings inward.',resume:'Return to the threshold.',
   loss:'Guard or turn back Deadbolt to open\nthe lock. Strike while it’s exposed.',
   win:['I can hear them on the stairs.','There’s a hinge on this side too.','No need to knock, then.','Let me prop that open.','The latch is warm.','Hear that? Footsteps.','Nobody gets locked in again.','Hush holds the door.']},
 archive:{name:'The Archive',hp:2580,arena:'measure',place:'The measure',tint:'#ffda8e',
   pattern:[['shelter',0],['roll',-1],['shelter',1],['shelter',2],['roll',-1]],
   phases:['The pages turn','The last minute'],tip:'Guard Shelter to expose the clock. It changes its rhythm twice.',
   note:'Every window has a light in it. From here I can make out a kitchen table and a pair of boots.',
   placeWin:'The last window opens.',resume:'Back to the stairs.',
   loss:'Guard the chimes. In the last minute,\nturn back Recall to open the clock.',
   win:['I’ll take the stairs.','I can see the road all the way home.','I can hear somebody coming.','There’s a draft under the door.','It’ll turn on its own now.','Listen to the space between the notes.','I’ll count them as they come through.','Hush steps aside.']}
};
const guardianMoves={
 tug:['Undertow',67,5.0,'Guard to save your gauge and expose Leviathan for two hits. An unguarded pull drains 35% of a partial gauge.'],
 breakers:['Whitecaps',23,5.6,'The crest reaches everyone. Guard the wave. Pip can only redirect the single pull that follows.'],
 sap:['Sap Draw',63,4.95,'An unguarded strike gives the stag 36 HP. Guard to stop the drain or use Redirect to send the blow back.'],
 seeds:['Seedfall',21,5.44,'The branches shake over everyone. Guard the falling seeds, then watch for Sap Draw.'],
 auger:['Deep Drill',75,5.24,'The drill aims at one traveler. Counter, Redirect or Guard before the bell of the helmet tips forward.'],
 vent:['Steam Vent',23,5.58,'Guard the steam. The Diver has to raise its visor afterward. Your next three hits do 50% more damage.'],
 express:['Express',60,5.18,'A clean hit fills 30% of the Conductor’s next gauge. Guard the named traveler to bring the train to a halt.'],
 steam:['Cinders',22,5.68,'Steam scatters hot cinders over the party. Guard to soften the hit. Express comes next.'],
 weigh:['Judgment',79,5.12,'The Bailiff chooses the traveler with the most HP when the scales move. Guard with that traveler to expose it for three hits.'],
 appeal:['Paper Rain',25,5.42,'A shower of petitions hits everyone. Guard, then read the next name on the scales.'],
 deadbolt:['Deadbolt',84,5.15,'Guard, Counter, Split or Redirect the key. The open lock exposes the Sentinel for three hits.'],
 keyring:['Key Ring',28,5.16,'The ring swings across the party. Guard to soften its blow. The key comes down on one traveler next.'],
 shelter:['Shelter',78,5.22,'Guard to expose the clock for two hits. This strike drains 35% of a partial time gauge if it lands cleanly.'],
 roll:['Chimes',25,5.35,'Guard the chimes. The clock exposes itself for two hits as the sound dies away. The final minute brings more frequent chimes.'],
 recall:['Recall',86,5.2,'In the last two phases, turn back Recall or guard the named target. The next three blows strike the open clock.']
};
const partyHits=new Set(['breakers','seeds','vent','steam','appeal','keyring','roll','refract','toll','night','refrain','spume','audit','edict','letters']);
for(const [key,[name,power,delay]] of Object.entries(guardianMoves))moves[key]=[name,power,delay];
for(const [id,{name,hp,pattern}] of Object.entries(guardians)){
  rooms[id]=[id];foes[id]={name,hp,pattern,initial:.11};
  if(id==='archive')foes[id].pattern=[...pattern,['recall',0]]
}
function phasePower(id,phase){return guardians[id]?[0,1,1.14,1.24][phase]:phase===2?1.22:1}
