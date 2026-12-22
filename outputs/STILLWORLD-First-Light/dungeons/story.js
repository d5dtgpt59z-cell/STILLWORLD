// A chapter's entrance and exit make sense even if the side passage is missed.
// The name in the journal belongs to the thing found, not the speaker.
window.DeepLetters={
  1:{name:'Three hooks',text:'The first hooks Venn made at the works.'},
  2:{name:'Little chair',text:'Morrow rode on his mother’s shoulder.'},
  3:{name:'Pay slip',text:'Orrik earned a penny for minding the tide.'},
  4:{name:'First recital',text:'Vesper’s father clapped between verses.'},
  5:{name:'Bottle',text:'She said yes. Her mother wants the bottle.'},
  6:{name:'Lunch order',text:'Ivo packed lunch for the night clerk.'},
  7:{name:'Brass plate',text:'The inspection date was on the back.'},
  8:{name:'First post',text:'A little handprint. Delivered in person.'},
  9:{name:'Pie bird',text:'Saltmead’s baker had a blue one too.'},
 10:{name:'Wool mitten',text:'Five names inside one small cuff.'},
 11:{name:'Brass crab',text:'One claw polished bright by Orrik’s hand.'},
 12:{name:'Birthday slip',text:'Seven wishes for a different day.'},
 13:{name:'Minute glass',text:'Hush made a little more time for replies.'},
 14:{name:'Pocket lens',text:'Tom used it to make the moon small.'},
 15:{name:'Old bill',text:'Venn drew the tower on wheels.'},
 16:{name:'Envelope',text:'“Dear Pip. I’m home.”'}
};

Object.assign(ChapterLines,{
 deep1In:`S0 Why polish just the backs of those hooks?
V0 Whoever brings the post turns yours round if you’ve got a letter.
P0 You can see it flash all the way from the lift.`,
 deep1Find:`P0 Three little hooks in a row. One’s upside down.
V0 My first morning at the works.
P0 What did the foreman say?
V1 He hung his hat on it and waited.`,
 deep1Out:`P0 I always meant to ask you to make me one.
V0 A hook?
P0 I’d like to be at the other end of the walk when somebody turns it round.`,

 deep2In:`P0 That arrow on the root points back the way we came.
M0 It pointed to the gate when I cut it.
V0 How long ago was that?
M1 I had to stand on a box.`,
 deep2Find:`P0 A chair the size of a matchbox!
M0 My mother made it. She sewed it to the shoulder of her coat.
P0 Was it yours?
M1 On days when I was little.`,
 deep2Out:`M0 If one of those lamps goes out while we’re down here, I’ll have a door to knock on.
V0 Tell me which door. We’ll go together.
M4 Thank you.`,

 deep3In:`S0 I’ve put four knots on the chart for the sea. Four for the river.
C0 In pencil, I hope.
S1 You get ink when I’ve seen your dial.`,
 deep3Find:`P0 “Pay Orrik one penny for minding the tide.”
C0 My first wages. My brother wrote that.
V1 Were you any good?
C1 Came in twice a day, didn’t it?`,
 deep3Out:`V0 Both posts said the crossing’s safe. What if the dial agrees?
C0 Then I owe you a trip back to Underbough.
M0 And if it doesn’t?
C0 Then I owe you a repair.`,

 deep4In:`A0 When we pass under the big pipes, open your mouth a little.
P0 Will it help with the pressure?
A1 I’d like to know what note you are.`,
 deep4Find:`P0 There’s a rest here marked “Wait for Father.”
A0 My first recital.
V0 Was he late?
A1 He kept clapping between verses.`,
 deep4Out:`A1 B flat.
P0 I beg your pardon?
A0 You. A very respectable B flat.
P1 Could you teach me another one?`,

 deep5In:`G0 The bell has to go through the sorting floor to get to Station Nine.
C0 And somebody’s stacked a load of scrap on the hatch.
G1 We used to call that the stock.`,
 deep5Find:`P0 A message in a bottle. “Will you marry me?”
G0 Turn it round.
P1 “Yes. Bring the bottle back. It’s Mother’s.”`,
 deep5Out:`C0 Everybody in. Who’s got the other end of the hose?
G0 Kit.
C0 I didn’t hear you ask her.
G0 She’s had hold of it since we left the shop.`,

 deep6In:`J0 Staff only.
P0 Would you mind putting us to work?
J0 Night shift. Eight vacancies.
G1 What a stroke of luck.`,
 deep6Find:`P0 A note from Ivo. “Lunch is in the bottom drawer.”
S0 There’s more on the back.
P1 “Please don’t stamp the sandwiches this time.”
J1 Received in good order.`,
 deep6Out:`P0 That’s the last receipt filed. Do we get to go home now?
J0 Report to the night office.
G0 What about our wages?
J1 Apply in person.`,

 deep7In:`S0 I can see Redpost from here. There’s the school roof.
V0 Has anybody seen that loose tile?
P0 Somebody’s coming round the corner with a ladder.`,
 deep7Find:`S0 A brass plate. “Inspected by Orrik.”
C0 Turn it over.
S0 “Please inspect again next Tuesday.”
C4 Nobody ever turned one over.`,
 deep7Out:`V0 Pip, how’s he getting on with that ladder?
P0 He’s got it up against the school.
V0 Is he climbing?
P4 I’ve been watching him. He’s still got one foot in the air.`,

 deep8In:`P0 Venn, would you walk ahead of me for a bit?
V0 Of course.
P4 I kept thinking I could hear your boots. Then I’d stop and they’d stop too.`,
 deep8Find:`P0 My first collection from the low slot. I put it in so children could post their own letters.
V0 A handprint in jam. Where were you meant to take it?
P1 It was for me.`,
 deep8Out:`V0 Pip? You’ve stopped.
P0 Keep going. Just a few more steps.
V0 Like this?
P1 Yes. I can still hear you.`,

 deep9In:`V0 How’d they get those arches to bend like that?
S0 They’re ribs. See the way they join at the top?
P3 I’d quite like to know where the head is.`,
 deep9Find:`S0 A little blue bird with flour in its beak.
V0 You bake it into a pie to let the steam out. We had one just like it.
P0 Did yours sing?
V1 If you sat close enough.`,
 deep9Out:`S0 Keep your foot off that line.
V0 I thought it was a root.
S0 It’s a rope. Watch the end.
P3 Something’s pulling it.`,

 deep10In:`V0 Your arrow’s pointing straight at the bridge now.
M1 I had a word with that tree.
S0 And it listened?
M0 I brought my knife.`,
 deep10Find:`P0 A mitten on the thorns. How do we find out whose it is?
M0 Turn the cuff out. There’ll be a name.
S0 There are five.
M1 Ah. I know that family.`,
 deep10Out:`V0 Are they doing sums?
M0 Bryn’s asking each of them in turn.
P0 On a school outing?
M0 As long as she gets twenty answers she’s got twenty children.`,

 deep11In:`V0 That pipe’s humming. Put your hand on it.
C0 I can feel her starting the tune again.
P0 How do we tell Vesper we’re coming?
C0 Give me a bit of room. I’m going to sing.`,
 deep11Find:`P0 Another brass crab. The claw on this one’s worn smooth.
C0 I made him when I was learning to dive.
V0 What did he do?
C4 Held my hand.`,
 deep11Out:`C0 Pip, lend me Vesper’s letter. I can lift that catch with the corner.
P2 It’s a very important corner.
C0 There. Did you hear it go?
P3 I heard something tear.`,

 deep12In:`G0 Nobody step between the rails.
C0 The wheels have stopped.
G0 They’ve stopped seven times today. I’ll go first.`,
 deep12Find:`G0 The birthday boy asked me to keep his wishes safe. Here’s the list.
A0 He’s written the same word seven times.
V0 What did he wish for?
G4 Tomorrow.`,
 deep12Out:`V0 Noll, we’re all across.
G0 Give me a moment. I’m counting my feet.
P0 How many are you short?
G3 I’ve got one over.`,

 deep13In:`J0 How long does it take to get to tomorrow?
M0 That rather depends on where you are.
J0 I said I’d ask again.
M1 I’ll remind you.`,
 deep13Find:`P0 “Time allowed for a reply. One minute.”
V0 There’s no sand in the bottom of this glass.
P0 Did it stop when the ground split?
J1 I used glue.`,
 deep13Out:`J0 Pip, may I have a page of your appointment book?
P0 Here. Who’s it for?
J0 Morrow.
M1 I said I’d remember.`,

 deep14In:`S0 Careful. That bit of sky’s in the water.
V0 How can you tell?
S0 I’ve been watching the same star go past my boot.`,
 deep14Find:`90 That’s Tom’s little glass. Here, try it.
P5 I can see the windows of the bakehouse!
90 Turn it round. He used to see how small he could get the moon.`,
 deep14Out:`S0 I can see Tom on the steps.
90 Keep an eye on him for me, will you?
S0 I will.
90 I’ve got something to say to that machine.`,

 deep15In:`P0 It feels funny carrying an empty bag.
V0 All seven delivered.
P4 I liked knowing where everybody was supposed to be.`,
 deep15Find:`V0 That’s one of Dad’s old bills. I used to draw on the back.
P0 You’ve put wheels on the clock tower.
V1 That way he could come home for dinner and still keep an eye on the time.`,
 deep15Out:`P0 Where shall I bring the post tomorrow?
V0 Number eight, Mill Lane.
P0 I was hoping you’d say that.
V1 I’ll walk the round with you.`,

 deep16In:`V0 Pip, will you stand here a moment? Look up towards the tower.
P0 There’s a little flash of light.
V1 Good. I wasn’t sure you’d see it from here.`,
 deep16Find:`P0 An envelope for me. Venn, that’s your writing.
V0 Go on. Open it.
P4 “Dear Pip. I’m home.”
V1 I thought you might like it in writing.`,
 deep16Out:`P0 You made me a hook.
V0 I had a bit of copper left.
P1 Would you mind turning it round again? I’d like to walk up twice.`
});
