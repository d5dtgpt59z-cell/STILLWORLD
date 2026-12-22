// Postal lifts share the survey bookmark. All story switches stay on the surface.
window.PostalDepths=function(api,context,leave,saved){
 const {c,im,keys}=api,{sin,cos,round:R,max,min,abs,floor}=Math;
 const ui=MenuInk(c,im), {type,gradient,gold,mint,paper}=ui;
 const flag=api.flag,chapter=context.chapter;
 const rooms={
  captain:['Captain’s cabin','Ship log','Return to mailroom','galley'],
  galley:['Galley','Share supper','captain','engine'],
  engine:['Walking engines','Examine the clutch','galley','sky'],
  sky:['Observation deck','Look through the glass','engine','captain'],
  field:['Severance Field','Read the memorial','Surface','rail'],
  rail:['Drowned Line   ·   Platform Seven','Ring for the last train','field','city'],
  city:['Lower Orison   ·   Nursery','Open the register','rail','vault'],
  vault:['Meridian Vault','Turn the eighth key','city','pit'],
  pit:['The Empty Foundry','Challenge the pit','vault','well'],
  well:['The Salt Cathedral','Speak to the diver','pit','nest'],
  nest:['The Hollow Mile','Lift the fallen beam','well','camp'],
  grotto:['The Singing Caves','Tune the shell','rail','ruins'],
  ruins:['The abandoned tide colony','Search the empty house','grotto','city'],
  camp:['The last signal fire','Sit by the fire','nest','Surface'],
  loft:['Dead letter loft','Open the drum','galley','galley'],
  relay:['Return exchange','Send a signal','city','city']
 };
 const names=Object.keys(rooms),valid=k=>Object.hasOwn(rooms,k);
 let id=valid(saved.id)?saved.id:'field',x=min(902,max(58,+saved.x||480)),y=min(422,max(320,+saved.y||377)),time=0,dist=0,dir='N',moving=false;
 let film=null;
 const ship=()=>id==="loft"||names.indexOf(id)<4;
 const branch=()=>id==='rail'&&y<=334&&abs(x-480)<102;
 const hatch=()=>y<=338&&abs(x-670)<80&&(id==='city'||id==='galley'&&aboard(2)&&aboard(0));
 const tag=()=>hatch()?6:branch()?5:x<150?3:x>810?4:abs(x-480)<102?2:0;
 const dest=i=>i===6?(id==='city'?'relay':'loft'):i===5?'grotto':rooms[id][i-1],action=()=>tag()?(rooms[dest(tag())]?.[0]||dest(tag())):'';
 const state=()=>({id,x,y});
 function stop(){keys.clear();moving=false}
 function scene(lines,done){
   stop();
   const key=Object.keys(LiftLines).find(k=>LiftLines[k]===lines);
   if(key&&api.playFilm('lift_'+key,()=>{done?.();api.checkpoint()}))return;
   film={lines,index:0,t:0,done};api.fx('turn')
 }
 function next(){
   if(++film.index===film.lines.length){const f=film.done;film=null;f?.();api.checkpoint()}
   else{film.t=0;api.fx('turn')}
 }
 function story(mark,lines){scene(lines,()=>api.mark(mark))}
 function battle(k,s,n,text){
   if(flag(k))return api.localLine(n,text);
   api.choose(n+'   /   '+s,['Step back','Fight'],j=>{if(j)api.trial(k,s,n,text)})
 }
 // Second reading stations sit off the through path. No record gates a lift.
 const archive={
   field:['Field orders','SEVERANCE • LAST SHIFT','Shells have cut the stairs. Lower the children by mail lift. Send their names ahead on the green wire.'],
   rail:['Punch clock','PLATFORM SEVEN','Seven fares. One staff pass, unpunched. “Keep my hand on the pump until they ring three times.” The last mark trails off the card.'],
   city:['Nursery cylinder','LOWER ORISON','A woman counts beds. “One rope per house, love.” A splice clicks. Eight bells answer when a child pulls once.'],
   vault:['Green wire','MERIDIAN • WORK ORDER','Families supplied voices. Engineers built a shelter to keep one safe morning for the children until the shelling stopped.'],
   pit:['Foundry mould','NIGHT CASTING','Eight separate brass tongues were cast here. A single iron bar was welded across them while the metal was still warm.'],
   well:['Tide gauge','SALTMEAD • LOWER LANDING','A dry line is inked across the upper stair. Below it, thirty wet thumbprints press against the glass.'],
   nest:['Spare relay','REPAIR CREW','Someone carried a replacement switch a mile through the conduit. The beam fell six steps from the junction.'],
   grotto:['Salt recording','THIRD BELL','Two clear notes. Water strikes the microphone. The third comes back in a child’s voice, singing it for the woman at the pump.'],
   ruins:['Pencil plan','TIDE COLONY','“Archive crew, please keep his laugh. We can teach him the rest again.” A thumb has worn a hollow in the word “again.”'],
   camp:['Watch roster','RELIEF SHIFT','The last watchman listed every family still below. The next column is headed “Who will go back for them?”']
 };
 const shipStops={loft:'Release the catch',captain:'Check the bearings',galley:'Set another place',engine:'Tend the engines',sky:'Keep night watch'};
 const crew=api.crew(),aboard=i=>crew.includes(i);
 const pairs=[
   [1,3,[['Morrow','You’ve drawn roots under the table.'],['Sable','I’m keeping track of where everyone’s feet go. Yours used to be over there.'],['Morrow','Move your chair back. I’ll sit there again.']]],
   [4,6,[['Noll','You can put the wrench down.'],['Orrik','If I do, you’ll ask me what happened at Saltmead.'],['Noll','I was going to ask for the salt. We can talk after.']]],
   [5,7,[['Vesper','Hush has folded the place cards into boats.'],['Pip','There’s something written under mine.'],['In small letters','If you float away in the night, I’ll come and get you.']]],
   [0,1,[['Sable','You’ve cut the loaf into nine pieces.'],['Venn','It’s habit.'],['Sable','I know. I keep drawing his chair.']]],
   [0,2,[['Pip','I’ve worked out what I missed about washing up.'],['Venn','Wet feet?'],['Pip','Somebody drying.']]]
 ];
 const seat=()=>id!=='relay'&&!tag()&&abs(x-255)<86;
 const stopName=()=>shipStops[id]||archive[id][0];
 const night=()=>{const h=((api.age||0)+78)%180;return h<32||h>138};
 function supper(){
   const dinners={
     5:[[1,4],[['Orrik','I took the spare axle off your map table. We need it for the left leg.'],['Sable','I need it to get us there.'],['Orrik','...How steady are your hands?'],['Sable','Sit down. Hold this corner.']]],
     6:[[2,5],[['Pip','Do that bit again. The low bit.'],['Vesper','It’s a rest, Pip. Nobody plays.'],['Pip','I know. I can hear the legs keeping time.']]],
     7:[[0,6],[['Noll','I put all the tickets in the stove.'],['Venn','Those were the only record we had of who got on.'],['Noll','I kept the stubs. People shouldn’t have to pay twice to get home.']]],
     8:[[2],[['Pip','One for the pot. One for the road.'],['Pip','...'],['Pip','I still make enough for eight.']]],
     9:[[0,2],[['Venn','You kept the stove lit all that time?'],['Pip','I was angry with you.'],['Venn','I know.'],['Pip','I wanted you to come in so I could tell you.']]],
     11:[[1,3],[['Morrow','There’s a hole in your map.'],['Sable','I rubbed out your house. I thought you’d hate seeing it under the water.'],['Morrow','Lend me the pencil. I want you to see where the garden was.']]],
     10:[[1,2,3],[["Sable","We’ve enough rice for three. How do we count you?"],["Morrow","One. Although if there’s any of that brown bit stuck to the bottom..."],["Pip","That’s mine."],["Morrow","I see."],["Pip","Turn the pot over. Get a spoon. We’ll start at opposite ends."]]],
     12:[[4,5],[["Orrik","Caught you at it last night."],["Vesper","At what?"],["Orrik","With a rag in the bell of my horn."],["Vesper","You snore in the same key. It was joining in."],["Orrik","Did it help?"],["Vesper","Lovely sleep. Thank you."]]],
     13:[[4,6],[["Noll","Could you sit beside me tonight?"],["Orrik","I thought you were keeping that place."],["Noll","I was. It’s just that the table slopes. Everything rolls into me."],["Orrik","Pass the salt."],["Noll","You’ll have to tell me where it went in."]]],
     15:[[0,2,7],[["Hush","The ends of the loaf are reserved."],["Pip","Both of them?"],["Hush","One for the person on duty. One for the relief."],["Pip","We could eat them together."],["Hush","Who would mind the desk?"],["Venn","I would. Show me what to do."],["Hush","There’s a chair on this side. Pull it up."]]],
     14:[[7,2],[['Pip','You can have the end piece.'],['Hush','You always save it.'],['Pip','I was saving it for you.']]]
   };
   const dinner=dinners[chapter];
   if(dinner&&dinner[0].every(aboard)&&!flag('table'+chapter))
     return scene(dinner[1],()=>api.mark('rested',{['table'+chapter]:true}));

   if(!aboard(2))return story('rested',[['Venn','You cut a slice for Dad.'],['Sable','I cut two. You always eat his.']]);
   const options=pairs.filter(([a,b])=>aboard(a)&&aboard(b));
   const next=options.find(([a,b])=>!flag('meal'+a+b));
   const lines=next?next[2]:crew.length===1?
     [['Pip','One bowl. Eight spoons.'],['Pip','If anybody comes in while I’m asleep, the stove is still warm.']]:
     [['Pip',flag('sharedPot')?'Nobody asked whose turn it was tonight. I came back and the dishes were dry.':'The first bowl is yours. I’ll stay until you finish.']];
   scene(lines,()=>api.mark('rested',next?{sharedPot:true,['meal'+next[0]+next[1]]:true}:{}))
 }
 function inspect(){
   if(id==='loft')return scene([['Pip',flag('chuteKey')?'That did it. Try the drum in the middle.':'Hold the lever down. On the third knock I’ll pull the pin.'],['Venn','There. The middle drum’s open.']],()=>api.mark('chuteKey'));
   stop();
   if(id==='galley')return supper();
   if(id==='captain')return api.localLine('Night bearings',chapter<8?'Keep Rillport on the shoreward side. The beacon on Wick Island lies east of Pearl Quay.':chapter<12?'The coast has moved. Pencil in the new inlets. A red mark circles the submerged rail.':'Three bearings cross at Platform Seven. The postal lift still runs from the land above the Drowned Line.');
   if(id==='engine')return api.localLine('Workshop',flag('starIron')?'The new clutch ticks in time with the spoons upstairs.':flag('beacon')?'The beacon throws a warm disc on the workshop wall. Someone has hung wet socks in it.':chapter<9?'There’s a second set of folded ribs inside each leg. A note says “Oil these too.”':'The feet are tucked under the wing roots. Mud from the first crossing is still caught in the toes.');
   if(id==='sky'&&!aboard(2))return story('nightWatch',[['Sable','The lamp is still burning. I’ll take the first watch.']]);
   if(id==='sky')return story('nightWatch',aboard(1)&&flag('sharedPot')?
      [['Sable','There’s our light. Down there, in the water.'],['Pip','I used to think it was another ship.'],['Sable','Let’s leave it on for them.']]:
      [['Pip','I turn the lamp down until the stars come through.'],['Pip',crew.length===1?'It’s easier to imagine them asleep below.':'I can tell who’s awake by which plank creaks.']]);
   const [title,source,line]=archive[id],record='record_'+id;
   if(id!=='vault'||flag('witnessWire'))return story(record,[[source,line]]);
   const missing=['field','rail','city'].filter(k=>!flag('record_'+k));
   if(missing.length)return story(record,[[source,line],['Unfilled sockets',missing.map(k=>archive[k][0]).join('   /   ')+'. Look beside the left lamp in each lift hall.']]);
   scene([[source,line],['Engineer’s log','The green wire carried answers back from the train. Use the conductor’s all-clear to play the last message.']],()=>
     api.choose('Signal Platform Seven',['Two strokes','Three strokes'],i=>{
       if(!i)return api.localLine('Receiver','A child sings one more note. The reel rolls back.');
       scene([['Saltmead • Pump room','“Seven up. I can hear them. Please tell their people I heard them.”'],['Pip','She knew. We can take her voice upstairs.']],()=>api.mark('witnessWire',{record_vault:true}))
     }))
 }
 function watch(){
   if(!flag('fireDeep'))return story('fireDeep',LiftLines.camp);
   if(flag('fireKeeper'))return scene(flag('leaveLamp')?[["Sable","Somebody’s put fresh oil in the lamp."],["Venn","And a second pair of boots by the fire."],["Sable","We could be quiet for a bit. Let them sleep."],["Venn","My feet are wet through."],["Sable","Then take yours off. There’s room for another pair."]]:[["Venn","There’s a light following us."],["Sable","I know. I slowed down so they could catch up."],["Venn","You said your knee hurt."],["Sable","It does. On the uphill stretches."],["Venn","We’ve been going down for a mile."],["Sable","Clever of you to notice. Go on ahead. I’ll wait here. Hold the lamp up high."]]);
   scene([['Sable','Leave the lamp. From the bend you can’t see the fire.'],
    ['Venn','Dad carried one on the last round. Anyone who saw it could follow him back.'],
    ['Sable','And if they get here after we’ve gone?']],
    ()=>api.choose('The last watch lamp',['Leave it  +20 HP','Carry it  +5% haste'],i=>{
      api.mark('fireKeeper',{leaveLamp:!i});
      scene(i?[['Venn','We’ll walk slowly.'],['Sable','Give me the back of the line. I’ll count heads.']]:
        [['Venn','Help me get this high enough to clear the bend.'],['Sable','Stand on my hands. I’ve got you.']])
    }))
 }
 function parcels(){
   if(flag('lostMail'))return scene([['Pip','It’s quiet now. I miss the knocking a little.']]);
   if(!flag('chuteKey'))return scene([['Pip','Three knocks and a gap. It’s a sorting drum. Can you reach the catch on the left?']]);
   scene([['Pip','This bag’s addressed to the galley. We’ve been carrying it for years.'],
    ['Venn','“For whoever washes up.”'],
    ['Pip','Two pairs of rubber gloves. One pair’s my size.'],
    ['Venn','I’ll wash. You dry.'],['Delivered','Every traveler gains 12 HP.']],()=>{api.mark('lostMail');api.fx('chest')})
 }
 function relay(){
   if(flag('echoRoute'))return scene([['Sable','The return wire is warm. They’re still answering.']]);
   scene([['Sable','These aren’t streets. They’re wires. Look where they all meet.'],
    ['Venn','The signal fire. Can you get a message through?'],
    ['Sable','Just one word.'],['Return signal','HERE.     HERE.     HERE.'],
    ['Sable','Three stations. I thought we were alone.'],
    ['Line restored','The signal adds 4 attack to every traveler.']],()=>{api.mark('echoRoute');api.fx('chest')})
 }
 function use(){
   if(id==='loft')return parcels();
   if(id==='relay')return relay();
   switch(id){
    case 'captain':return api.choose('What belongs above the desk?',['Route chart','Supper photograph'],i=>api.mark('shipDisplay',{photo:!!i}));
    case 'galley':if(!aboard(0)||!aboard(2))return supper();return scene(chapter<8?LiftLines.galley:LiftLines.supper,()=>api.mark('rested'));
    case 'engine':return api.localLine('Orrik’s notebook',flag('starIron')?'Star iron sits in the clutch. The pistons strike together. Every attack gains 8 power.':chapter<9?'Leave two sockets free for the wing roots. Do not let Pip store biscuits in them.':'A brass rubbing shows a furnace beneath the Spindle. Star iron would fit these teeth.');
    case 'sky':if(!aboard(2))return story('scope',[['Venn','From up here I can see the landing. I keep looking for his coat.']]);if(!aboard(0))return inspect();return story('scope',LiftLines.sky);
    case 'field':return story('stone',LiftLines.field);
    case 'rail':return story('signal',LiftLines.rail);
    case 'city':
      if(!flag('signal'))return api.localLine('Sorting office','The pneumatic tube runs back to Platform Seven. The brass striker is still.');
      if(flag('ledgerDeep'))return api.localLine('Nursery',flag('namesDeep')?'The list hangs low enough for children to read.':'The families have their envelopes back.');
      return scene(LiftLines.city,()=>api.choose('Where should the names go?',['On the nursery wall','Back to the families'],j=>api.mark('ledgerDeep',{namesDeep:!j})));
    case 'vault':
      if(!flag('stone')||!flag('ledgerDeep'))return api.localLine('Eighth recess','Read the memorial at Severance Field, ring at Platform Seven and open the register in Lower Orison.');
      if(!flag('deepKey'))return story('deepKey',LiftLines.vault);
      return battle('starIron','coffin','The Brass Sexton','You recover star iron, a permanent +8 attack for the party. The engine takes on a copper glow.');
    case 'pit':{
      const stage=['veil','pall','glass'].find(k=>!flag('ring_'+k));
      if(!stage)return battle('crownDeep','coffin','The Hollow King','You win the Sundial, a legendary blade. Team attacks leave a trail of sunlight. Every traveler gains 10 power.');
      const i=['veil','pall','glass'].indexOf(stage);
      return battle('ring_'+stage,['parasol','coffin','ray'][i],['Velvet Mask','Stone Porter','Mirrorfin'][i],'The brass gate turns one notch. Win three trials to summon the Hollow King.')
    }
    case 'well':return battle('tidePet','ray','The Bell Diver','Brine joins you. Use 6 to summon this secret guardian and shield the party.');
    case 'nest':return battle('emberPet','parasol','Moth of the Kiln','Kindle joins you. Use 6 to summon it for fire damage and a gauge drain.');
    case 'grotto':return api.choose('The shell repeats the last train signal.',['Two notes','Three notes'],i=>{
      if(i){api.mark('resonant');api.fx('chest');api.localLine('Echo','A latch opens in the tide colony.')}
      else api.localLine('Echo','One of the platform bells is still humming.')
    });
    case 'ruins':
      if(!flag('resonant'))return api.localLine('Empty house','A shell-shaped latch. Listen to the cave next door.');
      if(flag('tideBow'))return api.localLine('Empty house','There is a handprint where the bow hung.');
      return story('tideBow',LiftLines.ruins);
    case 'camp':return watch()
   }
 }
 function key(k){
   if(film){if(api.ok(k)||k==='KeyX')next();return}
   if(['KeyX','Tab','KeyU','KeyZ'].includes(k))return leave();
   if(api.ok(k)&&seat())return inspect();
   if(!api.ok(k)||!tag())return;
   stop();
   if(tag()===2)return use();
   const right=tag()>=4,to=dest(tag());
   if(!valid(to))return leave();
   if(id==='vault'&&right&&!flag('starIron'))return api.localLine('Foundry lock','Recover the key and defeat the Brass Sexton first.');
   x=right?98:862;id=to;time=0;api.fx('door');api.checkpoint()
 }
 function tick(dt){
   if(film){film.t+=dt;return}
   time+=dt;
   const a=+keys.has('KeyD')-+keys.has('KeyA'),b=+keys.has('KeyS')-+keys.has('KeyW');
   const step=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?340:202)/(Math.hypot(a,b)||1);
   const moved=moving;moving=!!(a||b);
   if(moving){dir=a?a>0?'E':'W':b>0?'S':'N';dist+=step}
   x=max(58,min(902,x+a*step));y=max(320,min(422,y+b*step));
   if(moved&&!moving)api.checkpoint()
 }
 function draw(hidden){
   const t=api.reduced?0:time, room=rooms[id], sea=!ship(),sun=flag('starIron')||ship();
   const color=sea?'#74ecf2':'#ffbe58',dark='#100e21';
   const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   function lamp(x,y,r,col){
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'da');g.addColorStop(1,col+'00');box(x-r,y-r,2*r,2*r,g)
   }
   c.save();box(0,0,960,540,dark);
   // Follow the actor inside the painted floor. No freestanding entry frames.
   const combatRoom=['vault','pit','well','nest'].includes(id);
   const backdrop=combatRoom?null:im['plates/lift-'+id+'.png'];
   const u=(x-58)/844;
   const w=api.reduced?960:1192,h=R(w*(backdrop?backdrop.height/backdrop.width:9/16)),ox=R((960-w)*u);
   // The four bounds are fractions of the original plate, independent of zoom.
   const bounds={loft:[.15,.85,.56,.81],relay:[.15,.85,.56,.81],
     captain:[.18,.81,.50,.79],galley:[.29,.75,.52,.80],engine:[.18,.81,.57,.82],
     sky:[.23,.8,.54,.82],field:[.18,.83,.58,.79],rail:[.14,.86,.59,.82],
     city:[.19,.80,.57,.80],vault:[.21,.79,.61,.84],pit:[.15,.86,.54,.81],
     well:[.21,.79,.57,.80],nest:[.17,.84,.47,.78],camp:[.4,.8,.54,.81],
     grotto:[.23,.72,.49,.8],ruins:[.21,.81,.56,.8]
   };
   const [left,right,back,front]=bounds[id],oy=R((540-h)*.52);
   const xx=R(ox+w*(left+(right-left)*u)),yy=R(oy+h*(back+(front-back)*(y-320)/102));
   const art=backdrop||LocalSurvey.build(api,'lift-'+id,{unit:2,
     bounds:[[left*960,back*540],[right*960,back*540],[right*960,front*540],[left*960,front*540]],
     stops:[[ship()?'desk':id==='vault'?'engine':id==='field'?'gate':'tower',480,back*540,50,480,back*540-71],
       ['lamp',left*960,back*540,40,left*960,back*540-31],['lamp',right*960,back*540,40,right*960,back*540-31]]},960,540,ship()?'interior':id);
   c.imageSmoothingEnabled=!!backdrop;c.drawImage(art,ox,oy,w,h);
   if(h<540)c.drawImage(art,0,art.height-8,art.width,8,0,h+oy,960,540-h-oy);
   const ax=v=>R(ox+w*v),ay=v=>R(oy+h*v);
      if(id==='city'){
     const a=ax(left+(right-left)*612/844),b=ay(back);
     for(let j=0;j<3;j++)box(a-11+j*9,b-17+R(sin(t*3+j)*2),4,9,color);
     lamp(a,b-14,17+5*sin(t*3),color);
     if(abs(x-670)<80&&y>338&&!hidden&&!film)type('W   Inspect',a,b-62,paper,.5,183)
   }
   if(id==='loft'||id==='relay'){
     const wired=id==='relay',lit=flag(wired?'echoRoute':'lostMail'),base=ay(back);
     const brass=wired?'#4786ac':'#bc6b38',rim=wired?'#afffff':'#ffdc91';
     box(ox,ay(.1),w,base-ay(.1),'#110f21');
     for(let i=0;i<17;i++){
       const px=ax(.02+i*.057);
       box(px,ay(.12),6,base-ay(.12),brass);
       for(let j=0;j<5;j++){
         const py=base-44-j*41;
         box(px+6,py,54,38,wired?'#172a47':'#432238');
         box(px+6,py+35,54,3,brass);
         if(wired){
           box(px+25,py,5,40,'#417097');
           if(lit||((i+j+floor(t*3))%5===0)){box(px+19,py+14,16,5,rim);lamp(px+26,py+15,20,color)}
         }else{
           const n=(i*13+j*17)%6;
           for(let l=0;l<n;l++)box(px+11+l%2*4,py+29-l*5,39,4,['#e6ab77','#936268','#c78650'][l%3])
         }
       }
     }
     for(const f of [.31,.5,.69]){
       const a=ax(f),b=base-90;
       for(const [radius,col] of [[70,'#100e22'],[65,brass],[60,'#261933'],[52,'#100e21']]){
         c.fillStyle=col;c.beginPath();c.arc(a,b,radius,0,7);c.fill()
       }
       for(let i=0;i<12;i++){
         const angle=i*Math.PI/6+(lit?0:t*(f===.5?-1:1));
         for(let r=14;r<=53;r+=4)box(a+cos(angle)*r-3,b+sin(angle)*r-3,6,6,r%8===2?brass:rim)
       }
       box(a-12,b-12,24,24,lit?mint:rim);lamp(a,b,41,lit?'#68fce8':color)
     }
     box(ox,base-14,w,12,brass);box(ox,base-14,w,3,rim)
   }
   if(id==='camp'&&flag('leaveLamp')){
     const a=ax(.48),b=ay(.53);
     box(a,b-86,6,90,'#402024');box(a,b-86,31,5,'#402024');box(a+17,b-79,12,23,'#ffdf9d');lamp(a+24,b-68,48+sin(t*4)*4,'#ff932e')
   }
   if(sea)box(0,0,960,540,id==='pit'?'#4a0a1b20':'#04143734');
   if(id==='rail'||id==='well'||id==='city'||id==='ruins'||id==='grotto'){
     // Rain on the glazed platform, air bubbles under the salt roof.
     const rain=id==='city'||id==='ruins';
     for(let j=0;j<84;j++){
       const v=(j*37+(rain?230:22)*t)%530;
       const px=R((j*113+ox*.33+1000+sin(t+j)*9)%960);
       box(px,rain?v:530-v,2,rain?6:2,j%4?'#b9eeff55':'#fffad2a8')
     }
     if(id==='rail'){
       const sx=ax(.66),sy=ay(.23);
       for(let j=0;j<15;j++){
         const v=(j/15+t*.32)%1;
         c.save();c.globalAlpha=.18*(1-v);
         lamp(sx-v*100,sy-v*75,16+v*34,'#e6d9fa');c.restore()
       }
     }
   }
   const lights={galley:[[.51,.385]],engine:[[.5,.419]],captain:[[.31,.19],[.69,.19]],sky:[[.65,.18]],
       rail:[[.29,.2],[.61,.17]],pit:[[.46,.46]],nest:[[.35,.16],[.65,.16]],city:[[.51,.25]],
       ruins:[[.52,.22]],field:[[.51,.12]],vault:[[.5,.2]],grotto:[[.5,.16]],well:[[.5,.22]]};
   for(const [a,b] of lights[id]||[]){
     const heat=['galley','engine','pit','city','ruins','nest','captain'].includes(id);
     const glow=heat?'#ff8833':'#74deff';
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.29+sin(t*4)*.04;
     lamp(ax(a),ay(b),94,glow);c.restore()
   }
   if(id==='galley'){
     // Eight backs remain bolted to the rail, including when a place goes cold.
     c.save();c.translate(ax(.5),ay(.49));c.scale(w/1080,w/1080);
     const backs=['venn','sable','pip','morrow','orrik','vesper','noll','hush'];
     const trim=['#dc6750','#86bec2','#ffbe50','#98de91','#d38652','#93a6f4','#c66583','#ddd7bc'];
     for(let i=0;i<8;i++){
       const seatX=i*56-196,here=aboard(i);
       box(seatX-24,-39,48,62,'#291620');box(seatX-21,-36,42,48,'#94502b');
       box(seatX-18,-32,36,39,here?'#783130':'#482332');
       box(seatX-14,-30,28,3,here?trim[i]:'#754035');
       const img=im[backs[i]+'Field'];
       if(here&&img&&backs[i]!==context.who&&i!==0)c.drawImage(img,0,0,96,96,seatX-38,-52+R(sin(t*2+i)),76,76)
     }
     box(-231,4,462,36,'#291622');box(-228,6,456,28,'#a8572c');
     for(let j=0;j<4;j++)box(-226,6+5*j,452,4,j%2?'#c8733a':'#e39243');
     box(-228,26,456,3,'#743125');
     for(let i=0;i<8;i++){
       const sx=i*56-196;
       box(sx-18,9,36,18,aboard(i)?trim[i]:'#623632');
       box(sx-11,7,22,10,'#402431');box(sx-8,16,16,3,'#402431');
       if(aboard(i)){
         box(sx-9,8,18,7,'#ffe6aa');box(sx-6,15,12,2,'#dc9564');box(sx-7,8,14,3,'#e2752c');
         if(flag('rested'))for(let j=0;j<3;j++)box(sx+sin(t*3+i+j)*3,4-(j*6+t*10)%18,3,5,'#fff9dc85')
       }
     }
     c.restore()
   }
   if(id==='galley'&&aboard(2)&&aboard(0)&&!film&&!hidden){
     const a=ax(left+(right-left)*612/844),b=ay(back)+43;
     for(let j=0;j<3;j++)box(a-11+j*9,b-17+R(sin(t*3+j)*2),4,9,color);
     lamp(a,b-14,17+5*sin(t*3),color);
     if(abs(x-670)<80&&y>338)type('W   Inspect',a,b-133,paper,.5,183)
   }
   if(id==='captain'){
     const px=ax(.5),py=ay(.26);
     if(flag('shipDisplay')){
       const plate=flag('photo')?im['plates/lift-supper.png']:api.routePrint(!!api.flag('broken'));
       box(px-54,py-32,108,64,'#321729');box(px-51,py-29,102,58,gold);
       c.drawImage(plate,px-48,py-26,96,52)
     }
     for(const [j,k] of ['scope','starIron','crownDeep','watchWon','fireDeep'].entries())if(flag(k)){
       const mx=px-60+j*30;
       box(mx-7,py+38,14,24,'#74253c');box(mx-6,py+38,12,3,gold);
       TideUI.diamond(c,mx,py+48,4,gold)
     }
   }
   if(id==='camp'){
     const sx=ax(.28),sy=ay(.652);
     for(let j=0;j<44;j++){
       const f=(j*.13+t*.72)%1;
       box(sx-22+(j*17%45)*(1-f)+20*f,sy-f*47,6,11,f<.25?'#fff590':f<.58?'#ffbc3e':'#df4826')
     }
     lamp(sx,sy-16,109,'#ff9738')
   }
   if(id==='field'&&flag('stone'))for(let j=0;j<7;j++)lamp(ax(.135+j*.12),ay(.45+.02*abs(j-3)),14,gold);
   if(id==='vault'&&flag('deepKey'))lamp(ax(.49),ay(.33),68,mint);
   if(id==='field'||id==='pit'||id==='camp'||id==='engine')for(let j=0;j<63;j++){
     const py=(j*31+480-(t*17)%480)%480;
     box((j*557+ox*.4+1000+sin(t+j)*8)%960,py,2,2,'#ffe299af')
   }
   if(id==='sky'){
     c.save();c.translate(ax(.5),ay(.677));c.scale(1,.39);
     const size=id==='sky'?87:138;
     for(let j=0;j<64;j++){
       const a=j*Math.PI/32+t*.18;
       TideUI.diamond(c,R(size*cos(a)),R(size*sin(a)),j%8?2:6,j%8?'#ffdf9890':mint)
     }
     c.restore()
   }
   if(ship()&&(night()||id==='sky'&&(film||flag('nightWatch'))))box(0,0,960,540,'#15184450');
   if(!film&&!hidden&&id!=='relay'){
     const px=ax(left+(right-left)*(255-58)/844),py=ay((back+front)*.5);
     const tone=flag('record_'+id)?mint:gold;
     lamp(px,py,22,tone);box(px-12,py-8,24,16,dark);box(px-10,py-6,20,12,tone);
     for(let j=0;j<5;j++){box(px-10+j*2,py-6+j,2,2,dark);box(px+8-j*2,py-6+j,2,2,dark)}
   }
   if(!film&&!hidden&&tag()!==2){
     const mx=ax(.5),my=ay((back+front)*.5)+R(sin(t*3)*4);
     lamp(mx,my,16,'#f6b753');TideUI.diamond(c,mx,my,5,paper)
   }
   const scale=.99+(yy-270)/630;
   c.save();c.translate(xx,yy);c.scale(scale,scale);
   if(context.who==='pip')c.drawImage(im.pipField,(moving?floor(t*9)%3:0)*96,({N:2,W:1,E:3,S:0})[dir]*96,96,96,-48,-88,96,96);
   else TideActors.draw(c,im,{x:0,y:0,who:'venn',dir,time:t,idle:moving?0:1,stride:dist,speed:moving?185:0,run:false,reduced:api.reduced});
   c.restore();
   if(!hidden&&!film){
     gradient(0,0,960,105,[[0,'#080719ea'],[1,'#08071900']]);
     type(room[0],28,22,gold,0,680,2);
     type(ship()?'X   Mailroom':'X   Surface',934,22,paper,1);
     gradient(0,401,960,139,[[0,'#08071900'],[.68,'#080719e0'],[1,'#080719ff']]);
     const title=i=>rooms[room[i-1]]?.[0]||room[i-1];
     const label=i=>title(i).split('   ·')[0];
     type('<   '+label(3),25,496,tag()===3?gold:paper,0,260);
     type(label(4)+'   >',935,496,tag()===4?gold:paper,1,260);
     if(seat())type('E   '+stopName(),480,456,gold,.5,592);
     if(action())type('E   '+(tag()===6?'Slip through':tag()===2?action():tag()===5?'Enter the caves':'Continue'),480,456,gold,.5,592);
     if(id==='rail'&&tag()===2)type('W   Cave stairs',480,496,mint,.5,300)
   }
   if(film){
     const [name,line]=film.lines[film.index],u=api.reduced?1:min(1,film.t/.84);
     box(0,0,960,540,'#090822ac');
     gradient(0,160,960,328,[[0,'#100b2100'],[.28,'#0c0a20e8'],[1,'#100d1ee1']]);
     const left=name==='Venn',w=324+R(24*u);
     const portrait=im[name.toLowerCase()+'P'];
     if(portrait)c.drawImage(portrait,0,0,320,320,left?12:940-w,540-w,w,w);
     const cx=!portrait?480:left?632:328;
     box(0,0,960,52,dark);box(0,489,960,51,dark);
     type(name,cx,257,gold,.5,520,3);
     ui.wrap(line,494).forEach((s,i)=>type(s,cx,301+i*32,paper,.5,515));
     type('E   Continue',cx,447,mint,.5)
   }
   c.restore()
 }
 return {key,tick,draw,state,stop,place:()=>rooms[id][0],goal:()=>film?'':seat()?stopName():action()||'Walk to either door.'}
};

// The same elapsed campaign clock drives the streets and the survey.
window.PostalWeather=function(api,local=false){
 const {c}=api,t=api.age||0,season=Math.floor(t/540)%4,phase=(t+78)%180/180;
 const night=Math.max(0,Math.cos(phase*Math.PI*2)),dusk=Math.max(0,1-Math.abs(phase-.74)*18);
 const broken=api.flag('broken');
 const snow=season===3,rain=!snow&&(Math.floor(t/60)%4===1||broken&&!api.flag('familyPost')&&Math.floor(t/45)%3===0);
 c.save();
 function fill(k,a){c.globalAlpha=a;c.fillStyle=k;c.fillRect(0,0,960,540)}
 fill(['#99ff9a','#ffd470','#ff6126','#7cdfff'][season],season===0?.02:.075);
 if(broken)fill('#372666',api.flag('familyPost')?.055:.15);
 fill('#f4743c',.24*dusk);fill('#08103e',.41*night);
 if(snow||rain||season===2){
   c.globalAlpha=.52;c.fillStyle=rain?'#bceaff':snow?'#ffffff':'#ff963d';
   const u=api.reduced?0:t;
   for(let i=0;i<(rain?158:59);i++){
     const x=(i*223+u*(rain?68:17)+12*Math.sin(i+u*2))%960,y=(i*31+u*(rain?366:33+i%25))%540;
     c.fillRect(Math.round(x),Math.round(y),rain?1:3,rain?9:3)
   }
 }
 if(local&&broken&&api.flag('familyPost')){
   for(let i=0;i<19;i++){
     const x=i*54+4,y=35+Math.sin(i*.7)*13;
     c.globalAlpha=.83;c.fillStyle=i%2?'#e09758':'#50bcb5';c.fillRect(x,y,9,15);
     c.fillStyle='#fff3aa';c.fillRect(x+2,y+2,5,10)
   }
 }
 c.restore()
};
