// The eight personal quests. Each answer leaves a different trace on the
// morning round. The letter in the quest book is also available after credits.
window.PersonalStories=(()=>{
 'use strict';
 const stories=[
 {title:'The Short Handle',place:'West Mill',music:'works',art:'works',
  hook:'Dad left a line on the mill bench exactly as wide as my hand.',
  start:`V0 I used to have to stand on an apple box to see over this bench.
P0 We could fetch you one.
V1 I think I can manage.
S0 Why are there two sets of cuts? One’s much shallower.
V0 First day on the job I hit every nail sideways. Dad sent me home before lunch.
V0 He was still here when I went to bed.`,
  solved:`V0 It’s a jig for cutting down a hammer handle. He made it to fit my hand.
P0 That great jaw’s got the hammer between its teeth.
V0 I know how it bites. Wait for it to swing.`,
  won:`V0 Here’s the bit he sawed off. I spent years thinking he made that little hammer so I’d stop denting his bench.
S0 There’s something stamped underneath. A tally.
V0 “Two men. One day.”
P0 You said he sent you home before lunch.
V0 I waited outside for my money. When he came out he paid me a full day and walked me home.
S0 Who finished your half?
V4 I heard him go out again after supper.
P0 There’s another apple box by the door.
V0 For whoever starts tomorrow. Help me get that hook down where they can reach it.`,
  question:'What goes on the low hook?',answers:['Both our names','A mark for height'],
  response:[`V0 I’ll put my name under his. Plenty of room for a third.`,`V0 Anyone tall enough to reach the hook can start on the little nails.`],
  end:`P0 There. I can reach it.
V1 You’ve got a job already.
P1 I get Wednesdays off.`,
  where:'dBoots',
  echo:[`Y0 Who’s this under our names at the mill?
V0 Pip. Starts Wednesday.
Y0 You’ll want me there early then.
V0 Come about noon. Bring us some lunch.
Y0 Both of you?
V1 Both of us.`,`Y0 That new mark on the door at the mill. Did you count his hat?
V0 Yes.
Y0 Your mother made me count your hair. You used to brush it straight up with water.
V0 Thought I’d got away with that.
Y0 You did. You got the job.`],
  keeps:['A third hand has signed the hook in very small letters.','The mark on the door includes the height of Pip’s hat.']},
 {title:'The Shore in Pencil',place:'Chalk Head',music:'sky',art:'pilgrim',
  hook:'The pilots keep coming home with chalk on their boots. The chart shows open water.',
  start:`S0 I drew this headland from the deck of a mail boat. It was a very good drawing of a fog bank.
P0 You put the landing in the middle of it.
S0 That’s where the boat stopped. I never thought to ask why the pilot took her shoes off.
V0 Is this her handwriting?
S0 Three little crosses. She tried to show me the path.`,
  solved:`S0 There’s a shelf under the spray. At low water you can walk all the way out.
V0 I’ve lost sight of the landing.
S0 The squall’s moving against the wind. Watch where I put the marks.`,
  won:`S0 A whole flight of steps. She pencilled them in right down to the sand.
V0 You can hardly see them.
S0 I rubbed them out. We weren’t allowed another hand on a survey.
P0 What did the pilot say?
S0 She washed my socks.
P0 What?
S0 I’d been sick coming round the head. She washed them and hung them up by the stove. I sat there rubbing her work off while she did it.
V0 She still on this run?
S0 Every other Tuesday. I’ll need two pencils.`,
  question:'Where can pilots amend the chart?',answers:['At the landing','On the mail boat'],
  response:[`S0 Pin it low on the shelter wall. The children use these steps too.`,`S0 Sew the chart into the back of the log. Leave the next page blank.`],
  end:`P0 Is that the official seal?
S1 A wet thumb. We’ve had our first correction.`,
  where:'dSurvey',
  echo:[`S0 Another correction. Someone’s put a rail along the steps at Chalk Head.
M0 In pencil?
S1 Oak. Two heights.
P0 Who signed it?
S0 Half the school by the look of it. You can hardly see the sea.`,`S0 The pilot’s filled the back of the log. Instructions for getting chalk out of socks.
P0 And on the other side?
S0 “Wheelhouse. Tuesday. Bring your own bucket.”
M0 Will you go?
S1 I’ve bought a bucket.`],
  keeps:['The margin shows where the new handrail begins.','A recipe for cleaning socks fills the back of the pilot’s log.']},
 {title:'One Stamp Short',place:'Parcel Loft',music:'post',art:'office',
  hook:'My first postcard is still on the scales. I know that handwriting.',
  start:`P0 This is the first bag they ever let me carry. I did the whole round twice.
V0 Why twice?
P0 I had one card left over. I thought I must have missed a house.
S0 Eleven pennies on a twelve-penny card.
P0 You’re supposed to ask for the last penny at the door. I was too embarrassed.
V0 Whose door?
P4 Yours.`,
  solved:`P0 That’s what it weighed on the day I left. Now the scales will let me take it.
S0 Something’s pulling on the other end.
P0 Stand back. I’ve had years to think of where to send this bill.`,
  won:`P0 Mr. Venn. There’s a penny owing on this card.
V0 Will you take a copper button?
P0 Is it round?
V0 Near enough.
P0 Accepted.
V0 “I have been given the west round. Please be at home when I call.”
V0 Pip, I saw you that day. You got to the gate and went back for a run at it.
P0 Three times.
V0 I thought it was a race.
P0 It was my first door. I wanted somebody I knew to open it.
S0 There’s room on the back.`,
  question:'What does Venn put on the back?',answers:['I was in','Call again'],
  response:[`V0 I was in. I sat on the stairs with the dog so he wouldn’t bark.`,`V0 Call again. I’ll leave the front window open so I can hear you.`],
  end:`P0 Can I keep the card?
V0 I thought you might. That’s why I wrote the answer on it.`,
  where:'dBreakfast',
  echo:[`P0 I keep the card at the front of my book. “I was in.”
V0 Are you still cross?
P0 Occasionally. I’ve worked out what I’m going to do about it.
V0 Go on.
P1 Next Wednesday you come and knock at mine.`,`P0 You wrote “Call again.” Here I am.
V0 Anything for me today?
P0 Nothing at all.
V1 Hello, Pip.
P1 Hello, Venn.`],
  keeps:['The card in Pip’s book says “I was in.”','The card in Pip’s book says “Call again.”']},
 {title:'The Blank Lamp',place:'Wick Orchard',music:'bough',art:'groveFloor',
  hook:'I painted every name on the orchard lamps. One lamp came back blank.',
  start:`M0 Hold that end for me, will you? I’ve been counting these since the water went down.
P0 There’s one more lamp than there are names on your list.
M0 Then I’ve missed somebody.
V0 You always paint the baker’s loaves on hers. What did you put on this one?
M0 A thumbprint. I must have picked it up before the paint was dry.`,
  solved:`P0 Three wicks and just the middle lamp burning. Whose thumb fits?
M0 Mine.
V0 Morrow, move!
M0 I’ll send the other me round behind it. Keep that flame going.`,
  won:`M0 Every year Bryn asks who lights the last lamp on the way out.
V0 And what do you tell her?
M0 I do. Then I turn it out when I go.
P0 She’s left you a brush. There’s a note on the handle.
M0 “How are you going to find your way back in the dark?”
V0 How do you?
M0 I count the fence posts. I’ve only missed the turn once.
P0 Were you out all night?
M0 It was a beautiful morning.
M0 Would one of you sit with me while I put my name on this?`,
  question:'What goes beside Morrow’s name?',answers:['Two little knees','A cup of tea'],
  response:[`M1 She gave me knees in her drawing. I’ve never been so pleased with a pair of anything.`,`M0 A cup with a saucer and a little bit slopped over the edge. It’s a long walk.`],
  end:`V0 You’ve left it burning.
M0 Yes. Would you mind coming back with me in a minute?
M0 I’d like to see it from the road.`,
  where:'dStone',
  echo:[`P0 Two little knees on the lamp at the foot of the hill.
V0 And a muddy pair underneath.
P0 He’s down there with Bryn. They keep walking up to the bend and coming back.
V0 Trying it out?
P0 I think they’re playing.`,`P0 Morrow’s lamp has a cup of tea on it. Look beside it.
V0 Another cup?
P0 A real one. Bryn’s set a saucer over it.
V0 Keep it warm for him.
P0 And keep the moths out. Vesper had a word.`],
  keeps:['Two little painted knees show the way back to the pool.','Tea spills over the painted saucer by Morrow’s name.']},
 {title:'A Place at the Bench',place:'Old Pump House',music:'engine',art:'tideWorks',
  hook:'The pump needs two wrenches. I’ve kept one side of the bench clear for years.',
  start:`C0 Mind the end of that bench.
V0 I was only going to set my bag down.
C0 I know. Sorry. That’s my brother’s side.
A0 Did he make these little ducks?
C0 One for every time I said I could stop the pump on my own.
A0 There are a lot of ducks.`,
  solved:`C0 Both wrenches engaged. Three needles standing up straight.
V0 Why’s it still kicking?
C0 The return spring’s wound to the stops. I’ll let the little crab take some of the load.`,
  won:`C0 There. Last click. Hear it?
A0 On his side.
C0 He filed one tooth a little shorter. I could feel it through the handle when he got his end tight.
V0 How did you tell him you’d heard it?
C0 He’d hear me shout.
A0 All those little ducks. How long did it take him to make one?
C0 About as long as it took me to fail. He’d sit up on the bench whittling till I asked him to help.
V0 Could’ve offered.
C0 Oh, he did. First few years.
C0 I’m going to file a tooth on my side. I’ll need somebody over there.`,
  question:'Who holds the wrench for Orrik?',answers:['Vesper','Venn'],
  response:[`A0 I’ll do it. Tell me when.
C0 I think you’ll hear it.`,`V0 I’ll take this end. You’ll have to tell me which way.
C0 Towards you. I’ll try not to shout.`],
  end:`C0 There. Now either of us can tell when the other one’s ready.
C0 Your bag’s all right there, Venn.`,
  where:'dMusicians',
  echo:[`A1 I can hear that short tooth in the beat.
C0 Good. Now you can show me where I come in.
A0 You wrote it.
C0 I wrote your part. I’ve never heard mine from over there.`,`C0 You’ve still got my brother’s wrench in your bag, Venn.
V0 I know. I’ll bring it back.
C0 I put it there.
V0 Oh.
C0 I’ll want you both at the pump on Monday.`],
  keeps:['Vesper can pick out the short tooth by ear.','Orrik chose Venn to carry the second wrench.']},
 {title:'The Missing Rest',place:'West Choir',music:'abbey',art:'organHall',
  hook:'A scratch on the organ bench marks a rest that never made it into the music.',
  start:`A0 I played here for a whole winter. Every evening I’d hear somebody start to sing and then lose their nerve.
C0 Can’t blame them. Those pipes shake the fillings out of your teeth.
A0 I asked Linnet to leave the west door open so I could hear better.
P0 Did it help?
A0 No. It made the organ louder.`,
  solved:`A0 There. Someone was trying to come in on the third beat.
P0 I can feel the floor going up through my boots.
A0 When I take the pitch down, hit the pipe that keeps singing.`,
  won:`A0 Listen between the notes.
P0 “Turn the page.”
A0 Teo. Oh, Teo.
C0 I thought he turned the pages for you.
A0 He did. He’d catch the corner between two fingers and hold it up like this.
P0 There’s another sheet stuck to it.
A0 A second part. All in his own hand.
C0 How many times did you play this?
A0 Every night for a winter. I’d reach round and flatten the corner so I could see the bottom line.
P0 Does it say where he comes in?
A0 Yes. Where I told him to be quiet.`,
  question:'How should the second part start?',answers:['A single voice','Two voices'],
  response:[`A0 I’ll give him the first line. I can come in where he takes a breath.`,`A0 We’ll sing the first bit together. He can let go of my hand when he likes.`],
  end:`P0 You’re leaving that scratch in the wood?
A0 I’m putting it in the book.`,
  where:'dMusicians',
  echo:[`A0 Give me the third beat. Teo’s asked to start on his own.
C0 What do I do if he misses it?
A0 Let him have the next one.
C0 And you?
A1 I’ve got a splendid view of the back of his head. I’ll turn for him.`,`A0 Teo wants to know if you can sing.
C0 I can if he holds my hand.
A0 I’ve already asked for that one.
C0 What’s he doing with the other?
A1 Conducting, apparently. We’re both too fast.`],
  keeps:['Teo’s first line stands alone in the new score.','Two voices enter where the pipes used to drown them out.']},
 {title:'Property of Nobody',place:'Tide Store',music:'salt',art:'drydock',
  hook:'A little blue coat has resurfaced at Pearl Quay. I know every patch.',
  before:flag=>flag('owner')?'coatCoach':'coatBed',
  start:`G0 Found the night clerk for the brass button. Found a household for every kettle in the box.
P0 What about the blue coat?
G0 I took it to six different houses. Nobody would have it.
V0 Is that your name stitched inside?
G0 Well, I wouldn’t have taken it round if I’d looked there first.`,
  solved:`G0 Sleeve’s free. If I give it a good tug…
P0 Noll. That hook is following you.
G0 Looks like we’ll have to mend a few dents while we’re down here.`,
  won:`G0 My first diving coat. Room for a whole other boy in here once.
P0 You took it to six houses.
G0 Seven. I went to my own first.
V0 Who answered?
G0 A girl I didn’t know. I asked if a boy called Noll still lived there.
P0 What did she say?
G0 She went to ask her mother. I didn’t wait.
G0 That lad learning to dive off Kit’s boat keeps coming home blue. Look under my name.
V0 He’s stitched his in already.
G0 He’s done it very neatly. What do you think he’ll need on his first day?`,
  question:'What goes in the pocket?',answers:['A length of line','A biscuit tin'],
  response:[`G0 Every diver needs a line. You give the other end to someone who’ll pull you out.`,`G0 It’s a good tin. I’ve had a biscuit down ten fathoms and back in that tin.`],
  end:`P0 You kept a button.
G0 Just the one with the anchor. The little chap’s put a toggle in already.`,
  where:'dCircle',
  echo:[`G0 My old coat’s made its first dive. Kit had the end of the line.
V0 How long did he stay down?
G0 Long enough to write his name on the bottom of the boat.
P0 How do you know?
G1 I went down to look.`,`G0 Somebody left a biscuit on my step this morning. In a tin.
P0 How was it?
G1 Dry as a bone. There was a note in the lid.
V0 What did it say?
G0 “I went in after it.” I’ll have to have a word with Kit.`],
  keeps:['Kit held the line for the blue coat’s first dive.','A dry biscuit made it all the way back from the bottom.']},
 {title:'In My Own Hand',place:'Carbon Room',music:'hall',art:'indexHall',
  hook:'The press keeps a copy of every order I ever signed. A sheet is feeding itself back in.',
  before:flag=>flag('name')?'clerkMark':'clerkLine',
  start:`J0 I should like to write something that only happens once.
P0 We could take the second sheet out.
J0 I did.
V0 It’s coming through on the desk.
J0 And on the floor.`,
  solved:`J0 The last stroke went over the edge.
P0 The copy’s still going. It’s trying to catch you up.
J0 Let it make the first mark this time. I’ll take a copy of that.`,
  won:`J0 It has stopped.
V0 What did you want to write?
J0 An invitation.
P0 Who’s it for?
J0 You. I should like to take a walk on my day off.
P0 You could have asked.
J0 I did. Before the street broke.
P0 When?
J0 You were asleep at the table. I put it in the tray. Before you woke there were forty copies and a notice ordering you to attend.
P0 What did you do with them?
J0 I spent the rest of my shift crossing out “required.”
P0 I’m awake now. Where are we going?`,
  question:'Where does Hush invite Pip?',answers:['To the river','To the arcade'],
  response:[`J0 Meet me on the river steps. Leave the bag at home.`,`J0 Meet me under the clocks in the arcade. Leave the bag at home.`],
  end:`P0 Your H has got a little wobble.
J1 Yes.
P0 Would you like a fresh piece of paper?
J1 No. I’ll have your answer on this one.`,
  where:'dClerk',
  echo:[`P0 Sunday by the river. I’ll leave the bag at home.
J0 Both hands free?
P0 Both.
J0 Good. There’s a rail by the water. Children go along it with someone on either side.
P0 You want to try it?
J1 I’d like to be in the middle.`,`P0 Sunday under the clocks. How will I know which one?
J1 I’ll be under it.
P0 I’ll recognise the hat.
J0 I thought I might leave it at the office.
P0 Then I’ll recognise the walk.
J1 I haven’t decided on one yet.`],
  keeps:['Pip has accepted a Sunday walk by the river.','On Sunday, look for Hush under the arcade clock.']}
 ];
 Object.assign(ChapterLines,{
   coatCoach:'G0 There’s a crate here with the coach label I tied on it myself. Kit’s been sending things back to me.',
   coatBed:'G0 Kit’s finally got that box out from under her bed. She’s been finding things in the bottom.',
   clerkMark:'P0 It’s your H from the night book. I’d know that crossbar anywhere.',
   clerkLine:'P0 It’s that line you drew under all eight names. There’s my thumb on the end.'
 });
 stories.forEach((q,i)=>{
   q.id='vow'+i;
   for(const key of ['start','solved','won','end'])ChapterLines[q.id+key]=q[key];
   for(const j of [0,1]){
     ChapterLines[q.id+'response'+j]=q.response[j];
     ChapterLines[q.id+'echo'+j]=q.echo[j]
   }
 });
 return stories
})();

// Keep the host scene key for blocking, camera, and film cues.
window.PersonalArc=(()=>{
 const hooks={
 "rBench": [
  0,
  "seed"
 ],
 "mTools": [
  0,
  "route"
 ],
 "saltWon": [
  1,
  "seed"
 ],
 "oRoutes": [
  1,
  "route"
 ],
 "rKettle": [
  2,
  "seed"
 ],
 "mTower": [
  2,
  "route"
 ],
 "leafWon": [
  3,
  "seed"
 ],
 "mLittle": [
  3,
  "route"
 ],
 "mBig": [
  3,
  "route"
 ],
 "tWon": [
  4,
  "seed"
 ],
 "mEntry": [
  4,
  "route"
 ],
 "deepWon": [
  5,
  "seed"
 ],
 "mAnswer": [
  5,
  "route"
 ],
 "tSupper": [
  6,
  "seed"
 ],
 "oBoard": [
  6,
  "route"
 ],
 "cWon": [
  7,
  "seed"
 ],
 "oSmash": [
  7,
  "route"
 ]
};
 const lines={
 "arc0seed": "P0 Want me to cut it off?\nV0 No. Here, hold the loose end.\nP0 You can do that with a nail?\nV0 A nail’ll do if you can’t find a needle.\nP0 That’s the first time I’ve seen you work.\nV0 He taught me just about everything. He sent me home before lunch the first day.",
 "arc0route": "P0 He’s used it more than you have.\nV0 He used to keep it in the bottom drawer.\nP0 He’d take it up the tower in his pocket. Stuck out a little bit, here.",
 "arc0route0": "P0 Is there anything you’d like me to do before Wednesday?\nV0 Come over Tuesday night. We’ll get your hammer cut to size.\nP0 Will your dad do it?\nV0 I can do it.",
 "arc0route1": "P0 Will you measure me again without the hat?\nV0 Why?\nP0 I want to know if you’d still give me the job.\nV0 You’ve got the job. We can lower the hook.",
 "arc0end0": "P0 How do you spell my name?\nV1 Have you forgotten?\nP0 Your dad wrote yours. I thought you might write mine.\nV0 Give me the nail.\nP0 I can do Wednesdays.",
 "arc0end1": "P0 There. I’m tall enough.\nV0 That’s the top of your hat.\nP0 It comes to work with me.\nV1 Fair enough. You free Wednesdays?",
 "arc1seed": "S0 Let me have the rope when you’re done.\nV0 We’ve got a spare.\nS0 I want the wet one.\nP0 She’s tying knots in it.\nS0 One for every foot below the door. If I start rounding things off again, show me this.",
 "arc1route": "S0 Bess, will you put your thumb where the path meets the quay?\n90 I’ve got flour on me.\nS0 Good. Take your hand away now.\n90 Oh. There’s the shape of it.",
 "arc1route0": "S0 Bess, can a child reach the rail on those steps?\n90 What rail?\nS0 Right. Second copy for the carpenters.\n90 Make it out to me. I do the woodwork.",
 "arc1route1": "S0 Would you put that in the boat’s log? About the smell.\n90 What for?\nS0 We get fog off the headland. Your oven might be the only way a pilot knows she’s nearly home.",
 "arc1end0": "P0 Wet thumb on the chart already.\nS0 And a little hand beside it. What does that say?\nP0 “Too high.”\nS0 Help me pull these tacks out. We’ll move it down another foot.",
 "arc1end1": "P0 Where will you sit on Tuesday?\nS0 In the wheelhouse if she’ll have me.\nV0 And if she won’t?\nS0 There’s a pair of socks of hers I could do.",
 "arc2seed": "P0 I used to stand outside listening to that kettle.\nV0 Why didn’t you come in?\nP0 It was the end of my round. If I came in you’d have taken the bag off me.\nV0 Probably.\nP0 I’d only just got it. I used to wear it to bed.",
 "arc2route": "P0 He’d send me down for something whenever a boat came in.\nV0 What sort of thing?\nP0 Oh, a bit of string. An onion. Anything that took me past the ferry.",
 "arc2route0": "P0 I told him once you’d been sitting on the stairs with the dog.\nV0 Did he believe you?\nP0 He wanted to know how you’d looked.\nV0 What did you say?\nP0 Younger than him. I know now what he meant.",
 "arc2route1": "P0 I used to call up to him even when I had nothing.\nV0 Did he ever come down?\nP0 No. But after a while I’d hear him undo the window before I got round the corner.",
 "arc2end0": "P0 Were you really in?\nV0 You could have heard the dog if you’d stayed a minute longer.\nP0 I’m going to be cross about this for a little while.\nV0 All right.\nP0 Can I keep the card?",
 "arc2end1": "P0 What if there’s nothing for you that day?\nV0 Then all I’ll have to do is say hello.\nP0 Would you put that down too?\nV0 Give it here.",
 "arc3seed": "P0 Give me the crown. Your hands are shaking.\nM0 One moment. I’m looking for the smallest flame.\nP0 It’s on your sleeve.\nM0 Ah. I’ve been keeping my arm very still for quite some time and I couldn’t remember why.",
 "arc3route": "P0 That’s all of them. You can come down.\nM0 Would you mind being a little more specific?\nP0 The one at the very top. I see you up there.",
 "arc3route0": "P0 Who’s that going up on hands and knees?\nM0 One of the smaller ones. Rather steep.\nP0 Stay there. I’m coming up.\nM0 You have a bag to mind.\nP0 I’ve left it at the bottom.",
 "arc3route1": "P0 Will you come down if I say there’s tea?\nM0 Is there?\nP0 No. I’ll make it if you come down.\nM0 May I bring a friend?\nP0 How many cups, Morrow?\nM1 Three.",
 "arc3end0": "P0 You’ve left two little muddy marks below the knees.\nM0 Those are the feet. I took a liberty with the likeness.\nV0 Shall we go?\nM0 As far as the bend. I’d like to turn round and see it.",
 "arc3end1": "P0 Shall I fetch a cloth? There’s a drop on the edge.\nM0 I put it there. Bryn insists on carrying a full cup all the way from the house.\nV0 Does she spill much?\nM1 Less each year.",
 "arc4seed": "A0 You’re doing it again.\nC0 Doing what?\nA0 Holding your claw out behind you.\nC0 Waiting for the other wrench.\nA0 How big?\nC0 About the length of your arm. But you’re on the wrong side.",
 "arc4route": "C0 I’ll take the pull on my side. When I need help I’ll shout.\nA0 Ask me now. It’s going to get loud.\nC0 Vesper. Will you take the other end?",
 "arc4route0": "C0 Vesper. Other side, please.\nA0 I’m already there.\nC0 Can you feel it through the handle?\nA0 Yes. Close your eyes a moment. There. We’ve got it.",
 "arc4route1": "V0 Your wrench fits over that collar.\nC0 Turn it towards you. I’ll take the slack.\nV0 Tell me when.\nC0 You’ll feel it.\nV1 There you are.",
 "arc4end0": "A0 Once more.\nC0 It’s tight.\nA0 I know. Let it out a little. I want to get it right with my eyes shut.\nC0 Hold on. I’ll shut mine too.",
 "arc4end1": "V0 I’ve got my end. All right to let go?\nC0 Aye.\nV0 You’re still holding on.\nC0 I know. First time in years I’ve been over here with the weight off.",
 "arc5seed": "A0 Don’t move. I’m listening for the little squeak at the end.\nC0 That’s my boot.\nA0 Do it again.\nC0 Satisfied?\nA0 Yes. There was a boy at the abbey whose boots made that sound.\nP0 Did he sing?\nA0 I don’t know. I had him turning pages.",
 "arc5route": "A0 Pip, hold your hand up when the first one starts.\nP0 So you can hear?\nA0 So I can see. I want to know if somebody’s trying to get in under that bell.",
 "arc5route0": "A0 There’s a voice starting. Very faint.\nP0 Shall I ask them to speak up?\nA0 Give them a breath.\nP0 There. I can hear a whole name now.",
 "arc5route1": "P0 Two at once. I’ll ask one of them to wait.\nA0 Take the higher one. I’ll take the low one.\nP0 How do we know when to turn the sheet?\nA1 You remember. Wait for both of us to nod.",
 "arc5end0": "P0 You’re leaving the scratch on the bench?\nA0 I’m copying it into my part. Three whole beats.\nP0 What if he needs four?\nA0 Then I’ll have to look up from the page.",
 "arc5end1": "A0 Pip, will you turn for us?\nP0 How do I know when?\nA0 We’ll nod.\nP0 What if only one of you nods?\nA1 Then you’re to make us start again.",
 "arc6seed": "K0 There’s a small lad on my boat learning to dive. Wants to know how you got started.\nG0 Somebody threw my coat in.\nK0 Who?\nG0 Me. It was the only way I could be sure I’d jump.\nK0 I think I’ll keep that bit to myself.",
 "arc6route": "C0 What do I do if you start to slip?\nG0 Take hold where my elbow ought to be.\nC0 Here?\nG0 Very good. Most people go straight through.",
 "arc6route0": "G0 Tie that loose end round me, will you?\nC0 I thought you could reach.\nG0 I can. I’d like somebody at the other end all the same.\nC0 I’ll be here.",
 "arc6route1": "G0 If you’re staying, there’s a biscuit in the dry pocket.\nC0 You can keep a pocket dry under there?\nG0 I had a very good tin once. I’ve been practising the shape.",
 "arc6end0": "P0 You’ve tied the line round the button.\nG0 Just till he takes it. You always give the loose end to somebody you know.\nV0 Who had yours?\nG0 First time? Nobody. I wouldn’t do that again.",
 "arc6end1": "V0 Are you going to put anything in the tin?\nG0 I’ve put two in.\nP0 There’s only one left.\nG0 Yes. It was important to check the seal.",
 "arc7seed": "J0 Is there anything in the band?\nP0 A folded slip. “If found, return to the night office.”\nJ0 Please put it back.\nP0 I could put your name on it.\nJ0 The hat would still know where to go.",
 "arc7route": "P0 You’ve kept one.\nJ0 The office key.\nP0 You can put it back.\nJ0 In a moment. I want to see which side of the door the handle’s on.",
 "arc7route0": "J0 I’ve put the office key in the tray.\nP0 Will they know where to find you?\nJ0 I nearly wrote “river steps.”\nP0 Nearly?\nJ1 I put “away.”",
 "arc7route1": "J0 I’ve left the office key for the next clerk.\nP0 What time are you due back?\nJ0 I’ve left that space blank as well.\nP1 You’re getting the hang of it.",
 "arc7end0": "P0 Your H has a little wobble.\nJ0 I wrote it on my knee. The desk makes copies.\nP0 Shall I get you a fresh sheet?\nJ1 No. I’ll have your answer on this one.",
 "arc7end1": "P0 You’ve left the hour blank.\nJ0 There are twelve clocks in the arcade.\nP0 We’ll be there all day.\nJ1 Yes."
};
 return (key,p,base)=>{
   const closing=/^vow([0-7])end$/.exec(key);
   if(closing){
     const i=Number(closing[1]);
     return lines['arc'+i+'end'+p.quests?.[i]?.reply]||base
   }
   const hook=hooks[key];if(!hook)return base;
   const [i,kind]=hook,q=p.quests?.[i];
   const suffix=kind==='route'&&q?.step===3?q.reply:'';
   return base+'\n'+lines['arc'+i+kind+suffix]
 }
})();
