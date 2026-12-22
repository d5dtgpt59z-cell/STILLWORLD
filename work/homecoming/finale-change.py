from pathlib import Path
p=Path('sequel/finale.js')
s=p.read_text()
def chapter(key,body):
 global s
 start=s.index(key+':`')+len(key)+2
 end=s.index('`',start)
 s=s[:start]+body+s[end:]
chapter('mEntry',"""U0 Seven households remain on the Mill Lane circuit. A return is unsafe while any household is unready.
P0 Then let me speak to them.
U0 The last time I did that, the water came through the doors.
S0 This time we know where the water is.
J0 Two desks. A way out and a way back.
C0 See that shaft between the wings? It turns every lock in every street.
V0 And the green wire?
C0 That’s how it hears us. When the wings fold, break the shaft. Mind that wire.""")
chapter('mWeight',"""C0 Venn. Now.
V0 It’s through.
C0 The teeth are off every wheel. Even a new shaft couldn’t lock those doors again.
P0 Hello?
U0 I’m here.
U0 I can hear a little girl. She’s counting the children on the stairs.
P0 Can you keep count with her?
U0 Eleven. Twelve.""")
chapter('mAnswer',"""P0 One knock for another minute. Two knocks for home.
A0 Those asking to go home will tell us which way. Listen before you send them.
S0 If the line goes quiet, leave it open.""")
s=s.replace("mSix:`", """mWitness:`P0 We found the end of the recording. You can hear her on the green wire.
U0 The woman at the pump?
P0 “Seven up. I can hear them. Please tell their people I heard them.”
U0 I’ve had the first half of her sentence for years.
P0 Come on. I’ll help you tell them.`,
mSix:`""")
chapter('mSix',"""P0 Six replies. The seventh wire goes up through the floor of the tower.
V4 Number eight.
U0 The baker’s little one is asleep. Shall I keep the line open?
P0 Please. They’ll call you when they’re ready.
U0 When I close my eyes I can still hear the water.
S0 I’ll stay with you. You can tell me where it went.
V0 Pip, come up with me.""")
chapter('mBoy',"""Y0 There’s a little boy up here watching the road. He’s wearing your first pair of boots.
V0 Still laced?
Y0 He’s afraid he’ll miss you if he stops to tie them.
V4 Dad, that’s me. I used to stand up here and look for you.
Y0 He wants to know when you’re coming home.
V0 Tell him he can come and see.""")
chapter('mReply',"""P0 Two.
V4 I heard.
Y0 Give me a hand, then. These steps have got a lot steeper.
V0 We’ll take them together.""")
s=s.replace("   carry:b=>({waited:!!b.waited,preparedArchive:!!b.prepared})", "   carry:b=>({waited:!!b.waited,preparedArchive:!!b.prepared,locksBroken:true,millReplies:b.millReplies||[]})")
s=s.replace("     ['The Archive','Use both desks to get the first move against the Archive.'],","     ['The Archive',openWay(b,p)?'The locks are broken. The Archive can still hear the houses.':'Use both desks to get the first move against the Archive.'],")
s=s.replace("       case 'circuit':return say('mAnswer',()=>open('relay'));","""       case 'circuit':{
         const witness=flag('witnessWire')&&!b.witnessHeard;
         return say(witness?['mWitness','mAnswer']:'mAnswer',()=>{
           if(witness)b.witnessHeard=true;
           open('relay')
         })
       }""")
s=s.replace("         api.fx('brass');","         window.GameScore?.knock?.();")
i=s.index("    ['The schoolhouse'")
j=s.index("   ];",i)
s=s[:i]+"""    ['The schoolhouse','Two knocks. All twelve are here. We can see the red flags.','Look for the flags beside the steps.',0],
    ['The chandlery','Two knocks. We’ve lamp oil for the quay. Too heavy to carry.','Kit can take the barrels by water.',2],
    ['Above the bakery','One knock. The baby’s asleep at last. Let her have this.','Leave the line open while she sleeps.',1],
    ['The laundry','Two knocks. Dad’s chair is by the mooring. Can you lower a ramp?','Kit can lower the ramp at the mooring.',2],
    ['The watchman','One knock. I promised my relief I’d keep this lamp lit till he came.','Hold his place until help arrives.',1],
    ['The school gate','Two knocks. My girl’s last in line. I can see her on the steps.','She’s following her class down the stairs.',0],
    ['Number eight','Two knocks. Give me your hand, son.','He’s on the stairs with you.',0]
"""+s[j:]
s=s.replace("   function open(k){id=k;keys.clear();cursor=1;miss=false;fx('open');api.live(current().slice(0,2).join('. '))}", """   function listen(){
     const [place,words,,choice]=current();
     window.GameScore?.knock?.();
     if(choice!==1)window.GameScore?.knock?.(.39);
     api.live(place+'. '+words)
   }
   function open(k){id=k;keys.clear();cursor=1;miss=false;listen()}""")
s=s.replace("     const which=id;miss=false;fx('brass');","""     const which=id;miss=false;
     // Preserve each household's answer across an interrupted relay.
     b.millReplies??=[];
     b.millReplies[which==='answer'?6:b.lineIndex||0]=['stairs','wait','ferry'][cursor];
     if(which!=='answer')fx('brass');""")
s=s.replace("b.rope=true;checkpoint();api.tip('Open the door on the left.');return","b.rope=true;checkpoint();return")
s=s.replace("cursor=1;checkpoint();api.live(current()[1]);return","cursor=1;checkpoint();listen();return")
s=s.replace("     type('MILL LANE     /     '+(id==='answer'?7:(b.lineIndex||0)+1)+' OF 7',480,82,gold,.5,760,4);","     if(id!=='answer')type('MILL LANE     /     '+((b.lineIndex||0)+1)+' OF 7',480,82,gold,.5,760,4);")
s=s.replace("     type(miss?hint:'One knock asks for time. Two ask for a way home.',480,402,miss?mint:gold,.5,840);","     if(miss||id!=='answer')type(miss?hint:'One knock asks for time. Two ask for a way home.',480,402,miss?mint:gold,.5,840);")
p.write_text(s)
