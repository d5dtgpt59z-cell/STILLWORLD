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
  won:`V0 Here’s the end he cut off. I kept asking why he’d wasted a good hammer on me.
S0 Read what’s stamped underneath.
V0 “Two men. One day.” He charged them for both of us.
P0 Taking it home?
V0 There’s another apple box by the door. Someone’s coming in tomorrow.`,
  question:'What goes on the low hook?',answers:['Both our names','A mark for height'],
  response:[`V0 I’ll put my name under his. Plenty of room for a third.`,`V0 Anyone tall enough to reach the hook can start on the little nails.`],
  end:`P0 There. I can reach it.
V1 You’ve got a job already.
P1 I get Wednesdays off.`,
  where:'dBoots',
  echo:[`Y0 Whose name is that under ours at the mill?
V1 A fellow who can give us Wednesdays.`,`Y0 Somebody’s been measuring himself against the door at the mill.
V1 Did he count the hat?
Y1 He did.`],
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
  won:`S0 Look. She’d penciled in a whole set of steps.
V0 You can hardly see them.
S0 I rubbed them out. There was a rule about other people writing on a survey.
P0 Can you give her a pencil?
S0 Two. One to keep.`,
  question:'Where can pilots amend the chart?',answers:['At the landing','On the mail boat'],
  response:[`S0 Pin it low on the shelter wall. The children use these steps too.`,`S0 Sew the chart into the back of the log. Leave the next page blank.`],
  end:`P0 Is that the official seal?
S1 A wet thumb. We’ve had our first correction.`,
  where:'dSurvey',
  echo:[`S0 Someone’s added a handrail to the landing.
M0 In pencil?
S1 In oak.`,`S0 The pilot’s sent back the log. She’s filled the next page already.
P0 More steps?
S1 A recipe for getting chalk out of socks.`],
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
V0 “I have been given the west round. Please be at home when I call.” You wrote this?
P0 I wanted somebody I knew to open the first door.`,
  question:'What does Venn put on the back?',answers:['I was in','Call again'],
  response:[`V0 I was in. I sat on the stairs with the dog so he wouldn’t bark.`,`V0 Call again. I’ll leave the front window open so I can hear you.`],
  end:`P0 Can I keep the card?
V0 I thought you might. That’s why I wrote the answer on it.`,
  where:'dBreakfast',
  echo:[`P0 I’ve got your card in the front of my book. “I was in.”
V1 I was. All afternoon.`,`P0 You told me to call again. I have.
V1 I know. I heard the window rattle.`],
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
M0 I do, of course. Then I turn it out when I go.
P0 She’s left you a brush. There’s a note on the handle.
M0 “How are you going to find your way back in the dark?”`,
  question:'What goes beside Morrow’s name?',answers:['Two little knees','A cup of tea'],
  response:[`M1 She gave me knees in her drawing. I’ve never been so pleased with a pair of anything.`,`M0 A cup with a saucer and a little bit slopped over the edge. It’s a long walk.`],
  end:`V0 You’ve left it burning.
M0 Yes. Would you mind coming back with me in a minute?
M0 I’d like to see it from the road.`,
  where:'dStone',
  echo:[`P0 There’s a lamp with two little knees at the foot of the hill.
V0 He can see it from here.`,`P0 Who’s painted a cup of tea on a lamp?
V1 Someone who’s been expecting it since Tuesday.`],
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
  won:`C0 Listen. That last click.
A0 It’s coming from his side.
C0 He filed one tooth a little shorter. When that one came round he knew I’d got my end tight.
V0 Did you do the same for him?
C0 No. I used to shout.
C0 I could file one now.`,
  question:'Who holds the wrench for Orrik?',answers:['Vesper','Venn'],
  response:[`A0 I’ll do it. Tell me when.
C0 I think you’ll hear it.`,`V0 I’ll take this end. You’ll have to tell me which way.
C0 Towards you. I’ll try not to shout.`],
  end:`C0 There. Now either of us can tell when the other one’s ready.
C0 Your bag’s all right there, Venn.`,
  where:'dMusicians',
  echo:[`A1 I can hear that tooth in the beat.
C0 I’d be disappointed if you couldn’t. You held the wrench.`,`C0 You’ve got my brother’s wrench in your bag, Venn.
V0 I’ll bring it back.
C0 I put it there.`],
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
  won:`A0 Listen to the bit between the notes.
P0 “Turn the page.”
A1 Oh, Teo. He was up there turning pages for me. I thought he was following the music.
C0 He was trying to tell you to turn his?
A0 He’d written a second part. It’s been folded inside the cover all this time.`,
  question:'How should the second part start?',answers:['A single voice','Two voices'],
  response:[`A0 I’ll give him the first line. I can come in where he takes a breath.`,`A0 We’ll sing the first bit together. He can let go of my hand when he likes.`],
  end:`P0 You’re leaving that scratch in the wood?
A0 I’m putting it in the book.`,
  where:'dMusicians',
  echo:[`A0 Give me the third beat. I promised Teo he could start on his own.
C1 I’ll count him in.`,`A0 Teo wants to know if you can sing.
C0 I can if he holds my hand.`],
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
  won:`G0 My first diving coat. There used to be room for a whole other boy in here.
P0 Now you can just get your arm in.
G0 That little fellow learning to dive off Kit’s boat keeps coming home blue.
V0 Does he want a coat?
G0 He put his name in while I was trying it on. Look under mine.`,
  question:'What goes in the pocket?',answers:['A length of line','A biscuit tin'],
  response:[`G0 Every diver needs a line. You give the other end to someone who’ll pull you out.`,`G0 It’s a good tin. I’ve had a biscuit down ten fathoms and back in that tin.`],
  end:`P0 You kept a button.
G0 Just the one with the anchor. The little chap’s put a toggle in already.`,
  where:'dCircle',
  echo:[`G0 My coat’s made its first dive. Kit had the other end of the line.
V0 Did it fit?
G1 It will.`,`G0 There was a biscuit on my step this morning.
P0 How was it?
G1 Dry as a bone.`],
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
J0 You. I’d like to take a walk on my day off.
P0 You could have asked.
J0 I haven’t finished writing it yet.`,
  question:'Where does Hush invite Pip?',answers:['To the river','To the arcade'],
  response:[`J0 Meet me on the river steps. Leave the bag at home.`,`J0 Meet me under the clocks in the arcade. Leave the bag at home.`],
  end:`P0 Your H has got a little wobble.
J1 Yes.
P0 Would you like a fresh piece of paper?
J1 No. I’ll have your answer on this one.`,
  where:'dClerk',
  echo:[`P0 I can do Sunday. I’ll see you by the river.
J1 Both hands free?
P1 Both.`,`P0 Sunday under the clocks. How will I know which one?
J1 I’ll be under it.`],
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
