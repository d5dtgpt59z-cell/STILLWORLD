from pathlib import Path
p=Path('../../narrative/SCENES.md')
s=p.read_text()
def change(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
# Structure
change('I stood on the loose board to see if he’d come.', 'I tell people I ran. Truth is, I stood on the loose board to see if he’d come.')
change('I stood where it ought to be this morning.', 'I could walk right through it now.')
change('### tTower','''### tLetter
V0 “Dad, I’m coming home.”
Y0 I like that bit.
V4 “I’m sorry I left you on the doorstep with those men.”
V0 “I couldn’t think of anything to say to you that would make you want to see me again.”
Y0 Why would you think I wouldn’t want to see you?
V0 I told Mrs. Fenn I’d keep them off the step. I knew every man in that patrol. I took them through the lane myself.
Y0 Then the shooting started.
V0 And I ran.
Y0 You came back in the dark. Put a week’s pay through the letter box and stood on that board.
V4 You heard me?
Y0 You kept shifting your weight. I could hear you working up the nerve to knock.
V0 Why didn’t you come down?
Y0 I was angry. I thought I’d let you stand out there a bit.
V0 The ferry went without me.
Y0 I heard it go.

### tTower''')
# Character
change('I conducted the service. I see the difficulty with that sentence.', 'Forgive me. I married two people. I was the one with the book.')
change('The woman who owns that thimble used to wait by the coach with her hands in her sleeves.', 'A lady at the third stop waits for that box with one side of her hair pinned up.')
change('I was just thinking how old her hands will be.', 'I’ve got her earring here. Every day she puts the other one on.')
change('There’s a girl with a pony I’m waiting to see on foot.', 'There’s a girl with a pony I’d like to see on foot.')
# Naturalism
change('A very long engagement to a man called O.', 'Usually a snail. I kept an eye on the garden.')
change('A4 How long a rest did they get?', 'A4 How long was it quiet?')
change('Somebody’s snoring.', 'That one snores.')
change('The men with the paint came after. I watched them cover the quay.', 'When they painted over the rest I stood there and watched.')
change('What did you put inside, Hush?', 'What’s on the slip?')
# Emotional rhythm
change('P0 He’s got his hands over his ears.', 'P0 He’s got his hands over his ears.\nP0 Oh. You all have.')
change('V0 Move over.', 'V0 I’ve got time.')
change('P4 I’ve just come from there.', 'P4 I’ve just come from there.\nP0 I could have taken it with me.')
change('V0 Whose hand was it?', 'V0 The hand you let go. Do you know whose it was?')
change('P0 There used to be a dog here.', 'P0 There used to be a dog on this round.')
# Pace
change('P0 Start again. Number eight. Mill Lane.','P0 Number eight.')
change('V0 Try mine.', 'V0 Here. Try mine.')
change('G0 First thing it hears goes in the book. Then the page turns.', 'G0 One entry. Then the page turns.')
# Continuity
change('I dropped a button when he hit me.', 'He’s got a little bell on his collar. He hates it when he’s trying to sleep.')
change('G0 It’s only brass.', 'G0 He might wake up.')
change('V0 You said to put my foot against the door. The time before that you said a very rude word.', 'V0 You said you’d hold it there as long as I liked.')
change('P0 Last time I came up here.', 'P0 Just before you took the letter.')
change('I could still hear you laughing.', 'I could hear you breathing the whole time.')
change('I wasn’t laughing. Look in your hand.', 'I was holding my breath. Look in your hand.')
change('I could hear you breathing the whole time.', 'I could hear you holding your breath.')
change('I was holding my breath. Look in your hand.', 'I am a bit dizzy. Look in your hand.')
# Foreshadowing
change('### road02a','''### road02c
P0 You’ve folded the receipt into a boat.
V0 My father used to make these on the ferry. I could never do the last fold.
P0 Give it here.
V0 You know how?
P0 No. I want to learn too.

### road02a''')
change('the receipt into a boat','your letter into a boat')
change('I know a house with a room over the shop.', 'I know a house with a blue door.')
# Interaction
change('I’ll wait here with the lamp.', 'I’ll wait here. Hold the lamp up high.')
change('P0 I’ll get her things.', 'P0 Keep going. I’ll get her things.')
change('I knew every man in that patrol. I took them through the lane myself.', 'They were my patrol. I took them through the lane myself.')
p.write_text(s)
