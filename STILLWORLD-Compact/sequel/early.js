// Chapters IX–XI. Each workbench saves its own partially completed work in
// the room journal. Story decisions are copied only at a chapter boundary.
(()=>{
 'use strict';
 Object.assign(ChapterLines,{
 saltTrain:`P0 Pilgrim Sound. Mind the step.
V3 There’s a boat on top of the outfitter.
P0 Mind the next six steps as well.
S2 Booking office! Over here!
V0 Sable?
S0 The roof. Look up. And if you tell me the view’s lovely I’ll drop this tile.`,
 saltScarf:`S0 Venn? Where’s your scarf?
V0 In our window. Dad can see it from the tower.
S1 Good. It would have made a very short rope.`,
 saltNote:`S0 Did you find your dad?
V0 Missed him. I left him a note in the kitchen.
S0 Show me where the house is when I come down. I’ll put it back on the map.`,
 saltAsk:`P0 We brought your rope! Just a moment.
V0 That’s my belt.
P0 Oh. I set it down at the winch.`,
 saltLine:`P1 One coil, six fathoms. I paid for its own seat and took a receipt for it.
V0 That makes one of us who knows where your paperwork is.
P0 I’ve also got a receipt for that.`,
 saltWinch:`V0 We can sling a seat under the roof beam. How far does the hook need to go?
S0 Two marks up the post. Three out along the beam. One down to me.
P0 The drums turn in pairs. Wind one and the one to its right turns with it.`,
 saltDown:`S0 Stop there. Let me get my foot in.
V3 You’re coming down awfully fast.
S2 The brake, Venn.
V3 I’m standing on it!
S1 Well. You’ve made a very good landing cushion.`,
 saltLetter:`P0 Sign here, please. I tried the slot downstairs. The other side of it was full of sea.
S4 My pencil’s worn right down to the brass.
V0 You can borrow Hush’s.
S0 Sable. There. What did I just sign for?
P1 Yourself. Five deliveries left.`,
 saltMap:`S0 From the roof I could see a street winding along the bottom. Put these two charts together.
V0 Blue on yours. Blue on the old one.
S0 Close your eyes. Run a finger along the old shore.
V0 There’s a rough bit. Like where you drew the windows.
S0 Someone scraped a name off before they painted in the sea.
P0 Could you read it?
S0 On the bakery tiles. Saltmead. The steps down are just past the bell.`,
 saltShop:`K0 Mind the slope. I’ve put a block of wood under the till, but the counter still lists to port.`,
 saltTrade:`K0 You’ll want something that’ll stand up to salt water. Let’s see what I’ve got.`,
 saltPilots:`K0 Thanks for blowing that horn. We got all the boats clear. Mine’s the only one that’s come to rest on a platform.
P1 It’s a very convenient shop.`,
 saltWorks:`K0 Fourteen men walked out of the works. It took twelve of them to prop this boat up, so I’m quite glad you got them out.`,
 saltBottle:`V0 That little ship in the bottle’s still afloat.
K0 Easiest job on the coast. Just put the cork back in.`,
 saltFare:`P0 There’s a purse under the rack with my initials on it.
K0 Back pay. You’ve been charging half fare for my dog since she was a pup.
P1 I’ve never seen her put more than two feet on a seat.`,
 saltBell:`P0 A brass plate. “For the lower quay, ring twice and wait for an answer.”
V0 Twice.
P4 I didn’t hear anything.
V0 Neither did I.`,
 saltSquare:`S0 All the doors open inwards. Look how far the sand’s pushed them open.
V0 Something’s moving.
S3 The Leviathan. It’s got the old signal line wound round its jaw.
P0 Take the strain off the line and we can reach its iron ring.`,
 saltCapstan:`V0 That’s the line to the station bell. Goes round this drum, down under the quay and back up to its jaw.
S0 If you pull at the head you’ll tighten it. Give it slack here first.`,
 saltLoose:`S0 Look at those marks in the scales. It’s been trying to get clear for years.
V0 I’ll hold the drum. Take the turn off the tail, then the fin. Leave the jaw till last.`,
 saltFree:`P3 Mind its teeth!
V0 I’ve got the loop over. Let go!
S1 The line’s loose. Look how far back it’s rearing.
P0 I’d forgotten how many teeth it had.`,
 saltWon:`S0 You broke the iron ring. Look, it’s getting away.
V0 What’s that hanging from the rope?
P0 The clapper from the bell downstairs. No wonder it couldn’t answer.`,
 saltOven:`V0 Two little handprints in the oven tiles.
S0 Whoever made them stood on a box. See the four marks in the clay?
V4 I used to stand on Dad’s tool chest to reach the window.`,
 saltSurvey:`S0 A surveyor stood here on the morning of the first return. I can still make out the pinholes.
V0 What does that tell you?
S0 The station stood thirty feet higher than the quay. Only the station has a mark for dry ground.
P0 Someone’s pinned a lamp ticket to the back. There’s a name on it.
S0 I know that little tree. They still make those lamps at Underbough.`,
 saltDecide:`S0 If I call out the bearing now the pilots could have a boat here by dark.
V0 So could every salvage crew on the coast.
P0 I could carry the chart straight to the families. They’d get to say who sees it.
S0 How long on foot?
P0 Longer than we’ve got daylight.
S0 I used to know just what to do with a question like this.`,
 saltRadio:`P0 Pilots’ channel. Go on, Sable.
S0 From Pilgrim Sound, take the steps below the bell. You’ll find Saltmead at the foot.
V0 Is anybody listening?
S1 Four boats have given me their names. One’s offered us a lift.`,
 saltPrivate:`P0 One copy. Folded and sealed.
S0 I’ve put the bearings on the inside. There’s a towpath from here to the grove.
V0 I’ll take the bag for a bit.
P0 You can have the heavy end.`,
 saltSail:`S0 They’ve got the boat up against the steps. Hop in.
P0 Venn, if you’ll just take this end of the rope.
V0 I’m never going to hear the end of this, am I?`,
 saltWalk:`V0 How far did you say it was to the landing?
S0 We’ve done the first inch.
P0 There’s a little fold in the paper where we can stop for tea.`,


 leafLanding:`P0 There should be somebody at the landing. Tansy meets every boat.
V0 There’s her apron. Someone’s tied it to a stick.`,
 leafBoat:`S0 The pilots brought us all the way up to the jetty. Why would they turn back without taking a fare?
P0 Because they know who I am.
S1 You still owe them for last time?`,
 leafBoot:`V0 My foot’s gone to sleep.
P1 You should have walked the last mile on your hands. I did.
S0 Let me have that chart. Tansy will know where to send the copies.`,
 leafRag:`S0 It’s a flag. Two littler ones over by the bridge.
P0 Morrow used to hang out the washing like this when he was out of pegs.`,
 leafInn:`V0 The Copper Cap is full to the rafters. Somebody’s put the tables on end.
S0 Look at all those beds.
P0 And the shoes. There’s nothing here smaller than mine.`,
 leafTansy:`T0 If you’ve come for paper, take the roll off the wall. If you’ve come for a child, tell me what they’re wearing.
V3 How many are missing?
T0 A whole class. The river moved in the middle of the school outing. Half the parents can see the children waving from their own front doors.
S0 Who’s over there with them?
T0 Bryn. She’s drawing on the other end of this sheet.`,
 leafChart:`S0 We sent you a chart of Saltmead over the pilots’ band.
T0 I’ve had twenty copies sent out. Every pilot wants to be the first one back down the steps.`,
 leafSecret:`P0 A chart, for the Saltmead families. Will you get it to them?
T0 My grandmother lived there. Give it here. I can keep it in the family.`,
 leafRoll:`P0 Does this old lamp ticket mean anything to you?
T0 Saltmead’s baker ordered an entire box. She put her own mark on each one.
T0 If Morrow’s still by the pool he can show you how to read it. Take Bryn’s sheet. She keeps drawing the same three things.`,
 leafArmor:`S0 You’ve added sleeves to the reed coat.
T1 Bryn suggested it. You can whistle through one cuff and it’ll come out the other.
V0 How’s that help in a fight?
T0 Ask me again when you’ve got a class of twenty to take up a mountain.`,
 leafParcel:`P0 A whole month of landing fees. I can’t take this.
T0 Pip, you’ve been up and down to Redpost with messages ten times. Pay the pilots. Keep the change.`,
 leafPool:`S0 How many lamps do you see?
P0 Three on the water, and one very large mushroom under a tree.
M0 If somebody could lend me a hand I might be able to put this one down.`,
 leafHands:`V0 Give me that end.
M0 Gently. A great many people are depending on a very little bridge.
P3 You’re holding it up?
M0 The light. There’s one of me at each end. If either goes dark they lose sight of the other bank.
S0 Bryn’s sent a drawing. Three lamps. Three doorways.
M0 Get the right lamp into each window and the people there can take over.
V0 How long have you had that drawing?
M0 It was important to be quite sure they understood.
P0 You’ve folded it so often it’s in four pieces.`,
 leafMarks:`S0 There’s a loaf in the oven, a boat on the river and a bird on the roof.
P0 On the back she’s drawn us too.
M1 Look. She’s given me knees.`,
 leafHome:`M0 One window. Two. Three.
V0 You can put your arms down.
M0 The girl at the bend will need me to show her how to trim the wick.
P0 She’s done it. Look.
M0 Oh.
P0 She’s made a lovely job of it.
M4 I’d hoped it would take her a little longer.
P0 There is something I could do with a hand with. Would you sign here?
M0 Morrow. By the pool, Underbough. Forgive the wobble.`,
 leafNames:`M0 You’ve got some baking flour on your thumb.
P0 It’s the lamp ticket from Saltmead.
M4 Oh. I painted those. My first job. She wrote her whole family’s names on the rims and I had to fit the loaves in between.
V0 Did you ever see them come home?
M4 I saw the lamps come back. I’ve got them at the bridge.`,
 leafStone:`S0 Someone’s written “Be back in time for tea” on the stone.
M0 I wrote that on Tuesday.
V0 When’s tea?
M1 As soon as we get back.`,
 leafBox:`P1 Sandwiches! Somebody’s labelled them by height.
S0 How tall are you?
P0 With or without my hat?`,
 leafBridge:`M0 Keep to the edge. The Briar King’s between the children and their parents.
S0 All those lamps in his antlers. Where’s he carrying them?
M0 To the last place he saw a light. Light both baskets and he’ll turn his back on us.`,
 leafAmber:`M0 Three in the amber basket. Anything brighter and he won’t come close.
V0 This wick reaches all the way across to the other side.`,
 leafBlue:`S0 Six measures for blue. Twice what he likes in amber.
V0 Nine in the jug. If we fill this one first we’ll have exactly enough left.`,
 leafOff:`M1 He’s wading out into the stream. I think he likes the little blue ones.
V0 We’ve got a clear shot at his crown.`,
 leafWon:`M0 He’s left us his crown. Hold it straight, Venn. There are little flames still on it.
V0 Here. How do we get people across?`,
 leafCall:`B0 Tansy! Can you hear me? They want to go home.
T0 Wait one minute. It’ll only take one line of people. There’s a gap in the middle where the boards are slipping.
M0 We can take the children over one at a time. Or the parents can come across and hold the boards while they do it.`,
 leafSmall:`B0 Who wants to go first?
P0 I think the little one in the yellow coat’s volunteered.
V1 She’s halfway over. Her dad’s got his arms out.
M1 I’ll get the next one. Nobody tell me how deep the water is.`,
 leafTall:`T0 Give me your hands. I said hands, both of them.
S0 The mothers have made a railing all the way across the bridge.
M1 Makes it quite easy, doesn’t it? Come along now. Hold on to whichever one you like.`,
 leafRims:`M0 Under the handle. The baker’s name. Under this one, her son’s.
V0 Somebody’s punched the brass.
P0 Two fares to Lantern Bay. This one starts at the upper station. This one starts below the quay.
S0 On the survey there’s only the upper station.
V0 You could stand up there with dry feet and look straight down on somebody drowning.
M0 Would Orrik have kept both readings?
P0 I’ve got his letter next. We’ll ask him.`,
 leafLeave:`B0 Take my drawing with you. I’ll do another one for the schoolroom.
S0 One correction. You’ve made that bridge look about a mile long.
B0 Did you cross it?
S0 I did.
B0 Well, then.`,
 deepArrival:`P0 Lantern Bay. The fish market’s shut and there’s nobody at the bells.
S0 There’s pressure in that pipe. Look at the little flag.
V0 Anybody hear what it’s saying?`,
 deepGirl:`M1 The girl in the yellow coat left us her whistle. If I put it up against the pipe like this…
P3 Oh! You might tell us before you do that.`,
 deepMothers:`M0 One of those mothers used to be a pilot. She said to lay a thread from her sleeve over the pipe.
P0 I see it. It’s moving.`,
 deepBells:`P0 One. Two. A pause. And then three together.
V0 Can you make out a voice?
C2 Two and three! If it comes through this blasted thing once more I’m moving house!
P1 That’s Orrik. Upstairs in the lighthouse.`,
 deepNell:`N0 Oil on the right, rope on the left. Mind my floor, I’ve just got it dry. If you go up to see the clockmaker, give him a piece of my mind.
P0 What’s he done now?
N0 Hasn’t been in for his tea. Three days running.`,
 deepOil:`P0 You’ve put something in the bottle.
N0 Orrik’s share of the repair fund. You’ll have more luck getting him to take it than I will.`,
 deepRope:`S0 It’s a child’s skipping rope.
N0 I’ve just repaired a whole fishing net with one. This one’s going to save the winch.`,
 deepUp:`C2 Turn that wheel!
V0 Which way?
C2 Any way you like, so long as I can let go.
S0 His claw’s caught between the wheel and the wall.`,
 deepWheel:`C0 I shut off the water when the lower pipe burst. Now it wants to come straight back in.
S0 Set the pressure to match the bells. Two on the sea side, three on the river side.
C0 The middle wheel moves both. Mind the little needle.`,
 deepHand:`C0 Thank you. Is it still attached?
P1 All present and correct. Here, let’s see if you can hold a pencil.
C0 A letter for me? Did you come all this way to see if I was home?
V0 We came to take you with us.
C1 Give me that pencil.`,
 deepBed:`P0 Somebody’s been sleeping under the bed.
C0 I have. Only dry spot in the room.
P0 How’s that?
C0 I put the bed over it.`,
 deepToy:`V0 Your little brass crab’s moving his legs.
C0 His left leg’s on the lower line. His right’s on the upper. That’s how I used to hear both at once.
S0 Did you keep the readings from Saltmead?
C0 There’s a cylinder on the machine underneath the pier. I should have written down what I heard on it while I had the chance.
P0 Look at his left foot. Somebody’s tapping back.`,
 deepHear:`A0 Whoever’s up there. Play the first three notes for me, will you?
M0 Vesper!
A0 I’ve got the fourth one. I need to know which pipe it belongs to.
C0 She’s in the sounding gallery. Take the steps under the relief pier.`,
 deepRoom:`S0 The pipe at the door’s rattling. Where’s that music coming from?
A0 Down here. Leave your shoes on this time. There’s a lot of glass.`,
 deepVesper:`A0 I got as far as the third note and the end of the phrase was missing. It took me all the way down here.
P0 I’ve got a letter for you. Careful with the corner. Orrik had a go at picking the door with it.
A1 Will you hold the paper flat?
P1 There. Vesper. Two left.`,
 deepSuit:`C0 Don’t go near that suit. Whoever was in it took the ladder up. Now there’s a whole ocean in there trying to get out.
V0 It’s still walking.
A0 I can feel the pressure through the soles of my shoes. The Diver’s guarding that cylinder.
C0 We need to crack the faceplate. Drain the sleeves through those valves first and we’ll slow him down.`,
 deepRed:`C0 The red wheel’s stuck. Mind you don’t…
V3 Ow!
C0 …catch your thumb. Open the inlet before you touch the drain.`,
 deepBlue:`A0 Hear that? Another note each time I turn it.
C0 Open the inlet. Then the drain. Shut the inlet and pull the pin last.`,
 deepDry:`C1 Look what came out of the sleeve. There’s the little button I dropped in the harbor.
P0 How long ago?
C0 I was about your height.`,
 deepWon:`A0 Keep back. Here comes the water.
P3 Good grief.
C0 There’s a reason we put them in very thick boots.`,
 deepCylinder:`C0 That’s my old machine. Seven tubes. The big one takes the station bell.
V0 Can we hear it?
C0 Turn the cylinder towards you. Slowly, now.
U0 Saltmead station. Upper landing dry. Request to return received.
A0 Let it turn. Here comes the fourth note.`,
 deepBelow:`U0 All doors released.
S0 That’s the station bell again.
A4 Wait. Wind it back half a turn.
V0 There’s a knock.
A0 Underneath it. A woman. “We’re still up to our waists.”
V4 Play it again.
A4 “We’re still up to our waists. Please wait.”
A0 She got the whole word out that time.`,
 deepLoss:`C0 That’s my mark on the sheet. Upper landing, dry. I took the readings myself.
S0 And the quay?
C0 Thirty feet below me.
S0 I know how far down it is. Who left it off the survey?
C0 I did. They wanted a drawing of the safe ground. I stopped at the last dry step.
V0 And signed it.
C0 They used my mark to open every door in Saltmead. When they painted over the rest I stood there and watched.
M4 I remember the baker’s boy on the station steps afterwards. I never knew how he got there.`,
 deepAnswer:`V0 The lighthouse. You made the gauges stick on whichever reading was higher.
C4 After I lost my brother. I could keep a boat waiting offshore. I could do that much.
V0 When the Archive said it was afraid to let us out I thought it was lying.
A0 I want to play you something. Listen with this ear against the brass.
V0 All I get is bell.
A0 That’s what went up the line. A whole street could be calling for help underneath it.
S0 Then we need somebody on each landing. Somebody who can say who’s there.
C0 Pack the cylinder. I’m going to Orison. I want them to hear me give my name.`,
 deepPipe:`P0 Noll’s letter says “Rear coach, the Drowned Line.” That’s the track through the arch.
C0 Two pipes and enough air left for one call. The driver can keep the train still for us.
V0 Or we can reach Noll in the back and let him know we’re coming.`,
 deepRear:`A0 Noll? Hold the door at the back. We’re coming up the track.
P1 I can hear something rolling around. Sounds like cutlery.
A1 He’s tapping on the pipe with a spoon.`,
 deepEngine:`A0 Hello up there. Can you keep the wheels still for us?
S0 Somebody just stamped twice on the footplate.
C0 That’s an answer. Keep your hand on the rail as you go.`,
 deepRide:`V0 Last step. Pip, where’s the cylinder?
P0 In the bag. I gave it my seat.
V1 I’ll move over.`
 });


 // Each machine has a physical move. Numbers are ratcheted, bells
 // and valves have ordered actions, oil is conserved between vessels.
 const benches={
   winch:{art:'pilgrim',title:'The station winch',hint:'Turning a drum also winds its neighbor to the right. The drop turns alone.',
     labels:['Lift','Reach','Drop'],start:[0,0,0],target:[2,3,1],scale:5,
     clue:'Sable needs two marks up, three across and one down.',error:'Set the lift first. Correct the reach next, then the drop.'},
   free:{art:'saltmead',title:'A turn of rope',hint:'Ease the loops off in order. Keep the line clear of its teeth.',
     labels:['Fin','Jaw','Tail'],order:[2,0,1],clue:'Begin at the tail and work towards the jaw.',error:'The rope caught. Tail first, then fin, then jaw.'},
   marks:{art:'boughAfter',title:'A light in the trees',hint:'Match the lamps to the three drawings on Bryn’s paper.',
     labels:['Oven','River','Roof'],values:['Bird','Loaf','Boat'],start:[0,0,0],target:[1,2,0],scale:3,
     clue:'The bird is high up. The boat must stay afloat.',error:'The baker’s lamp has a loaf on it. Send the boat downriver.'},
   baskets:{art:'rootBridge',title:'The lantern oil',hint:'Choose a vessel and pour into another. Stop when full or empty.',
     labels:['Amber','Blue','Jug'],capacity:[5,6,9],start:[0,0,9],target:[3,6,0],
     clue:'Leave three in amber and six in blue. Empty the jug.',error:'Fill the blue basket from the jug first. Pour the rest into amber.'},
   wheel:{art:'chartLoft',title:'Hold the pressure',hint:'Turn one valve, or use the middle wheel to turn both at once.',
     labels:['Sea','Both','River'],start:[0,0,0],target:[2,0,3],scale:6,
     clue:'Match the pilot bells. Two at sea, three on the river.',error:'Turn both up twice. Then give the river valve one more turn.'},
   drain:{art:'soundingGallery',title:'Inside the suit',hint:'Set the valves in order. Pull the pin once the pressure drops.',
     labels:['Drain','Inlet','Pin'],order:[1,0,1,2],clue:'Open the inlet, open the drain, close the inlet, pull the pin.',error:'Water’s coming back in. Begin with the inlet.'}
 };
 function games(api,b,solved){
   const {c,im,fx,keys,checkpoint,ok}=api;
   const I=MenuInk(c,im),{paper,gold,mint,gradient,type,headline,sweep,banner}=I;
   let id='',cursor=0,source=-1,msg='';
   const work=()=>b.mechanisms[id];
   function open(which){
     id=which;cursor=0;source=-1;msg='';keys.clear();
     b.mechanisms??={};b.mechanisms[id]??=[...(benches[id].start||[])];
     api.live(benches[id].hint);fx('open')
   }
   function value(i){
     const d=benches[id],w=work();
     if(d.order)return id==='drain'&&i===1&&w.length>0&&w.length<3?'Close inlet':d.labels[i];
     if(d.capacity)return w[i]+' / '+d.capacity[i];
     if(id==='wheel'&&i===1)return 'Link';
     return d.values?.[w[i]]??String(w[i])
   }
   function key(k){
     const d=benches[id],w=work(),dx=Number(k==='KeyD')-Number(k==='KeyA'),dy=Number(k==='KeyW')-Number(k==='KeyS');
     let yes=false;
     if(k==='KeyX'){id='';keys.clear();checkpoint();fx('close');return}
     msg='';
     if(k==='KeyR'){w.splice(0,w.length,...(d.start||[]));cursor=0;source=-1;msg='Reset. '+d.error}
     else if(dx||dy&&(d.order||d.capacity))cursor=(cursor+dx-dy+3)%3;
     else if(dy){
       const turn=i=>w[i]=(w[i]+dy+d.scale)%d.scale;
       if(id==='wheel'&&cursor===1){turn(0);turn(2)}
       else {turn(cursor);if(id==='winch'&&cursor<2)turn(cursor+1)}
     }else if(ok(k)){
       if(d.order){
         if(cursor!==d.order[w.length]){w.length=0;msg=d.error}
         else if(w.length+1===d.order.length)yes=true;
         else w.push(cursor)
       }else if(d.capacity){
         if(source===-1){
           if(w[cursor])source=cursor;
           else msg='That vessel is empty. Choose another.'
         }else{
           const amount=source===cursor?0:Math.min(w[source],d.capacity[cursor]-w[cursor]);
           w[source]-=amount;w[cursor]+=amount;source=-1;
           yes=w.every((n,i)=>n===d.target[i]);
           if(!yes&&w[2]===0)msg='Try another pour, or press R to start over.'
         }
       }else{
         yes=w.every((n,i)=>n===d.target[i]);if(!yes)msg=d.error
       }
     }else return;
     if(yes){
       // A reload during the first line after success must leave a
       // repeatable input, including the final pour or valve stroke.
       if(d.capacity)w.splice(0,w.length,...d.start);
       const done=id;id='';keys.clear();checkpoint();fx('turn');solved(done);return
     }
     fx(msg?'empty':ok(k)?'brass':'detent');checkpoint();
     api.live(msg||(d.order?value(cursor)+'. '+w.length+' of '+d.order.length:d.labels[cursor]+'. '+value(cursor)))
   }
   function draw(){
     const d=benches[id],w=work();
     c.save();c.imageSmoothingEnabled=true;c.drawImage(im[d.art],0,0,960,540);
     gradient(0,0,960,540,[[0,'#080717ee'],[.34,'#09061f97'],[.6,'#0d06289e'],[1,'#090619ff']]);
     sweep(1,-70,76,800,102,-.045);headline(d.title,48,78,660,64,-.045);
     type(d.hint,51,131,paper,0,858,2);
     d.labels.forEach((name,i)=>{
       const x=188+292*i;
       sweep(cursor===i?0:1,x-135,257,287,103,-.044);
       type(d.order?'0'+(i+1):name.toUpperCase(),x,216,gold,.5,235,3);
       banner(value(i),x,289,43,source===i?mint:paper,230,.5);
       if(source===i)type('POUR FROM',x,323,mint,.5,204,2)
     });
     if(d.order)type(w.length?w.map(i=>d.labels[i]).join('   /   ')+'   /   …':'Step 1 of '+d.order.length,480,348,gold,.5,844,2);
     type(d.clue,480,387,mint,.5,848,2);if(msg)type(msg,480,433,'#ffb590',.5,867);
     const hints=[['A D','Choose']];
     if(!d.order&&!d.capacity)hints.push(['W S','Turn']);
     hints.push(['E',d.order?'Use':d.capacity?(source===-1?'Lift':'Pour'):'Test'],['R','Reset'],['X','Leave']);
     I.keys(hints,491);c.restore()
   }
   return {open,key,draw,tick(){},active:()=>!!id,help:()=>id?benches[id].hint:'',
     state:()=>id?{lock:id,cursor,work:work().slice(),source,msg}:{}}
 }

 const roomBack={dir:'S',low:true};
 function shop(ctx,id,line){
   const {api,b,save}=ctx;
   if(b[id])return api.book('shop');
   api.say(line,()=>{save(id,false);api.book('shop')})
 }
 const local=ctx=>({
   hint:()=>ctx.api.tip(ctx.goal()),
   hear:(id,line)=>ctx.api.say(line,()=>ctx.save(id)),
   pay:(id,line,grant)=>ctx.api.say(line,()=>{ctx.b[id]=true;ctx.grant(grant)})
 });
 const safe=(p,b,who)=>!!(p.clears[who]||b.completed);
 function people(room,cast,t,near,api,b){
   const hero=(hero,x,y,dir='S',scale=1)=>cast.push({hero,x,y,dir,scale,stride:0});
   const npc=(resident,x,y,scale=1)=>cast.push({resident,x,y,scale});
   const line=JourneyCast.beat(api.lineKey);
   if(room==='pilgrim'&&!b.joined1){
     if(line==='saltLetter'||line==='saltDown'||line==='saltMap'){
       JourneyCast.set(cast,t,[1,780,450,'W'],[0,673,456,'E'],[2,733,517,'N'])
     }else hero(1,917,177,'S',.89)
   }
   if(room==='boughAfter'){npc(0,839,360);npc(1,949,479)}
   if(room==='lanterns'&&!b.joined3){
     if(['leafHands','leafMarks','leafHome','leafNames'].includes(line)){
       JourneyCast.set(cast,t,[0,399,640,'E'],[1,325,710,'E'],[2,485,721,'N'])
     }
     hero(3,524,631,'W');
     hero(3,379,420,'S',.62);hero(3,308,546,'E',.58)
   }
   if(room==='crossing'){
     if(!b.families){hero(3,377,407,'E',.67);hero(3,1308,414,'W',.67)}
     if(b.families||['leafCall','leafSmall','leafTall'].includes(line)){
       const kids=b.families?b.childrenFirst:line==='leafSmall';
       // Bryn stays at the head of the path. Tansy takes the other end.
       // Leave the center lane clear as the two groups change places.
       cast.push({resident:3,sheet:'keepers',x:657,y:394});
       npc(3,1024,291);
       const low=kids?473:325,high=kids?337:462;
       npc(0,713,low,.69);
       cast.push({resident:1,sheet:'keepers',x:979,y:low+39,scale:.68});
       npc(5,613,high,1.02);
       npc(2,1076,high+28)
     }
   }
   if(room==='loft'&&!b.joined4){
     if(['deepUp','deepWheel','deepHand'].includes(line))
       JourneyCast.set(cast,t,[4,737,451,'E'],[0,925,492,'W'],[2,832,572,'N'],[1,653,565,'E'])
     else hero(4,737,451,'E',.86)
   }
   if(room==='pressure'&&!b.joined5){
     if(['deepVesper','deepSuit'].includes(line))
       JourneyCast.set(cast,t,[5,557,696,'E'],[4,676,696,'W'],[2,615,770,'N'])
     else hero(5,557,696,'E')
   }
   // Keep the witnesses by the cylinder through the recording, confession,
   // and the two cutaway conversations, regardless of combat lineup.
   if(room==='pressure'&&['deepCylinder','deepBelow','deepLoss','deepAnswer','deepPipe','deepRear','deepEngine'].includes(line))
     JourneyCast.set(cast,t,[4,760,493,'E'],[5,900,477,'W'],[1,655,573,'E'],[0,1010,561,'W'],[2,803,611,'N'],[3,913,614,'N'])
 }
 function light(room,t,shine,lamp,api,b){
   const p=Math.sin(t*2.3);
   if(room==='pilgrim'){shine(1036,259,112+8*p);shine(1426,157,78,'#ffde7e');shine(308,266,96)}
   if(room==='saltmead'){shine(861,332,106+12*p);shine(566,323,87);shine(119,222,148,'#81fcff')}
   if(room==='boughAfter')for(let i=0;i<7;i++)shine(1093+54*i,514+22*i,35+6*Math.sin(t*3+i));
   if(room==='lanterns')for(let i=0;i<3;i++){
     const a=t*.41+i*2.094;
     lamp(415+104*Math.cos(a),462+112*Math.sin(a),t+i,1.08)
   }
   if(room==='crossing'){
     shine(227,302,150+p*17,b.amber?'#ffd379':'#ffa344');shine(1441,300,152+p*17,b.blue?'#7bfcff':'#6696ff');
     if(b.families)for(let i=0;i<5;i++)lamp(709+64*i,240+5*Math.sin(i+t),t+i,1.22)
   }
   if(room==='beacon'){shine(288,108,178+9*p,'#ffcc65');shine(619,307,72)}
   if(room==='loft')shine(837,283,118,'#ffbe6d');
   if(room==='pressure'){
     for(let i=0;i<7;i++)shine(685+50*i,233,26+11*Math.sin(t*4+i),b.cylinder?'#b8fcff':'#ffbd63');
     for(const x of [421,1267])shine(x,178,158+20*p,'#47e9ff')
   }
 }


 const kit=CrossingRooms[7].kitBoat;
 Crossings[9]={
   rooms:{
     pilgrim:{name:'Pilgrim Sound   ·   The dry platform',art:'pilgrim',scale:1.12,spawn:[835,803],
       bounds:[[484,939],[334,866],[114,782],[41,686],[21,540],[87,396],[547,396],[629,414],[775,412],[980,390],[1536,390],[1620,419],[1650,652],[1527,804],[1223,927]],
       stops:[
         ['outfitter',315,420,91,311,278,'Kit’s outfitter'],['office',1034,424,95,1035,262,'Call up to Sable'],
         ['coil',563,438,68,580,379,'Take the rope'],['crane',742,451,88,710,317,'Work the winch'],
         ['upperBell',1309,412,81,1428,128,'Ring the upper bell'],['steps',1496,408,87,1498,312,'Steps to Saltmead']
       ],mobs:[['voyageWild12',1166,650,88]]},
     kitBoat:{...kit,stops:kit.stops.map(([id,x,y,r,g,h,name])=>[id,x,y,r,g,h,id==='supper'?'The fare box':name])},
     saltmead:{name:'Saltmead   ·   The drowned square',art:'saltmead',scale:1.13,spawn:[836,788],
       bounds:[[382,937],[381,835],[88,765],[45,658],[92,465],[164,405],[1494,405],[1491,577],[1585,652],[1496,745],[1281,829],[1281,938]],
       stops:[
         ['capstan',1442,511,103,1580,431,'Ease the capstan'],['lowerBell',157,477,91,91,281,'The quay bell'],
         ['oven',543,437,88,569,304,'The bakery tiles'],['survey',862,437,96,865,307,'Read the survey'],
         ['platform',832,876,72,832,907,'Up to the station']
       ],mobs:[['leviathan',836,636,134],['voyageWild13',399,626,85]]}
   },
   games,people,light,cover:'pilgrim',score:'lost',boss:'leviathan',won:'saltWon',
   revisit:['saltmead',833,741],encounters:{voyageWild12:'parasol',voyageWild13:'ray'},
   arrival(b,api){
     return {pilgrim:['saltTrain',api.flag('scarf')?'saltScarf':'saltNote'],saltmead:'saltSquare',
       kitBoat:['saltShop',api.flag('warnPilots')?'saltPilots':'saltWorks']}[b.room]
   },
   camera(room,hero,api,b){
     if(room==='pilgrim'&&['saltDown','saltLetter','saltMap'].includes(JourneyCast.beat(api.lineKey)))return JourneyCast.frame(730,468,1.05);
     if(room==='pilgrim'&&['saltScarf','saltNote','saltAsk','saltWinch'].includes(api.lineKey))return {x:277,y:0,z:.833}
   },
   goal(b,p){
     if(b.room==='kitBoat')return !b.kit?['kit','Talk to Kit at the counter.']:['out','Go south to the platform.'];
     if(b.room==='pilgrim'){
       if(!b.office)return ['office','Call up to the roof at the booking office.'];
       if(!b.coil)return ['coil','Pick up the rope beside the winch.'];
       if(!b.joined1)return ['crane','Lower the hook to Sable at the winch.'];
       return ['steps',b.survey?'Go back down to Saltmead.':'Take the stairs by the bell on the far right.']
     }
     if(!safe(p,b,'leviathan'))return !b.capstan?['capstan','Defeat Leviathan. The capstan gives a head start.']:['lowerBell','Release the loops at the quay bell on the left.'];
     return b.survey?['platform',b.chartPublic?'Meet the pilots at the south steps.':'Take the south steps to the towpath.']:['survey','Read the survey at the open book in the square.']
   },
   point(id,b,p){
     if(id==='out')return roomBack;
     if(id==='platform')return b.survey?{...roomBack,label:b.chartPublic?'Board the pilots’ boat':'Walk to Underbough'}:roomBack;
     if(['lowerBell','capstan'].includes(id)&&(b.prepared||safe(p,b,'leviathan')))return false;
     if(['office','coil','supper','screw','upperBell','oven','capstan','survey'].includes(id)&&b[id])return false;
     if(id==='crane'&&b.joined1)return false;
     return {}
   },
   notes(b,p,api){
     return [
       ['Hush’s letters',b.joined1?'Five left. Morrow’s goes to Underbough.':'Sable, Pilgrim Sound booking office.'],
       b.office&&!b.joined1&&['Station winch','Two up, three across, one down. Work from the left.'],
       b.joined1&&['Saltmead','The name was scraped off both charts.'],
       b.upperBell&&['Upper bell','Two strokes. No answer from the quay.'],
       b.seen_saltmead&&['Leviathan',p.clears.leviathan?'The iron ring broke.':b.prepared?'The signal rope came loose. Strike first.':'Give the drum slack. Work from the tail to the jaw.'],
       b.survey&&['The first return','Only the station was dry. The quay lay thirty feet below.'],
       b.survey&&['Chart',b.chartPublic?'The pilots have the bearings.':'Sealed for the Saltmead families.']
     ].filter(Boolean)
   },
   visit(id,ctx){
     const {api,b,p,save,place,open,finish}=ctx,{say,choose}=api,{hint,hear,pay}=local(ctx);
     switch(id){
       case 'outfitter':return place('kitBoat');
       case 'kit':return shop(ctx,'kit','saltTrade');
       case 'supper':return pay(id,'saltFare','cache9');
       case 'screw':return hear(id,'saltBottle');
       case 'out':return place('pilgrim',326,471,'E');
       case 'office':return hear(id,'saltAsk');
       case 'coil':return b.office?hear(id,'saltLine'):hint();
       case 'crane':return b.coil?say('saltWinch',()=>open('winch')):hint();
       case 'upperBell':return hear(id,'saltBell');
       case 'steps':return b.joined1?place('saltmead'):hint();
       case 'oven':return hear(id,'saltOven');
       case 'capstan':return hear(id,'saltCapstan');
       case 'lowerBell':return b.capstan?say('saltLoose',()=>open('free')):hint();
       case 'survey':
         if(!safe(p,b,'leviathan'))return hint();
         return say(['saltSurvey','saltDecide'],()=>choose('Who gets the chart?',['The pilots','The families'],i=>{
           say(i?'saltPrivate':'saltRadio',()=>{b.chartPublic=!i;save('survey')})
         }));
       case 'platform':
         if(!b.survey)return place('pilgrim',1463,449,'W');
         return say(b.chartPublic?'saltSail':'saltWalk',finish)
     }
   },
   solve(which,{api,join,b,grant}){
     if(which==='winch')return api.say(['saltDown','saltLetter','saltMap'],()=>join(1));
     api.say('saltFree',()=>{b.prepared=true;grant('prep9')})
   },
   carry:b=>({chartPublic:b.chartPublic}),
   ending:b=>['SABLE   /   FIVE LETTERS LEFT','A Light in the Trees',b.chartPublic?'The pilots have promised a boat.':'The towpath runs all the way to Underbough.']
 };
 Crossings[10]={
   rooms:{
     boughAfter:{name:'Underbough   ·   The relief landing',art:'boughAfter',scale:1.04,spawn:[748,865],
       bounds:[[640,931],[647,782],[322,624],[73,517],[32,394],[50,320],[110,333],[113,446],[251,475],[398,431],[485,438],[614,469],[702,421],[796,370],[894,346],[927,440],[973,456],[961,554],[1053,599],[910,755],[850,789],[846,931]],
       stops:[['workshop',400,466,84,392,325,'Tansy’s workshop'],['inn',857,384,82,861,264,'The Copper Cap'],['rag',937,500,73,976,399,'The signal flag'],['west',83,413,85,58,303,'Lantern Grove']]},
     counter:{...GrovePlaces.counter,stops:GrovePlaces.counter.stops.map(([id,x,y,r,g,h,name])=>[id,x,y,r,g,h,id==='parcel'?'A purse of fares':name])},
     lanterns:{...GrovePlaces.grove,scale:1.1,stops:[
       ['pool',447,668,96,517,551,'Talk to Morrow'],['stone',205,410,76,178,302,'The river stone'],
       ['cache',1386,382,84,1440,262,'The lunch box'],['treeDoor',831,193,91,834,113,'Path to the bridge'],
       ['village',820,888,77,813,916,'Underbough']
     ],mobs:[['voyageWild14',1137,535,90]]},
     crossing:{name:'The root bridge',art:'rootBridge',scale:1.1,spawn:[836,797],
       bounds:[[639,938],[710,748],[385,669],[199,586],[144,543],[318,523],[348,356],[668,252],[803,195],[897,217],[1121,251],[1304,358],[1348,507],[1482,542],[1307,671],[951,754],[1022,938]],
       stops:[
         ['amber',372,448,99,227,285,'The amber basket'],['blue',1277,445,98,1444,286,'The blue basket'],
         ['families',829,246,97,837,148,'Call to Bryn'],['lamps',950,707,76,967,682,'The old lamps'],
         ['back',832,886,66,834,907,'Return to the grove']
       ],mobs:[['briar',835,522,137],['voyageWild15',1132,621,81]]}
   },
   games,people,light,cover:'rootBridge',score:'grove',boss:'briar',won:'leafWon',
   revisit:['crossing',810,383],encounters:{voyageWild14:'coffin',voyageWild15:'parasol'},
   arrival(b,api){
     return {boughAfter:['leafLanding',api.flag('chartPublic')?'leafBoat':'leafBoot'],lanterns:'leafPool',crossing:'leafBridge'}[b.room]
   },
   goal(b,p){
     if(b.room==='boughAfter')return !b.tansy?['workshop','Show Tansy the ticket at the left mushroom house.']:['west','Follow the stepping stones west to Lantern Grove.'];
     if(b.room==='counter')return !b.tansy?['tansy','Ask Tansy about the lamp ticket.']:['out','Take Bryn’s drawing to the grove.'];
     if(b.room==='lanterns')return !b.joined3?['pool','Help Morrow by the pool on the left.']:['treeDoor','Take the path north to the root bridge.'];
     if(!safe(p,b,'briar'))return !b.amber?['amber','Defeat the Briar King. Light the baskets for a head start.']:['blue','Fill both baskets at the blue light on the right.'];
     if(!b.families)return ['families','Call to Bryn at the far end of the bridge.'];
     return !b.lamps?['lamps','Read the brass lamps at the south end of the bridge.']:['families','Leave through the arch for Lantern Bay.']
   },
   point(id,b,p){
     if(['out','back','village'].includes(id))return roomBack;
     if(['inn','rag','armor','parcel','stone','cache','amber','lamps'].includes(id)&&b[id])return false;
     if((id==='blue'||id==='amber')&&(b.prepared||safe(p,b,'briar')))return false;
     if(id==='pool'&&b.joined3)return false;
     if(id==='tansy'&&b.tansy)return {label:'Trade with Tansy'};
     if(id==='families'&&b.families)return b.lamps?{label:'Leave for Lantern Bay'}:false;
     return {}
   },
   notes(b,p,api){
     return [
       ['Saltmead',api.flag('chartPublic')?'Pilots are checking the steps.':'Tansy has the sealed chart.'],
       ['Hush’s letters',b.joined3?'Four left. Orrik’s goes to Lantern Bay.':'Morrow, by the pool, Underbough.'],
       b.tansy&&['Bryn’s drawing','A loaf in the oven, a boat on the river, a bird on the roof.'],
       b.joined3&&['The old lamps','Morrow painted the baker’s lamps. Her family’s names run round the rims.'],
       b.seen_crossing&&['Briar King',p.clears.briar?'He left us his crown.':b.prepared?'The basket lights have him distracted.':'Three measures for amber, six for blue.'],
       b.families&&['The crossing',b.childrenFirst?'The little girl in yellow went first.':'The parents made a railing.'],
       b.lamps&&['The punched tickets','Both lines end at Lantern Bay. Only one is on the survey.']
     ].filter(Boolean)
   },
   visit(id,ctx){
     const {api,b,p,save,place,open,finish}=ctx,{say,choose}=api,{hint,hear,pay}=local(ctx);
     switch(id){
       case 'workshop':return place('counter');
       case 'inn':return hear(id,'leafInn');
       case 'rag':return hear(id,'leafRag');
       case 'west':return b.tansy?place('lanterns'):hint();
       case 'out':return place('boughAfter',383,477,'W');
       case 'tansy':
         if(b.tansy)return api.book('shop');
         return say(['leafTansy',api.flag('chartPublic')?'leafChart':'leafSecret','leafRoll'],()=>save('tansy'));
       case 'armor':return hear(id,'leafArmor');
       case 'parcel':return pay(id,'leafParcel','cache10');
       case 'pool':return say(['leafHands','leafMarks'],()=>open('marks'));
       case 'stone':return b.joined3?hear(id,'leafStone'):hint();
       case 'cache':return hear(id,'leafBox');
       case 'treeDoor':return b.joined3?place('crossing'):hint();
       case 'village':return place('boughAfter',114,483,'E');
       case 'back':return place('lanterns',839,274,'S');
       case 'amber':return hear(id,'leafAmber');
       case 'blue':return b.amber?say('leafBlue',()=>open('baskets')):hint();
       case 'families':
         if(!safe(p,b,'briar'))return hint();
         if(b.lamps)return say('leafLeave',finish);
         return say('leafCall',()=>choose('Who crosses first?',['Children','Parents'],i=>{
           say(i?'leafTall':'leafSmall',()=>{b.childrenFirst=!i;save('families')})
         }));
       case 'lamps':return b.families?hear(id,'leafRims'):hint()
     }
   },
   solve(which,{api,join,b,grant}){
     if(which==='marks')return api.say(['leafHome','leafNames'],()=>join(3));
     api.say('leafOff',()=>{b.prepared=true;grant('prep10')})
   },
   carry:b=>({childrenFirst:b.childrenFirst}),
   ending:b=>['MORROW   /   FOUR LETTERS LEFT','The Weight of Water',b.childrenFirst?'The children crossed first.':'The parents held the crossing.']
 };


 Crossings[11]={
   rooms:{
     beacon:{name:'Lantern Bay   ·   The relief pier',art:'bayAfter',scale:.91,spawn:[1187,557],
       bounds:[[681,934],[680,822],[612,757],[687,720],[614,556],[346,516],[191,461],[290,426],[737,384],[882,301],[1032,300],[1158,371],[1634,384],[1634,438],[1244,448],[1247,605],[1104,605],[1104,439],[945,443],[877,644],[890,770],[900,937]],
       stops:[
         ['tower',307,451,93,303,339,'Orrik’s loft'],['stores',657,752,84,623,691,'Nell’s chandlery'],
         ['bells',624,433,83,615,284,'Read the pilot bells'],['dive',1190,563,86,1216,528,'Steps to the sounding gallery']
       ],mobs:[['voyageWild16',1511,417,77]]},
     supplies:{...SoundRooms.supplies},
     loft:{...SoundRooms.loft,stops:[
       ['clock',836,536,127,857,322,'Free Orrik’s claw'],['bed',344,588,112,167,436,'The spare bed'],
       ['toy',1325,589,115,1494,495,'Listen to the clockwork crab'],['down',835,859,82,833,886,'Down to the bay']
     ]},
     pressure:{name:'The sounding gallery',art:'soundingGallery',scale:1.16,spawn:[837,800],
       bounds:[[670,936],[663,799],[307,756],[96,678],[78,532],[116,430],[745,428],[1454,431],[1510,388],[1576,403],[1611,562],[1578,685],[1372,744],[1001,799],[1007,937]],
       stops:[
         ['vesper',591,723,93,555,599,'Give Vesper her letter'],['red',307,476,91,317,322,'The inlet wheel'],
         ['blue',1376,466,86,1380,317,'The drain valve'],['cylinder',837,455,90,828,297,'Play the cylinder'],
         ['rail',1549,423,81,1566,234,'The Drowned Line'],['up',834,888,60,831,914,'Return to the bay']
       ],mobs:[['diver',835,645,131],['voyageWild17',1268,618,83]]}
   },
   games,people,light,cover:'soundingGallery',score:'lost',boss:'diver',won:'deepWon',
   revisit:['pressure',1493,538],encounters:{voyageWild16:'ray',voyageWild17:'coffin'},
   hidden:(slot,b)=>slot==='diver'&&!b.joined5,
   arrival(b,api){
     return {beacon:['deepArrival',api.flag('childrenFirst')?'deepGirl':'deepMothers'],loft:'deepUp',pressure:'deepRoom'}[b.room]
   },
   goal(b,p){
     if(b.room==='beacon'){
       if(!b.bells)return ['bells','Listen to the pilot bells beside the lighthouse.'];
       return !b.toy?['tower','Go inside the lighthouse to the west.']:['dive','Descend from the low pier east of the bells.']
     }
     if(b.room==='supplies')return !b.nell?['nell','Ask Nell about Orrik.']:['leave','Head back to Lantern Bay.'];
     if(b.room==='loft')return !b.joined4?['clock','Free Orrik at the middle wheel.']:!b.toy?['toy','Listen to the clockwork crab on the right.']:['down','Take the stairs back down to the bay.'];
     if(!b.joined5)return ['vesper','Deliver Vesper’s letter by the left rail.'];
     if(!safe(p,b,'diver'))return !b.red?['red','Defeat the Diver. Turn the valves for a head start.']:['blue','Release the pressure at the blue valve on the right.'];
     return b.cylinder?['rail','Go through the railway arch on the far right.']:['cylinder','Listen to the cylinder beneath the seven pipes.']
   },
   point(id,b,p){
     if(['up','down','leave'].includes(id))return roomBack;
     if(id==='dive'&&!b.toy)return false;
     if(['bells','bed','toy','oil','rope','red','cylinder'].includes(id)&&b[id])return false;
     if(id==='clock'&&b.joined4||id==='vesper'&&b.joined5)return false;
     if(['red','blue'].includes(id)&&(!b.joined5||b.prepared||safe(p,b,'diver')))return false;
     return {}
   },
   notes(b,p){
     return [
       ['Hush’s letters',b.joined5?'Two left. Noll, then Hush.':b.joined4?'Three left. Vesper’s is next.':'Four left. Deliver Orrik’s first.'],
       b.bells&&['Pilot bells','Two on the sea side, three on the river side.'],
       b.toy&&['The lower line','Orrik kept a recording under the pier. Vesper followed the fourth note.'],
       b.joined5&&['The Diver',p.clears.diver?'Water poured from the broken faceplate.':b.prepared?'The pressure is down. Strike while he’s slow.':'Inlet, drain, inlet, pin.'],
       b.cylinder&&['Saltmead','The Archive opened every door. Only the upper landing was dry.'],
       b.cylinder&&['Orrik’s cylinder','The bell drowned out a warning from the quay. Each home needs to answer.'],
       b.cylinder&&['The Drowned Line',b.carFirst?'Noll heard Vesper in the rear coach.':'The driver answered Vesper from the engine.']
     ].filter(Boolean)
   },
   visit(id,ctx){
     const {api,b,p,save,place,open,finish,join}=ctx,{say,choose}=api,{hint,hear,pay}=local(ctx);
     switch(id){
       case 'stores':return place('supplies');
       case 'leave':return place('beacon',733,746,'N');
       case 'nell':return shop(ctx,'nell','deepNell');
       case 'oil':return pay(id,'deepOil','cache11');
       case 'rope':return hear(id,'deepRope');
       case 'bells':return hear(id,'deepBells');
       case 'tower':return b.bells?place('loft'):hint();
       case 'clock':return say('deepWheel',()=>open('wheel'));
       case 'toy':return b.joined4?hear(id,['deepToy','deepHear']):hint();
       case 'bed':return b.joined4?hear(id,'deepBed'):hint();
       case 'down':return place('beacon',346,460,'E');
       case 'dive':return b.toy?place('pressure'):hint();
       case 'up':return place('beacon',1196,518,'N');
       case 'vesper':return say(['deepVesper','deepSuit'],()=>join(5));
       case 'red':return hear(id,'deepRed');
       case 'blue':return b.red?say('deepBlue',()=>open('drain')):hint();
       case 'cylinder':
         if(!safe(p,b,'diver'))return hint();
         return say(['deepCylinder','deepBelow','deepLoss','deepAnswer','deepPipe'],()=>choose('Which end do we call?',['Rear coach','Engine'],i=>{
           say(i?'deepEngine':'deepRear',()=>{b.carFirst=!i;save('cylinder')})
         }));
       case 'rail':return b.cylinder?say('deepRide',finish):hint()
     }
   },
   solve(which,{api,join,b,grant}){
     if(which==='wheel')return api.say('deepHand',()=>join(4));
     api.say('deepDry',()=>{b.prepared=true;grant('prep11')})
   },
   carry:b=>({carFirst:b.carFirst}),
   ending:b=>['ORRIK AND VESPER   /   TWO LETTERS LEFT','The Last Train In',b.carFirst?'Noll is waiting by the rear door.':'The driver has set the brake.']
 };
})();

