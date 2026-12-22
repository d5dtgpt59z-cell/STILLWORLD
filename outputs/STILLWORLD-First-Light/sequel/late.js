// The Drowned Line, Orison and the Archive. Locations use native art coordinates.
(()=>{
'use strict';
Object.assign(ChapterLines,{
lTrain:`A0 Hold the pipe to your ear. I’ve got somebody.`,
lTrainRear:`G0 Don’t turn the water off. I’m in it.
V1 Noll.
A1 I knew it was worth keeping the line to the rear carriage open.
G0 Could somebody take the basket off my head?`,
lTrainFront:`C0 The fireman’s waving at us through the glass. Can he hear you?
A0 Yes. I kept the pipe open to the engine.
A0 He says there’s somebody taking tickets in the last carriage.
P0 I’d better have a word. We didn’t buy any.`,
lBasket:`G0 Oh, thank you. I was beginning to think I’d have to eat my way out.
P0 You’re full of brass.
G0 Thirty-one coat checks. Three halfpennies. A dinner fork I’m rather fond of.
G4 I had to put them somewhere. Every time the train comes to a stop the passengers get back on.
V0 How many times?
G0 That little boy’s had seven birthdays. All today.`,
lNoll:`P0 One for Noll. Care of the lost property office, wherever it may be.
G0 Try the pocket under your elbow.
P0 That’s inside you.
G0 Yes. I keep a dry patch for forms.
P0 Sign for it, please.
G0 You’ll have to fish the pen out afterwards.
A0 The wheels have stopped. What can you hear?
G0 A fork landing on a plate. Somebody’s having their dinner.
P1 Six signed. One left for Hush.`,
lBess:`90 Leave that seat, would you? I’m keeping it for my boy.
V0 Sorry. Are you going all the way to Orison?
90 Right into the night office. Bess, from the bakery. I want the name of whoever opened our doors.
S0 Saltmead.
90 We had water up to that shelf. I floated my boy out in a bread tin.
A0 There’s a knock on this cylinder, just under the bell. Would you listen?
90 How many times have you played it?
A4 I lost count.
90 Well, I’ve only heard it once. Give it here.`,
lBoat:`90 Hear that scrape? That’s the tin catching the latch. I had to tip it sideways to get him through.
G0 I found this little green boat behind the cushions. Is it his?
90 He made it for me. Somebody caught him at the window. I saw them take him up the steps.
P0 Here’s a purse too.
90 That’s the fireman’s. He lent me his coat.
V0 Will you tell them what you told us?
90 Will they let me finish?`,
lCase:`P0 Thirty-one receipts. All made out to the person who found the owner.
G0 That’s a great deal of money.
P0 It’s yours. You’ve accounted for every seat in the carriage.
G1 May I buy the fork?`,
lCup:`M0 His tea’s still hot.
A0 Put your hand over it.
M0 I am. The steam’s wet on the bottom of my hand and dry on the top.
A0 Yes. That’s where the minute ends.`,
lSiding:`C0 The spur into Saltmead’s gone. See the iron curl up out of the sea?
S0 The high line to Orison is still there. We can back onto it.
P3 We’ll have to get past the Conductor.
G0 Oh, I wondered who that ticket punch belonged to.`,
lCheck:`P0 The Conductor counts people off the train by the things they leave behind.
G0 He’s got three people still out on the platform. One of them’s him.
S0 Put the owners’ names beside the belongings. That should clear the steps.`,
lChecked:`G0 Your ticket punch, sir.
P0 He’s put a little hole in your hat.
G1 It’s a star. Quick, while he’s clipping the rest!`,
lFought:`P3 Oh dear. We’ve bent the punch.
C0 Let me get a claw under it. There.
G0 He’s clipping everybody’s tickets again. I think we can go.`,
lSpur:`S0 What do you call a station where the trains go past without stopping?
V0 We used to call it Larkwell.
S1 They only stopped if you stood in the way?
V1 I used to wave Dad’s scarf. Never failed.`,
lHose:`C0 There’s a loose coupling on the air line. Hold on to the red handle.
G0 I can get into the joint. Tell me if you can still hear a hiss.
A0 All clear.
C1 Right. Now tell me how to get you out.
G1 I’ve come out the other end.`,
lCab:`C0 There’s just enough pressure in the line to get us up that grade.
P0 What if we don’t make it?
C0 I’d like you to keep that question to yourself until we do.`,
lCoal:`M0 Someone’s drawn a door here in coal.
90 My boy. He likes to give things a way out.
M0 Even the fire?
90 Especially the fire.`,
lSteam:`C0 Two pounds in the boiler. Two in the brake line. Three to sound the whistle.
A0 Three for a whistle?
C0 It’s got to carry all the way to Orison.`,
lReady:`A0 There it goes. A high note, a low one, then a high one again.
P0 Look up on the roof of the old station.
V0 The lamp we saw from the arcade.
A1 They’ve answered.`,
lOffer:`90 How long does that machine in the office give you?
G0 One entry. Then the page turns.
90 Let me have your hand, Vesper.
A0 Here?
90 On the handle. When I squeeze, you stop. Even if there’s a roomful of people telling you to go on.
A0 All right.
90 Try it.
A0 Like that?
90 Good. Now, which of us goes first?`,
lVoice:`90 I’ll tell them myself. You can play it after.
V0 I’ll be there when you do.`,
lRecord:`90 Let them hear him getting out. Stop it there. I’ll tell them why I had to let him go.
A0 I’ve marked the place with my thumbnail.`,
lOrison:`P0 All aboard for Orison. Mind the step.
G0 That’s my line.
P1 Sorry.
G1 Mind the step.`,
nArrival:`P0 Orison. Night office. Please put your bags against the wall.
G0 I’ve poured myself into the umbrella stand. Somebody give me a hand when you’re ready.
S0 The listening tube’s open, Bess.`,
nWitness:`90 My name’s Bess. I kept the oven on the low quay at Saltmead. I’m the one who asked them to wait.
X0 Reason for delay?
90 Water. Above the latch. You’ll hear it in a minute.
A0 Here’s the cylinder. Hold the page open, Venn.
U0 Saltmead station. Upper landing dry.
90 There! That’s the tin going through. The boy inside it is called Tom.`,
nWax:`A0 That’s the first bell. Here comes the other sound.
X0 Obstruction in the line.
90 That’s my boy. His name’s Tom. Put that in your book.
90 My name’s Bess. I told you to wait. Play it again, Vesper.
90 Hear me now? “We’re still up to our waists. Please wait.”`,
nListen:`C0 That’s my signature on the survey. I took the readings at the station. I never went down to the quay.
90 Then draw a line there. Let them see exactly where you stopped.
C0 May I borrow that pen?
X0 Supplementary evidence received. Refer to the night clerk.
V0 That sleeve just moved. Look by the chute.`,
nLetter:`P0 Last one. “Hush, at the night office. To be delivered into my own hands.”
J0 Return to sender.
G0 Go on. Turn your hand the other way.
J0 The sender is away from the desk.
P4 I’ve walked all the way round the world. I’d like to sit here till the sender gets back.
J0 There’s no chair on that side.
P0 I can wait on the floor.
J4 Please come round to this side.
V0 What’s on the slip?`,
nName:`J0 Hush.
P1 That’s a good strong H. Just like the one you put in the book.`,
nAll:`J0 Eight hands. One household.
P1 Just like you drew it in the book. See the little bit sticking out? That’s my thumb.`,
nLast:`J0 Does delivery require a signature?
P0 It does.
J0 Hush.
P0 You can put the pen down now.
J1 I’d like to write another word.
G0 Which one?
J1 Here.`,
nPencil:`V0 Your pencil. I promised I’d bring it back.
J0 Keep it.
V1 You sent me halfway across the valley with this thing.
J1 You were right outside the door.`,
nClaims:`S0 These are the same requests we found before. Every time a family asks to go home the office sends the page straight back here.
J0 I sent them back here.
P0 Even after we got the seals?
J0 I knew how high the water was.
90 Who told you?
J0 I went to see.
90 Where did you stand?
J0 Halfway up the steps. There was flour on the water.
90 I had twelve sacks in that room.
J4 I could see someone at the window.
90 I could see you too.`,
nStamp:`90 Next time you write down what you saw. Send it down the steps to me. I can make up my own mind.
J0 Where shall I leave space for the answer?
P0 We could walk a copy to each door. Or Ivo can put one sheet of paired paper on the ferry and one in every hall.
M0 Leave a little space below the answer as well.
J0 For a correction?
M0 For Thursday. I’ve quite often changed my mind by Thursday.`,
nHands:`G0 How many doors?
J0 I’ll take the ones in the rain.
P0 You like that, don’t you?
J1 Very much.`,
nPair:`S0 Every change at home will show up on the ferry sheet.
90 Does that include spelling mistakes?
P0 I think a few would be helpful.`,
nPress:`J0 Spare copies. One for Dyers’ Row. Two for Mill Lane. None for Bell Hill.
V0 Why two for Mill Lane?
J0 I remember one of the houses there. The boy was always asking for paper.
V1 I used to make boats.`,
nPrinted:`A0 Listen. You can hear the press all along the street.
J0 The last one is for you.
V0 It’s blank.
J1 For a boat.`,
nStreet:`M0 There are oranges all over the square.
G0 I can fetch them. I’ll have to go under that gate.
P0 Go and see Ivo first. He’s got the red and white awning.`,
nIvo:`E0 Hush! I’ve been keeping a kettle on. Every time I hear the door I think it’s my sister.
J0 She came to Saltmead with me.
E0 You never told me that.
J0 I couldn’t write her name without signing it for her.
E0 Then don’t write it. Show me where she went.
J0 Upstairs. Above the bakehouse.
90 The attic. Of course. That’s the only bit that stayed dry.`,
nIvoHands:`E0 Take these pencils. I’ve asked my mother to keep the doors open while you make your round.
J0 I’ll bring your sister a pencil too.
E0 Make it one of the bent ones. She’s left-handed.`,
nIvoPair:`E0 Black side in, same as last time. Can I have the first pair?
P0 One for your sister?
E0 Yes. The other’s for my mother. I’d like her to sit down when she gets it.`,
nBuyer:`E0 If you’re going through the courts you’ll want to put something under that coat.
G0 Can I try on a pocket?`,
nPay:`E0 The night office paid for these in advance. There’s a fee if you do your own deliveries.
P0 You know what I’m going to do with it?
V0 Let me guess. A new strap for your bag?
P1 A little handle. For the next person who offers to help.`,
nLeft:`J0 For the left hand.
V0 Would you mind if I took one for Dad?
E0 I made him a pair last winter. Take as many as you need.`,
nDirect:`P0 Last door on the street. You knock, Hush.
J0 Your application to come home.
M0 She’s got it. Look at her face.
S0 She’s crossed out the date she wrote before.
P0 She wants to wait until her mother can get down the steps.
J1 I’ll come back tomorrow.`,
nInk:`A0 Hold the ferry sheet up to the light.
V0 The date’s disappearing.
P0 She’s changed her mind. Can she do that?
S0 She just did. There’s her new date coming through now.
J1 Ask again tomorrow.`,
nWindow:`J0 There.
E0 Mother, will you come here a minute? Look at the last line.
P0 “Tell Ivo if he’s kept my desk all this time I hope he’s dusted it.”
E1 I’ll have to go back.
90 He can borrow my apron.`,
nCourt:`P0 The Bailiff’s got every reply under its wing.
S0 It’s trying to balance a set of originals against their copies.
J0 Three signatures. Four sheets.
C0 We can lift the bar by hand if we can get those talons off it.`,
nWeight:`X0 Nine ounces. Originals only. A second impression of the same name carries no additional weight.
G0 I like a rule I can understand.`,
nWeigh:`V0 The copies have gone back to the families. What about the originals?
J0 I’ll take them to the Archive.
P1 It’s watching the scales. Now’s our chance.`,
nBreak:`A0 Is it hurt?
G0 It’s sitting on the beam. I’ve got the bar.
J0 All the originals. Every last sheet.`,
nExit:`P0 Anybody here good with boats?
V0 How big?
P0 About the size of an envelope.
V1 Fold the corners in. There. Give it to Bess for Tom.
90 He’ll want his first lesson from you.
S0 Bring the cylinder, Vesper. I’m going to show the Archive exactly where that door was.`,
oChart:`S0 Look. There’s a hole in the middle of the valley.
V0 Somebody’s been at it with a knife.
S0 You can see where they cut round Saltmead. I’ve done the same thing myself.
M0 On purpose?
S0 The captain tells you there’s no safe landing and you take it off the chart. On my first survey I took out a whole island.`,
oOpen:`P0 Those lights on the water are the pilots. They’ve got your chart and they’ve found the foot of the stairs.
S0 Ask them to read the tide mark back to us.`,
oShut:`P0 There’s a boy flying a blue flag on the low quay. He’s got a copy of your chart.
90 That’s my apron. Tom! Show them where the water comes to now.`,
oBook:`X0 Saltmead. No households remaining.
90 Turn back a page.
X0 One household. The bakehouse. Visitors in the loft.
V0 Is this Ivo’s sister? The clerk from the station?
J0 She took them up there. She sent me down to knock.
G0 You couldn’t reach the bell above the quay.
J0 I could reach the door.`,
oRoutes:`S0 The washhouse sits east of the bakehouse. Turn south there for the orchard, then east to the quay.
90 The road from the washhouse to the station is underwater. From the station you can still take the steps south to the quay.
M0 And that little path from the lock?
90 That runs north. You could smell my loaves halfway up it.`,
oAtlas:`S0 All six signs have to point to a way out. The ferry leaves the quay going east.
P0 Let me hold that end down.
S0 Thank you. Yes. I know my hand’s shaking.`,
oDry:`S0 There. That’s Saltmead.
U0 A change of address requires a witness.
90 I live there. I can take you to my door.
U0 I can no longer reach it.
V0 Run a line down to the lock. You can borrow our ears.`,
oLock:`K0 Took you long enough. Have a look at the tide board on the right before you ask me to put anybody on that boat.
G0 Kit, how long have you been standing there?
K0 Three turns of the tide. Or one very long turn.`,
oBoard:`C0 High water line’s two feet below the gate. Both landings dry.
S0 Any way to keep it there?
C0 With the lock shut, yes. You’ll need a hand on this lever till the last one’s through.
G0 Have mine. Don’t worry. I can reach.`,
oBell:`A0 I’m going to hold the copper line against the bell. Ring once if you can hear the people on the steps.
U0 I can hear them.
90 Tom? Are you up there?
A1 He says he’s got a tray of bread on his knees and can somebody come and help.
J0 And the clerk?
A0 Her hands are too full to wave.`,
oCash:`K0 Oh, good. A strong back.
V0 Where do you want these?
K0 Off the steps. They’re paying us by the sack to keep the whole landing clear.
V0 Why did they have to fill them with sand?
K1 If it was feathers you’d be doing it for nothing.`,
oWhich:`K0 Two safe ways up. One guide. I can get the first load out on the water or I can take the first families up the stairs.
S0 And the ones who need more time?
K0 We’ll still be here.`,
oHigh:`M0 I’ll take a rope up and put some roots down.
K0 Good. Tell them to take the left rail. I’ll follow with a lamp.`,
oLow:`K0 I’ll have them in the boat before you get to the gate.
G0 You might see a hand down there by the lever.
K0 Should I ask?
G1 Wave.`,
oGate:`U0 I counted every house in Saltmead before I opened a single door.
S0 How many below the station?
U0 The survey ends at the steps.
S0 Then you’ve got to the edge of my paper. Keep going.
U0 The last signal was the station bell.
A0 I can hear a second sound. Let the bell die away.`,
oLatch:`U0 Something caught on the latch.
90 A bread tin. I had to tip it. He had to turn his head.
U0 I tried to close the door again.
90 You did. You got my thumb.
U0 I’m sorry.
90 It bends now. Look.
U0 Can he turn his head?
90 I’d like to go and see. Open the gate, please.`,
oSentinel:`P0 The Sentinel’s taken every key off its hook.
C0 We can get them back if we break its grip.
J0 Or give it a different job.
V0 What job?
J0 Listen.`,
oKey:`J0 Read each answer back to the family who wrote it.
P0 We can do it the way you and your dad used to, Venn. One knock for another minute. Two to come in.
A0 There’s a speaking tube in the brown door on the right.`,
oKnocks:`A0 Listen to that. You’re getting the same answers back.
G0 He’s turned to look at the keys.
V0 Get to the chain before he turns back.`,
oSmash:`C0 Stand back. I’ve got the whole chain on this claw.
G0 I can put a key through each letter slot.
J0 From now on the key stays inside.`,
oReply:`J0 One signature from each family we could reach. These are the ones who want to stay.
U0 There was no place for that on the form.
S0 There is now. Room to change your mind, too.
U0 The family in the upstairs rooms wish to leave. The family below wish to wait. They share a stair.
V0 Can you ask the people downstairs if the others can go past?
U0 I can.
P0 We’ll wait.
U0 They say to keep to the wall. There’s a loose board.
V1 Good thing we asked.
U0 How will I know when to let the others through?`,
oByHand:`P0 We left a pencil at every door. Ask them to sign, then wait for a knock.
J0 Some of them like to draw.`,
oBySheet:`P0 We’ve kept the other sheet. If the ink moves at home, we’ll see it here.
J0 And wait for the knock.`,
oScarf:`V0 I can see the end of my scarf through the glass.
M0 Does that mean your dad’s home?
V0 It means I’ve left him something of mine to bring back.`,
oNote:`V0 My note’s still on the table.
M0 Can you see the writing?
V4 No. We left it with the kiss facing up.`,
oStep:`U0 Seven households on Mill Lane still share one circuit. I can’t turn it on for just one door.
C0 Show us what’s driving it.
U0 The bell walk. Across the water.
A0 Venn? The light behind the blue door’s still on.
V0 Leave it on. Come on, Pip.
P0 I’ll get the bag.`
});
// Each mechanism has its own save key. Commit on confirmation, never on preview.
function LateGames(api,b,solve){
  const {c,im,ok,keys,checkpoint,fx,live}=api;
  const {gradient,paper,mint,gold,ink,type,headline,banner,sweep,keys:guide}=MenuInk(c,im);
  const plans={
    check:['A seat for everyone','sidingLate',[0,0,0]],
    steam:['Seven pounds of steam','cabLate',[6,1,0]],
    press:['The carbon copies','indexHall',[0,0,0]],
    scale:['A fair hearing','scalesLate',[1,1,1,1]],
    path:['The missing shore','surveyLate',[0,1,1,0,1,0]],
    knocks:['An answer from inside','gateLate',[]]
  };
  const brass=['Boiler','Brake','Whistle'],marks=['None','One','Two'];
  const ledger=['Ticket punch','Boat','Purse'];
  const wards=['Dyers’ Row','Mill Lane','Bell Hill'];
  const evidence=['Rillport','Rillport copy','Bell Hill','Mill Lane'];
  const places=['Bakehouse','Washhouse','Station','Lock','Orchard','Quay'];
  const bearings=['North','East','South','West'];
  const knocks=['Wait','Come in','Wait','Wait','Come in'];
  const answers=['Wait. The baby’s asleep.','Come in. The door sticks.','Wait. I can’t find my shoes.','Wait. Mum’s on the stairs.','Come in. I’ve put the kettle on.'];
  let id='',cursor=0,msg='';
  const data=()=>b.mechanisms[id];
  function open(which){
    id=which;cursor=0;msg='';
    b.mechanisms??={};b.mechanisms[id]??=plans[id][2].slice();
    keys.clear();live(plans[id][0]+'. '+read());fx('open')
  }
  function read(){
    const v=data(),i=cursor;
    if(id==='check')return ['Fireman','Child','Conductor'][i]+'. '+ledger[v[i]];
    if(id==='steam')return brass.map((k,j)=>k+' '+v[j]).join(', ')+'. Selected '+brass[i]+'.';
    if(id==='press')return wards[i]+'. '+marks[v[i]]+'.';
    if(id==='scale')return evidence[i]+(v[i]?' counted.':' aside.');
    if(id==='path')return places[i]+'. '+bearings[v[i]]+'.';
    return answers[v.length]+' One knock to wait. Two to come in.'
  }
  function close(){keys.clear();id='';checkpoint()}
  function key(k){
    if(k==='KeyX'){close();fx('close');return}
    const v=data(),dx=Number(k==='KeyD')-Number(k==='KeyA'),dy=Number(k==='KeyS')-Number(k==='KeyW');
    if(!dx&&!dy&&!ok(k)&&k!=='KeyR')return;
    let win=false;
    msg='';
    if(k==='KeyR'){
      b.mechanisms[id]=plans[id][2].slice();cursor=0;msg='Ready to begin again.'
    }else if(id==='knocks'){
      if(!dx)return;
      const i=v.length,right=knocks[i]==='Come in';
      if((dx>0)===right){
        v.push(dx>0?2:1);win=v.length===knocks.length;
        fx('brass')
      }else msg=right?'Two taps give permission. Try this door again.':'One tap gives them more time. Try this door again.'
    }else if(id==='steam'){
      if(dx)cursor=(cursor+dx+3)%3;
      else if(dy){
        if(v[cursor]){
          v[cursor]--;v[(cursor+dy+3)%3]++;fx('brass')
        }else msg='That line is empty. Choose a fuller gauge.'
      }else{
        win=v.join()==='2,2,3';
        if(!win)msg='Match all three readings before you open the throttle.'
      }
    }else if(id==='scale'){
      if(dx)cursor=(cursor+dx+4)%4;
      else if(dy)v[cursor]=1-v[cursor];
      else{
        win=v.join()==='1,0,1,1';
        if(!win)msg=v[1]?'Two sheets bear the same signature. Set the copy aside.':'Count all three original replies.'
      }
    }else if(id==='path'){
      if(dx||dy)cursor=(cursor+dx+dy*3+6)%6;
      else{
        v[cursor]=(v[cursor]+1)%4;
        win=v.join()==='1,2,2,0,1,1';
        if(!win&&v[0]===1&&v[1]===2&&v[4]===1&&v[5]===1)msg='Point the station south to the quay and the lock north to the bakehouse.'
      }
    }else{
      if(dy)cursor=(cursor+dy+3)%3;
      else if(dx)v[cursor]=(v[cursor]+dx+3)%3;
      else{
        win=v.join()===(id==='check'?'2,1,0':'1,2,0');
        if(!win)msg=id==='check'?'A child built the boat. The punch belongs to the railway.':'One, then two. Leave the last sheet unmarked.'
      }
    }
    if(win){
      const which=id;
      if(which==='knocks')v.pop();
      if(which==='path')v[cursor]=(v[cursor]+3)%4;
      close();fx('turn');solve(which);return
    }
    fx(msg?'empty':'detent');checkpoint();live(msg||read())
  }
  function draw(){
    const [title,art]=plans[id],v=data();
    c.save();c.imageSmoothingEnabled=true;
    c.drawImage(im[art],0,0,960,540);
    gradient(0,0,960,540,[[0,'#050922fc'],[.48,'#0b1230b8'],[1,'#0a071b48']],true);
    gradient(0,0,960,540,[[0,'#09071a80'],[.28,'#0b082237'],[.46,'#07051ddd'],[.81,'#07051df3'],[1,'#060417']]);
    sweep(1,-105,74,790,89,-.04);headline(title,39,66,704,58,-.04);
    const center=(s,x,y,w=850,col=paper)=>type(s,x,y,col,.5,w);
    const item=(j,x,y,w,n,label)=>{
      const active=j===cursor;
      if(active)sweep(0,x-w/2,y+15,w,54,-.034);
      banner(n,x,y+24,32,active?paper:mint,w-20,.5);
      if(label)center(label,x,y+40,w-6,active?gold:paper)
    };
    let hints;
    if(id==='steam'){
      center('Move one pound to the gauge on either side.',480,130);
      brass.forEach((n,j)=>{
        const x=215+j*266;
        center(n,x,188,218,gold);
        item(j,x,262,206,String(v[j]),'Target   '+[2,2,3][j]);
        for(let u=0;u<7;u++){
          const color=u<v[j]?(v[j]===[2,2,3][j]?mint:gold):'#646880';
          gradient(x-87+u*26,231,17,10,[[0,color],[1,color]])
        }
      });
      hints=[['A D','Gauge'],['W','Send left'],['S','Send right'],['E','Start']]
    }else if(id==='check'||id==='press'){
      const rail=id==='check';
      center(rail?'Whose belongings prove they made it aboard?':'Mark only the sheets that need a carbon copy.',480,129);
      const rows=rail?['Fireman','Child','Conductor']:wards;
      rows.forEach((n,j)=>{
        const y=193+78*j;
        banner(n,130,y+24,34,paper,338);
        item(j,648,y,374,(rail?ledger:marks)[v[j]])
      });
      hints=[['W S','Row'],['A D',rail?'Object':'Copies'],['E',rail?'Check':'Print']]
    }else if(id==='scale'){
      center('Count each household once. Keep their original signatures.',480,130);
      evidence.forEach((n,j)=>{
        const x=157+j*216;
        center(n,x,200,198,gold);center(['3 oz','3 oz','2 oz','4 oz'][j],x,240,202);
        item(j,x,293,187,v[j]?'Count':'Set aside')
      });
      const total=v.reduce((a,k,i)=>a+k*[3,3,2,4][i],0);
      center('Petitions    '+total+' oz        /        Standard    9 oz',480,377,661,total===9?mint:gold);
      hints=[['A D','Reply'],['W S','Toggle'],['E','Weigh']]
    }else if(id==='path'){
      center('Turn each sign one quarter clockwise. Lead everyone to the east ferry.',480,117);
      center('Begin at the bakehouse. Avoid the flooded station road.',480,148,800,gold);
      places.forEach((n,i)=>{
        const x=203+277*(i%3),y=202+112*Math.floor(i/3);
        center(n,x,y,228,paper);
        item(i,x,y+28,219,bearings[v[i]])
      });
      hints=[['WASD','Sign'],['E','Turn clockwise']]
    }else{
      center('Each family decides. Reply to the message in their own words.',480,127);
      const i=v.length;
      center('Household    '+(i+1)+' / 5',480,191,540,gold);
      banner(answers[i],480,277,43,paper,804,.5);
      center('A   One tap to wait',268,342,337);
      center('D   Two taps to come in',676,342,366);
      hints=[['A','One'],['D','Two']]
    }
    if(msg)center(msg,480,420,892,'#ffbd96');
    guide([...hints,['R','Reset'],['X','Leave']],492);
    c.restore()
  }
  return {open,key,draw,tick(){},active:()=>!!id,help:()=>id?plans[id][0]:'',
    state:()=>id?{lock:id,cursor,work:data().slice(),msg}:{}}
}

const passed=(b,p,id)=>p.clears[id]||b.completed;
const publicRooms=(room,art,scale,spawn,bounds,stops,mobs=[])=>({name:room,art,scale,spawn,bounds,stops,mobs});
const foot=(id,x,y,ax,ay,label,size=84)=>[id,x,y,size,ax,ay,label];
const gold='#ffbc60',water='#5bead7';
function social(cast,t){
  return {
    member(hero,x,y,dir='S'){
      cast.push(JourneyCast.actor(hero,x,y,dir,t))
    },
    npc(resident,x,y,sheet,scale=1){cast.push({resident,x,y,sheet,scale})},
    bess(x,y){cast.push({resident:1,x,y,sheet:'landing',scale:1})},
    focus(lines,x,y){
      const facing=['E','W','N'];
      cast.length=0;
      lines.forEach((i,j)=>cast.push(JourneyCast.actor(i,x+[-94,94,0][j],y+(j===2?74:0),facing[j],t)))
    }
  }
}
function inspect(id,b,done,south){
  if(done.includes(id)&&b[id])return false;
  if(south.includes(id))return {dir:'S',low:true};
  return {}
}

const cleared12=(b,p)=>passed(b,p,'conductor');
Crossings[12]={
 rooms:{
  coach:publicRooms('The Drowned Line   ·   Rear carriage','coachLate',1.53,[832,778],
   [[122,496],[732,496],[756,449],[921,449],[954,496],[1555,496],[1598,759],[1550,819],[972,826],[963,929],[708,929],[706,826],[147,818],[79,737]],[
    foot('basket',1452,574,1511,372,'Lift the wicker basket',101),
    foot('bess',368,592,316,464,'A passenger by the window',96),
    foot('cup',592,554,576,353,'A cup of tea',76),
    foot('case',193,577,125,368,'Check the leather case',74),
    foot('platform',835,504,838,300,'Step onto the siding',90)]),
  siding:publicRooms('Saltmead   ·   The siding','sidingLate',1.16,[836,819],
   [[106,377],[1558,377],[1629,742],[999,742],[978,930],[699,930],[685,748],[46,748]],[
    foot('roll',502,429,504,261,'Check the roll at the scales'),
    foot('hose',255,451,263,276,'Mend the air line',92),
    foot('spur',739,441,692,205,'Look down the spur',69),
    foot('ladder',1473,430,1494,226,'Climb into the cab',94),
    foot('car',835,889,836,915,'Back to the carriage',56)],
   [['voyageWild18',356,641,88],['voyageWild19',1266,622,91],['conductor',836,622,129]]),
  cab:publicRooms('The engine cab','cabLate',1.55,[837,757],
   [[135,465],[1513,465],[1565,789],[1078,805],[1078,930],[590,930],[590,809],[96,790]],[
    foot('steam',483,542,497,260,'Balance the steam',98),
    foot('horn',1207,530,1199,254,'Signal Orison',103),
    foot('coal',1444,570,1414,367,'A drawing in coal'),
    foot('cabOut',831,870,839,911,'Back to the siding',74)])
 },
 cover:'sidingLate',boss:'conductor',score:'lost',games:LateGames,
 won:'lFought',revisit:['cab',1043,643],carry:b=>({witnessFirst:b.witnessFirst}),
 ending:b=>['One letter remains.','The night office, Orison',b.witnessFirst?'Bess will speak first.':'The cylinder will play first.'],
 encounters:{voyageWild18:'coffin',voyageWild19:'ray'},
 arrival(b,api){
   return {coach:['lTrain',api.flag('carFirst')?'lTrainRear':'lTrainFront'],siding:'lSiding',cab:'lCab'}[b.room]
 },
 point(id,b,p){
   if(id==='basket')return b.joined6?false:{low:true};
   if(id==='roll'&&(b.prepared||cleared12(b,p)))return false;
   if(id==='bess'&&!b.joined6)return false;
   if(id==='case'&&(!b.bess||p.grants.cache12))return false;
   if(id==='horn'&&b.completed)return {label:'Return to Orison'};
   return inspect(id,b,['bess','cup','spur','hose','steam','coal'],['car','cabOut'])
 },
 goal(b,p){
   if(b.room==='coach')return !b.joined6?['basket','Lift the basket on the right bench.']:!b.bess?['bess','Speak to the passenger near the case.']:['platform','Go through the open carriage door.'];
   if(b.room==='siding')return !cleared12(b,p)?['roll','Beat the Conductor. Check the roll for a head start.']:!b.hose?['hose','Mend the air line at the red lever.']:['ladder','Climb the steps at the far right.'];
   return b.steam?['horn','Blow the whistle on the right.']:['steam','Set the pressure at the red lever.']
 },
 notes(b,p,api){
   return [['The railway',api.flag('carFirst')?'The rear carriage answered.':'The fireman answered from the engine.'],
     b.joined6&&['Noll','Six deliveries signed. Only Hush remains.'],
     b.bess&&['The witness','Bess heard the tin scrape on the cylinder.'],
     b.seen_siding&&['The roll',cleared12(b,p)?'All accounted for.':'Purse for the fireman, boat for the boy, punch for the Conductor.'],
     b.hose&&['Air line','Noll sealed the coupling.'],
     b.seen_cab&&['Steam','Boiler 2. Brake 2. Whistle 3.'],
     b.completed&&['Orison',b.witnessFirst?'Hear Bess first.':'Play the cylinder first.']].filter(Boolean)
 },
 solve(id,{api,b,save,grant}){
   if(id==='check')return api.say('lChecked',()=>{b.prepared=true;grant('prep12')});
   api.say('lReady',()=>save('steam'))
 },
 visit(id,{b,p,api,save,grant,join,place,open,goal,finish}){
   const {say,choose}=api,hint=()=>api.tip(goal());
   switch(id){
    case 'basket':return say(['lBasket','lNoll'],()=>join(6));
    case 'bess':return say(['lBess','lBoat'],()=>save('bess'));
    case 'cup':return say('lCup',()=>save(id));
    case 'case':return say('lCase',()=>{b.case=true;grant('cache12')});
    case 'platform':return b.bess?place('siding'):hint();
    case 'car':return place('coach',836,572,'S');
    case 'roll':return say('lCheck',()=>open('check'));
    case 'spur':return say('lSpur',()=>save(id));
    case 'hose':return cleared12(b,p)?say('lHose',()=>save(id)):hint();
    case 'ladder':return b.hose?place('cab'):hint();
    case 'cabOut':return place('siding',1440,493,'S');
    case 'coal':return say('lCoal',()=>save(id));
    case 'steam':return say('lSteam',()=>open('steam'));
    case 'horn':
      if(!b.steam)return hint();
      if(b.completed)return finish();
      return say('lOffer',()=>choose('What should the office hear first?',['Bess','The cylinder'],i=>{
        b.witnessFirst=!i;say([i?'lRecord':'lVoice','lOrison'],finish)
      }))
   }
 },
 people(room,cast,t,near,api,b){
   const {member,npc,bess,focus}=social(cast,t),k=JourneyCast.beat(api.lineKey);
   if(room==='coach'){
     if(['lBasket','lNoll'].includes(k))focus([2,6,5],1375,557);
     else if(!b.joined6)member(6,1465,498,'W');
     if(['lBess','lBoat'].includes(k)){
       focus([0,5,2],513,542);
       member(1,339,653,'N');member(6,687,640,'W')
     }
     bess(297,506);npc(1,1097,506);npc(0,1190,502,'landing',1.05)
   }
   if(room==='siding'&&k==='lHose')focus([4,6],347,476);
   if(room==='cab'){
     if(['lOffer','lVoice','lRecord','lOrison'].includes(k)){
       focus([5,0,6],1073,553);bess(1071,506)
     }else bess(852,494);
     npc(0,286,479,'keepers')
   }
 },
 light(room,t,shine,lamp,api,b){
   const u=5*Math.sin(t*4);
   if(room==='coach'){shine(675,149,85+u,gold);shine(994,152,87-u,gold)}
   if(room==='siding'){shine(916,240,125+u,gold);if(b.hose)shine(264,302,70,water)}
   if(room==='cab'){shine(842,315,176+12*Math.sin(t*7),'#ff711e');if(b.steam)shine(1280,138,115,water)}
 }
};
const cleared13=(b,p)=>passed(b,p,'bailiff');
const {hall,city,paper}=CrossingRooms[6];
Crossings[13]={
 rooms:{
   docket:{...hall,mobs:[],stops:[
     foot('clerkCoat',833,564,833,388,'Deliver Hush’s letter',95),
     foot('pencil',298,627,168,327,'Give back the pencil'),
     foot('claims',456,525,433,327,'Open the requests'),
     foot('press',1061,534,1051,328,'Make the street copies'),
     foot('toCanal',838,878,836,926,'Go out to Canal Row',62)]},
   canal:{...city,name:'Orison   ·   Canal Row',art:'canalLate',stops:[
     foot('shop',317,540,317,375,'Ivo’s stationers'),
     foot('office',837,477,836,336,'Back to the night office',72),
     foot('deliver',579,549,578,406,'Deliver the returns',81),
     foot('ferryCopy',1159,663,1159,610,'Read the ferry sheet'),
     foot('court',1417,471,1415,299,'The Court of Returns',92)],
     mobs:[['voyageWild20',960,664,83]]},
   ivoShop:{...paper,stops:[paper.stops[0],
     foot('pay',1328,535,1342,343,'The delivery fee',107),
     foot('leftHand',331,536,335,320,'Bent pens',114),paper.stops[3]]},
   scales:publicRooms('The Court of Returns','scalesLate',1.24,[833,828],
    [[113,477],[715,477],[768,409],[921,407],[958,477],[1550,477],[1615,772],[1058,780],[1034,933],[624,933],[588,783],[77,780]],[
     foot('weight',1245,523,1220,261,'Check the brass weight',99),
     foot('scale',453,533,463,287,'Weigh the replies',102),
     foot('archive',838,454,836,227,'Travel to the Archive',67),
     foot('canalBack',834,879,834,916,'Back to Canal Row',70)],
    [['bailiff',830,642,121],['voyageWild21',1435,684,88]])
 },
 games:LateGames,cover:'canalLate',boss:'bailiff',won:'nBreak',
 score:'city',revisit:['scales',845,541],carry:b=>({handRoute:b.handRoute}),
 ending:b=>['All seven letters delivered.','The survey landing',b.handRoute?'Hush visited every door.':'A sheet on the ferry is still taking replies.'],
 encounters:{voyageWild20:'parasol',voyageWild21:'coffin'},
 arrival(b,api){
   return {docket:['nArrival',api.flag('witnessFirst')?'nWitness':'nWax','nListen'],canal:'nStreet',scales:'nCourt'}[b.room]
 },
 point(id,b,p){
   if(id==='clerkCoat')return b.joined7?false:{low:true};
   if(id==='pencil'&&!b.joined7)return false;
   if(id==='claims'&&b.chosen)return false;
   if(id==='deliver'&&(!b.handRoute||b.delivered))return false;
   if(id==='ferryCopy'&&(b.handRoute||b.delivered))return false;
   if(id==='scale'&&(b.prepared||cleared13(b,p))||id==='weight'&&(b.prepared||cleared13(b,p)))return false;
   if(id==='ivo'&&b.ivo)return {label:'Shop with Ivo'};
   return inspect(id,b,['pencil','press','pay','leftHand','weight'],['toCanal','out','canalBack'])
 },
 goal(b,p){
   if(b.room==='docket')return !b.joined7?['clerkCoat','Deliver the seventh letter beneath the chute.']:!b.chosen?['claims','Read the requests in the left rack.']:!b.press?['press','Use the impression press on the right.']:['toCanal','Take the south steps into Orison.'];
   if(b.room==='canal')return !b.ivo?['shop','Find Ivo under the striped awning.']:!b.delivered?b.handRoute?['deliver','Knock at the door under the orange trees.']:['ferryCopy','Hold the paired sheet up by the oranges.']:['court','Enter the court through the right arch.'];
   if(b.room==='ivoShop')return b.ivo?['out','Go back outside to Canal Row.']:['ivo','Speak to Ivo at the counter.'];
   return cleared13(b,p)?['archive','Take the originals through the north arch.']:b.weight?['scale','Weigh the replies in the left pan.']:['weight','Beat the Bailiff. Use the scales for a head start.']
 },
 notes(b,p,api){
   return [['Evidence',api.flag('witnessFirst')?'Bess made her statement.':'The office heard the cylinder.'],
     b.joined7&&['Hush','Seven signatures. All eight travelers together.'],
     b.chosen&&['Carbon sheets','Dyers’ Row 1. Mill Lane 2. Bell Hill 0.'],
     b.chosen&&['Delivery',b.handRoute?'Take a copy to every door.':'Keep one sheet at the ferry.'],
     b.ivo&&['Ivo’s sister','Above the bakehouse at Saltmead.'],
     b.delivered&&['Tomorrow','Every family can change its mind.'],
     b.weight&&['The Bailiff','Nine ounces of originals. Set the copy aside.']].filter(Boolean)
 },
 solve(id,{b,api,grant,save}){
   if(id==='press')return api.say('nPrinted',()=>save('press'));
   api.say('nWeigh',()=>{b.prepared=true;grant('prep13')})
 },
 visit(id,{b,p,api,save,grant,join,place,open,goal,finish}){
   const {say,choose,flag}=api,hint=()=>api.tip(goal());
   switch(id){
    case 'clerkCoat':return say(['nLetter',flag('name')?'nName':'nAll','nLast'],()=>join(7));
    case 'pencil':return say('nPencil',()=>save(id));
    case 'claims':
      if(!b.joined7)return hint();
      return say(['nClaims','nStamp'],()=>choose('How will the families reply?',['At each door','On paired paper'],i=>{
        b.handRoute=!i;say(i?'nPair':'nHands',()=>save('chosen'))
      }));
    case 'press':return b.chosen?say('nPress',()=>open(id)):hint();
    case 'toCanal':return b.press?place('canal'):hint();
    case 'office':return place('docket',839,771,'N');
    case 'shop':return place('ivoShop');
    case 'ivo':
      if(b.ivo)return api.book('shop');
      return say(['nIvo',b.handRoute?'nIvoHands':'nIvoPair','nBuyer'],()=>{save('ivo',false);api.book('shop')});
    case 'pay':return b.ivo?say('nPay',()=>{b.pay=true;grant('cache13')}):hint();
    case 'leftHand':return say('nLeft',()=>save(id));
    case 'out':return place('canal',334,578,'S');
    case 'deliver':case 'ferryCopy':return b.ivo?say([b.handRoute?'nDirect':'nInk','nWindow'],()=>save('delivered')):hint();
    case 'court':return b.delivered?place('scales'):hint();
    case 'canalBack':return place('canal',1380,497,'W');
    case 'weight':return say('nWeight',()=>save(id));
    case 'scale':return b.weight?open(id):hint();
    case 'archive':return !cleared13(b,p)?hint():b.completed?finish():say('nExit',finish)
   }
 },
 people(room,cast,t,near,api,b){
   const {npc,bess,member,focus}=social(cast,t),k=JourneyCast.beat(api.lineKey);
   if(room==='docket'){
     // A shot selects the party first. Put the witness in afterwards so a
     // change of speakers never clears her from her own testimony.
     if(['nWitness','nWax','nListen'].includes(k)){
       JourneyCast.set(cast,t,[5,707,548,'E'],[0,966,546,'W'],[2,875,651,'N']);
       bess(838,554)
     }else if(['nClaims','nStamp','nHands','nPair'].includes(k)){
       JourneyCast.set(cast,t,[7,551,531,'W'],[1,236,569,'E'],[2,465,632,'N'],[3,674,619,'W']);
       bess(363,518)
     }else{
       if(['nLetter','nName','nAll','nLast'].includes(k)){
         focus([2,7,6],830,521);member(0,613,596,'E')
       }else if(k==='nPencil')focus([0,7],396,618);
       else if(!b.joined7)member(7,836,481);
       bess(345,503)
     }
   }
   if(room==='ivoShop'&&['nIvo','nIvoHands','nIvoPair','nBuyer'].includes(k)){
     JourneyCast.set(cast,t,[7,787,537,'N'],[2,909,584,'N'],[6,1034,568,'W']);bess(658,554)
   }
   if(room==='canal'){
     const left=b.handRoute,x=left?589:1157,y=left?516:594;
     if(['nDirect','nInk','nWindow'].includes(k)){
       focus([7,2],x,y+67);npc(1,x-26,y-20,'merchants');
       bess(x-204,y+43)
     }
     npc(3,x+66,y-32);npc(4,759,431);npc(0,1261,461)
   }
   if(room==='scales'&&k==='nExit'){focus([0,2],827,517);bess(837,493)}
 },
 light(room,t,shine,lamp,api,b){
   const pulse=Math.sin(t*2.5);
   if(room==='docket'){shine(835,403,105,water);if(b.chosen)shine(1041,378,77+7*pulse,gold)}
   if(room==='canal'){shine(219,401,140+8*pulse,gold);shine(842,347,120,gold)}
   if(room==='scales'){shine(1229,271,114,gold);shine(462,274,107,b.weight?water:gold)}
 }
};
const cleared14=(b,p)=>passed(b,p,'sentinel');
Crossings[14]={
 rooms:{
   survey:publicRooms('The Archive   ·   Survey landing','surveyLate',1.27,[839,736],
    [[118,431],[466,415],[509,375],[1158,375],[1334,432],[1562,414],[1603,764],[999,770],[987,925],[684,925],[664,773],[94,761]],[
     foot('register',1443,475,1490,324,'Read the red register',93),
     foot('routes',307,486,281,281,'Unroll the route chart',93),
     foot('atlas',838,434,834,210,'Restore Saltmead',95),
     foot('dock',839,882,837,920,'Down to the lock',73)]),
   lock:publicRooms('Saltmead   ·   The lock','lockLate',1.19,[834,792],
    [[94,405],[758,405],[866,267],[1111,267],[1170,406],[1598,409],[1611,731],[988,762],[970,935],[712,935],[677,769],[86,729]],[
     foot('board',1449,472,1452,259,'Read the tide board',98),
     foot('bell',389,460,401,236,'Ring the boat bell',98),
     foot('sacks',660,466,615,337,'Help Kit clear the steps',81),
     foot('guide',1009,383,988,184,'Choose the first crossing',100),
     foot('study',834,888,837,920,'Back to the survey',75)],
    [['voyageWild22',490,645,90],['voyageWild23',1299,654,90]]),
   threshold:publicRooms('The Archive   ·   Household gate','gateLate',1.3,[834,832],
    [[132,463],[1543,463],[1605,775],[1022,782],[997,940],[673,940],[651,781],[69,777]],[
     foot('key',269,537,250,347,'Read the red door',100),
     foot('tube',1422,536,1422,341,'Use the speaking tube',102),
     foot('blue',841,504,837,299,'Present the survey',74),
     foot('back',833,894,834,925,'Back down the stairs',62)],
    [['sentinel',834,674,127]])
 },
 games:LateGames,cover:'gateLate',score:'spire',boss:'sentinel',won:'oSmash',
 encounters:{voyageWild22:'ray',voyageWild23:'parasol'},revisit:['threshold',835,546],carry:b=>({stairsFirst:b.stairsFirst}),
 ending:b=>['Seven replies are still due.','Across the water',b.stairsFirst?'The stairs will open first.':'Kit will take the first load.'],
 arrival(b,api){
   return {survey:['oChart',api.flag('chartPublic')?'oOpen':'oShut'],lock:'oLock',threshold:['oGate','oLatch','oSentinel']}[b.room]
 },
 point(id,b,p){
   if(id==='tube'&&(b.prepared||cleared14(b,p))||id==='key'&&(b.prepared||cleared14(b,p)))return false;
   if(id==='guide'&&b.decided)return {label:'Enter the household gate'};
   return inspect(id,b,['register','routes','atlas','board','bell','sacks','key'],['dock','study','back'])
 },
 goal(b,p){
   if(b.room==='survey')return !b.register?['register','Read the red register on the right.']:!b.routes?['routes','Study the old chart on the left.']:!b.atlas?['atlas','Put the missing shore back on the atlas.']:['dock','Take the south stairs to the lock.'];
   if(b.room==='lock')return !b.board?['board','Check the water level on the right.']:!b.bell?['bell','Ring the ferry bell on the left.']:['guide',b.decided?'Go up to the household gate.':'Take the north stairs to choose the first crossing.'];
   return cleared14(b,p)?['blue','Present the survey at the blue door.']:b.key?['tube','Answer at the brown door on the right.']:['key','Beat the Sentinel. Check the red door for a head start.']
 },
 notes(b,p,api){
   return [['Saltmead',api.flag('chartPublic')?'The pilots are reading the marks.':'Tom has the chart on the low quay.'],
     b.register&&['The loft','Ivo’s sister took the visitors upstairs.'],
     b.routes&&['The signs','Top row E, S, S. Lower row N, E, E.'],
     b.board&&['Low water','The steps and the ferry are dry.'],
     b.decided&&['First crossing',b.stairsFirst?'Lead the families up the stairs.':'Kit will take the boat out.'],
     b.key&&['The keys','One knock to wait. Two for permission.'],
     b.completed&&['Mill Lane','Seven homes still share a circuit.']].filter(Boolean)
 },
 solve(id,{b,api,grant,save}){
   if(id==='path')return api.say('oDry',()=>save('atlas'));
   api.say('oKnocks',()=>{b.prepared=true;grant('prep14')})
 },
 visit(id,{b,p,api,save,grant,place,open,goal,finish}){
   const {say,flag,choose}=api,hint=()=>api.tip(goal());
   switch(id){
    case 'register':return say('oBook',()=>save(id));
    case 'routes':return say('oRoutes',()=>save(id));
    case 'atlas':return b.routes&&b.register?say('oAtlas',()=>open('path')):hint();
    case 'dock':return b.atlas?place('lock'):hint();
    case 'study':return place('survey',835,724,'N');
    case 'board':return say('oBoard',()=>save(id));
    case 'bell':return b.board?say('oBell',()=>save(id)):hint();
    case 'sacks':return say('oCash',()=>{b.sacks=true;grant('cache14')});
    case 'guide':
      if(!b.bell)return hint();
      if(b.decided)return place('threshold');
      return say('oWhich',()=>choose('Which crossing opens first?',['High stairs','Ferry'],i=>{
        b.stairsFirst=!i;say(i?'oLow':'oHigh',()=>{b.decided=true;place('threshold')})
      }));
    case 'back':return place('lock',973,459,'S');
    case 'key':return say('oKey',()=>save(id));
    case 'tube':return b.key?open('knocks'):hint();
    case 'blue':return !cleared14(b,p)?hint():b.completed?finish():say(['oReply',flag('handRoute')?'oByHand':'oBySheet',flag('scarf')?'oScarf':'oNote','oStep'],finish)
   }
 },
 people(room,cast,t,near,api,b){
   const {npc,bess,member,focus}=social(cast,t),k=JourneyCast.beat(api.lineKey);
   if(room==='survey'){
     if(k==='oBook'){
       focus([7,0,6],1335,510);bess(1114,480)
     }else if(k==='oDry'){
       focus([1,0],843,503);bess(834,454)
     }else if(k==='oRoutes'){
       focus([1,3],369,518);bess(369,448)
     }else if(['oChart','oOpen','oShut'].includes(k)){
       JourneyCast.set(cast,t,[0,672,648,'E'],[1,801,603],[2,931,702,'N'],[3,1042,616,'W']);bess(896,555)
     }else bess(1174,439)
   }
   if(room==='lock'){
     if(k==='oBoard')focus([4,6,1],1383,471);
     if(k==='oBell'){focus([5,7],406,487);bess(405,422)}
     if(k==='oWhich'||k==='oHigh'||k==='oLow'){focus([3,6,1],968,440);npc(0,978,365,'merchants')}
     else npc(0,602,408,'merchants');
   }
   if(room==='threshold'){
     if(['oGate','oLatch','oSentinel'].includes(k))bess(686,808);
     if(['oReply','oByHand','oBySheet','oNote','oScarf','oStep'].includes(k)){
       JourneyCast.set(cast,t,[1,655,560,'E'],[7,766,487,'E'],[2,841,605,'N'],[0,928,487,'W'],[3,1030,562,'W'],[4,740,668,'N'],[5,947,663,'N'])
     }
   }
 },
 light(room,t,shine,lamp,api,b){
   const wave=Math.sin(t*2);
   if(room==='survey'){shine(826,200,145+5*wave,b.atlas?water:'#95afef');shine(291,281,92,gold)}
   if(room==='lock'){
     shine(402,242,74+4*wave,gold);
     if(b.board)shine(1400,275,95,water)
   }
   if(room==='threshold'){
     const hue=['#ff8067','#a1fa96','#ffd88e','#639afb',water,'#e79aff','#ffb874'];
     for(let j=0;j<7;j++)shine(237+199*j,212,76+14*Math.cos(t*2+j),hue[j]);
     shine(833,430,115+5*wave,gold)
   }
 }
};
})();
