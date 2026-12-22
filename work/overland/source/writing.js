// Each newline hands the conversation to a speaker. The second character
// selects a portrait from the six expressions on that actor's sheet.
window.ChapterLines = {
coastStop:`V0 The wall used to be higher.
S0 These stones come up to my shoulder.
V1 I used to need a leg up to steal the pears.
S1 Would it help if I turned around?
V0 You said you bought one this morning. Have you still got it?
S0 Half of it. Here.
V4 It tastes the same.
S0 I’ve been carrying that pear for three miles. I keep checking to see if it’s still there.
V0 Do me a favor. Keep the seeds.`,
bayArrival:`S0 The pier’s empty. The ferry usually ties up on the right.
V0 I can see the pilot’s log hanging from the last post.
S0 And somebody’s sorting mail under those little bells. Maybe they saw who got off.`,
pip:`P0 Larkwell?
V5 How did you know?
P1 I ask everyone. You’re my first yes.
P0 Pip. Redpost night delivery. I’m looking for the man who rings the bell in Larkwell.
V0 My dad. What’s happened?
P0 I have a letter for him. I tried his house on Mill Lane this morning.
V0 How far did you get?
P4 Fourth house on the right. That’s where the front step should have been.
P0 I stepped up anyway. Fell on my face.
S0 Do you know what time that was?
P0 Ten past nine. I filed a report about the step.
S3 I left the fruit stall at nine. I’d have heard the place come down.
V0 Show me the letter.
P0 I’m afraid I can only show you the envelope.
V4 That’s my writing.
P5 Then perhaps you can tell me where to deliver it.`,
pipAgain:`P0 The pilot keeps a log at the end of the long pier. And the mail pouch goes under the seat of the little boat.
V0 The one below the stairs?
P1 That’s her. The bottom leaks a little.`,
ferry:`S0 Last night’s ferry carried twelve passengers. All twelve got off here.
V0 Any names?
S0 Two families from the coast. Three mill hands. A woman with a crate of chickens.
S0 Here’s the pilot’s entry for this morning. “Turned back. Could see the slip. Couldn’t find the town.”
V4 So nobody came across this morning.
S0 The pilot drew a little boat in the margin. See the envelope on the sail?
V0 That’s the skiff below the steps. She only carries mail.`,
boats:`V0 The mail skiff. Dad taught me to row in this thing.
S0 Mind your sleeve. There’s black grease on the gunwale.
V0 It’s under the seat, too. Here, pull this end.
S0 A mail pouch. Empty except for a brass ticket.
V0 “Bell Bridge. East arch. Last collection held.”
S0 There’s a tiny clock set into the brass. Both hands have snapped off.
V0 It’s a claim ticket. The arch has a box for letters that miss the boat.`,
readyTower:`P0 Let’s have a look at that ticket. Oh, good. The night mail is still in the arch.
V0 Can you open it?
P0 With this, yes. If we can find the time of the last collection.
S0 The schedule says six.
P0 It says “when the tower strikes six.” The box records the exact minute it hears the bell, by the harbor clock.
S0 The keeper tapes the bells. He once made me listen to an entire afternoon in Rillport.
V0 Where does he keep the tapes?
S0 Up in the lighthouse, past the sorting shed. Come on.
P0 I’ll watch the post. If anyone comes asking for you, what do I tell them?
V0 Tell them I’m on my way home.`,
towerEarly:`S0 Let’s see what we can find out here first. It’s a hundred and twelve steps to the top.
V0 You counted?
S1 I had to stop and rest a few times.`,
bells:`S0 One bell for incoming mail. Two for outgoing.
V0 How do you know?
S1 I spent a summer delivering my own maps. I made more on the deliveries.`,
blue:`V4 Blue paint. Same brass handle.
S0 Shall I knock?
V0 No. That’s the wrong side for the hinges.
S0 You can tell from here?
V1 I spent half my childhood taking our door off to get Dad’s workbench through it.`,
ferryAgain:`S0 Twelve passengers last night. Nobody since.
V0 Dad could always tell who’d been on the ferry by the mud they brought up the lane.`,
boatsAgain:`V0 Still a bit of grease on my cuff.
S1 Better there than on the map.`,
returnPip:`P0 Well?
V0 Five fifty-three. Then six strokes. Then Dad’s ring.
P5 The little tick! He used to do that for me when the wind was bad.
P0 Six strokes meant it was time to leave. The little tick meant he’d seen me wave.
V4 I thought he only did that for me.
P0 He told me to watch for you on my rounds. Said you’d be wearing a red scarf.
V0 I was, when I left.
P1 Well, I had to allow for a bit of extra fabric.
S0 Can we take the ticket up to the arch?
P0 I’ll have to come with you. The ticket fits into this piece on my chain. You need both halves to open the box.
P0 One more thing. Do you want the letter back?`,
keepLetter:`V0 Leave it in the bag. If you see him before I do, give it to him.
P0 Do you want to add anything?
V4 I spent two weeks on those three lines. Another word and I’ll miss him again.
P0 Then it stays on my round. I’ll put it on top so it doesn’t get bent.`,
takeLetter:`V0 I’ll take it. I owe him those words in person.
P0 Sign here, please.
V0 What do I put for the reason?
P1 “Sender overtook letter.” We get that quite a bit in the hills.
V4 I thought it would beat me by a fortnight.`,
joined:`S0 If we cut across the fields by Redpost we can get to the bridge from the south.
P0 Put me down for the whole trip. There’s no point running a post if you can’t find the houses.
V1 Is that your official reason?
P0 It will be when I find the form.`,
depart:`P0 Have we got both halves of the ticket?
S0 Yours is on your chain. Mine’s in the fold of the map.
V0 Then let’s go.`,
earlyExit:`V0 There’s still something I need to do here.`,
eastStop:`P0 That’s the west gate of Redpost. My sorting desk is in the left tower. Third window down.
S0 I wondered why one of the windows was so low.
P1 They moved it for me.
V0 Pip, where did you pick up my letter?
P0 South barracks. It had been sitting in the outgoing tray for eleven days.
S0 You’re a soldier?
V0 I was. When they called the roll on Monday, I kept walking.
S0 Are they looking for you?
V0 Probably.
P0 If anyone asks, I haven’t delivered anything to you.
V0 You’d lie for me?
P1 I have a very narrow definition of delivery.`,
eastTaken:`P0 That’s the west gate of Redpost. My sorting desk is in the left tower. Third window down.
S0 I wondered why one of the windows was so low.
P1 They moved it for me.
V0 Pip, where did you pick up my letter?
P0 South barracks. It had been sitting in the outgoing tray for eleven days.
S0 You’re a soldier?
V0 I was. When they called the roll on Monday, I kept walking.
S0 Are they looking for you?
V0 Probably.
P0 That receipt you signed is in my private ledger.
V0 They’ll ask to see it.
P1 I’ll send them a copy. I know a tray where it’ll be safe for eleven days.`,
bridgeIntro:`V5 That’s our bell. I’d know that crack in the rim anywhere.
S0 The stones under it are moving.
P0 A Bell Keeper. It used to stand outside the tower and let children hang off its thumbs.
V4 We’d swing till it shook us off.
P0 It’s planted its feet across the bridge. Both rails are bending.
S0 Let me find the crack. Pip, can you send a blow back to Venn?
P0 If he’s ready to catch it.
V0 Give me a second to brace first.`,
crossWin:`V0 It’s gone quiet.
S0 The arch is still standing. There’s a little brass door on this side.
P0 Give me the ticket. Carefully. It’s got a burr on the edge.`,
crossQuiet:`P0 I kept expecting it to turn around.
V0 It used to let me past if I walked on tiptoe.
S0 Here’s the arch. I can see a little brass door.
P0 Give me the ticket. Carefully. It’s got a burr on the edge.`,
register:`P0 Two halves together. Five fifty-three. There.
S0 Did it open?
P0 Only the cover. Three little windows underneath. One for each stop on the last round.
V0 The tower, our house and the bridge. There are little pictures of them.
P0 You have to trace the way the bag came in. Start with the first pickup.
S0 Where did your father leave his letters?
V0 On the hook by the blue door. The post came while he was up in the tower.
P0 I always collected his on the way to pick up the tower log.
S0 Then you’d bring the lot here for the boat.
P0 Exactly. Show me on the map. I’ll turn the wheels.`,
inBox:`P5 It’s jammed. Something’s caught in the hinge.
V0 Let me get a finger under it.
P0 Please keep all fingers out of the… Oh. Thank you.
S0 There’s one envelope. Venn, it’s addressed to you.
V4 He sent it to the barracks.
P0 No collection mark. He must have slipped it in after my round.
V0 Give me a minute.`,
letter:`V4 “Son, I took the floorboards up to find that rattle in the tower.”
V0 “Remember the wire we used to talk down when you were small? It runs all the way up to the copper lift.”
V0 “Yesterday I heard our bell coming back up it. Seven minutes after I rang it.”
V4 “Today I heard you laughing. You can’t have been more than six.”
S3 Is there a date?
V0 Yesterday. There’s a bit on the back.
V4 “If you’re still angry with me, just put my name on an empty envelope. I’d like to see your handwriting.”
P4 I should’ve got your letter to him sooner.
V0 You carried it as far as you could.
S0 The copper lift is at Cinderwick. Do you think the other end of that wire is still there?
V0 Dad never threw anything out. If that wire’s still there, I know how to call him.`,
northStop:`S0 I can see the wire. It runs right along the fence.
V0 We used to tie a spoon to it. He’d pluck his end in the tower and the spoon would dance across the kitchen table.
P0 What did you do at your end?
V1 Knocked twice if I wanted him to come home.
P0 And if he was busy?
V4 He’d knock once. It meant he’d be another minute.
S0 Did he ever manage it in a minute?
V1 Once. He’d been standing outside the kitchen window the whole time.`,
worksArrival:`S3 The forge is going. I can smell bread. Where is everybody?
P0 Shift change. Usually you can hear them singing all the way from the road.
V0 The mill’s stopped. We’ll have to release the brake to reach the lift.
S0 Look around before we go in. Somebody’s left supper out.`,
supper:`P0 May I have the end of that loaf?
V0 Can you eat bread?
P1 No, but I can carry it until you remember to.
S3 Wait. Look at the steam over that bowl.
V0 The breeze is blowing the smoke sideways. Why isn’t the steam moving?
S0 There’s a fly in it.
P3 I think it’s been trying to land this whole time.
V4 Leave the bread, Pip. Whoever sat here might still be hungry.`,
cart:`V0 That grease again. Same as the mail skiff.
P0 They grease the skiff’s oarlocks with it. The mine sends a tin down every week.
S0 A brass tag on the axle. Can you read it?
P0 “Loaded car. Ring twice before release.” There’s a little picture of a wheel.
V0 A signal code. They’ll have one for each station.
S0 I’ll put the cart in my notes. Two rings.`,
forge:`S0 The hook’s still warm.
V0 “Three rings for the forge.” There’s an older word under “forge.”
P0 Foreman. They replaced him with a whistle.
S1 I’m going to assume that’s a joke.
P0 I miss the whistle.`,
wheel:`S0 Follow the chain. The wheel pulls on the brake at the top of the tunnel.
V0 I can see three little hammers wired to it. Which one goes first?
P0 There’s a plate down here. “Signal in order. Forge, cart, mill.”
S0 The brake won’t lift until all three stations have answered.
V0 So we can ring the whole sequence from the mill.`,
mill:`V0 One ring for the mill. There’s a brass handle here with enough room for two hands.
S0 The cable runs under the steps to that big wheel.
P0 You can call all three stations from here. Even if there’s nobody left to answer, the brake should hear us.`,
house:`V0 Those boots are still laced.
S0 Somebody’s drawn a little chalk line round each one.
P1 There’s a child here who tries to catch her dad growing. Every time I come through she measures him.
V4 I hope she gets another chance.`,
millReady:`S0 The chain moved.
P0 Just enough to lift the brake. Keep your hands clear of the wheel.
V0 The gate’s up. Follow the rails into the tunnel.`,
mineIntro:`P3 A Tinwhistle. I take back what I said about missing it.
S0 If it calls, that Slagback will charge.
V0 It’s blocking the lift. I’ll take the big one.
P0 Then I’ll stop the bat before it sings.`,
mineWin:`P0 My ears are still ringing.
S0 I can hear something underneath it. Down by the floor of the lift.`,
mineQuiet:`P0 They’re still watching the track. Don’t let the gate slam.
S0 Wait. There’s a sound coming up through the floor of the lift.`,
wire:`V0 Here. See where the copper’s gone green? That’s his knot.
S0 It goes straight down the shaft.
V0 Hold the lantern steady a second.
P0 I can wind the slack in for you.
V0 Slowly. Stop when you feel it pull back.
P5 It’s pulling now.
S0 The thread on my cuff’s standing up.
V4 If he’s at the other end, there’s one thing he’ll know.`,
reply:`P0 One knock.
V4 Another minute.
S0 Venn. Look at the map.`,
light:`S5 There’s a second light. Downstairs, by the blue door.
V0 That’s the kitchen.
P0 Can you see him?
V4 No. But he always left that lamp on for me.`,
lastSend:`V0 Pip, is my letter still on top?
P0 Right here.
V0 Open it, Pip. Read him the first line for me.
P4 “Dad, I’m coming home.”
V4 The other two can wait.`,
lastTake:`V4 I had three lines written down. I thought I’d need all three.
S0 What was the first one?
V0 “Dad, I’m coming home.”
P0 Can he hear you?
V4 I think so.`,
last:`S3 Look at the mill in Cinderwick.
P0 The sails are turning. We did lift the brake.
S0 Pip, they’re turning on my map.
V0 Which way?
S3 Backwards.`
};
