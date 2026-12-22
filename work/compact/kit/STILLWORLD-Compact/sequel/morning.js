// XVI. Nothing here is on a timer. The player decides when to end the round.
Object.assign(ChapterLines,{
dRound:`P0 Someone’s left a note for the morning shift.
V1 What does it say?
P0 “Empty. The last collection went out on time.”
P0 That was me. I can’t believe how tired I was when I wrote that.
V0 How much have you got?
P0 A parcel, two letters and a bill. You can carry the bill.`,
dParcels:`P0 Mrs. Fenn’s parcel says to keep it level. The letter with the green seal is for the surveyor. The other one is for the night clerk.
V0 Where do you want to start?
P0 Whichever one’s nearest. I’m keeping my feet dry today.`,
dFenn:`Z0 There you are. Put it here, nice and easy.
P0 Mrs. Fenn, is that the same pie I carried up to Redpost on Monday?
Z0 Different pie. Same dish.
P0 It’s had a long week.
Z0 And how are you, dear?
P4 I don’t think anybody’s asked me that.
Z0 Well, sit down and give it some thought.`,
dRest:`P0 I’d like to stay here for a minute and eat something with both hands.
Z0 Here. Both hands, mind.
V0 I’ll hold your bag.`,
dWalk:`P0 Would you mind walking with me a bit?
Z0 All right. Slow down when you get to the corner. I’ve got a bad knee.
P0 Which one?
Z0 Whichever one you’re going to let me lean on you for.`,
dSurvey:`S0 I see you’ve brought me a letter from Saltmead.
P0 How can you tell?
S0 The postmark. I drew it.
M0 What do they think of the map?
S0 Apparently I’ve put the washing line on the wrong side of the street.
V1 You’re going to have to go back.
S1 I am, aren’t I?`,
dFront:`S0 They’ve asked me to bring the pilots. One of them has a blanket of theirs.`,
dFamily:`S0 They’ve asked me to keep the survey in the family. I’ll give them the original.`,
dClerk:`P0 For the night clerk.
J0 My shift is over.
P0 Go on. Open it.
J0 It’s my handwriting.
P0 Yes. Under “Forwarding address” you put “Wherever I happen to be.”
J0 Did that work?
P1 First time.`,
dHand:`J0 I like going up to the doors. I think I’ll do that again.
P1 I could show you the route on Tuesday.`,
dPair:`J0 If I write on the other sheet will it show up here?
P0 Yes.
J0 Then I’d like another envelope. There’s somebody I want to write to.`,
dMusicians:`C0 Stay there a minute, Vesper. Give me the note you heard in the line.
A0 I thought I’d be glad never to hear it again.
C0 So did I. I’ve got it on a little reed here.
A1 It’s a bit flat.
C0 Play it with me then.`,
dBack:`G0 We put the back of the train at the front. Now the people who got your first message will get off first, too.`,
dEngine:`G0 The driver put your first message in a little frame. Right next to the instructions for setting the brake.`,
dWitness:`G0 They’re making copies of the testimony. Everybody wants the bit where the lady says I talk too much.`,
dCylinder:`G0 They gave me the cylinder back. Did you hear me at the end? I said we’d get home.`,
dCircle:`G0 I’ve been thinking. If I take my bed out of the corner, could I put it in the garden?
V0 You can put it anywhere you like.
G0 Good. I’ve already planted peas in it.`,
dStone:`P0 There’s a piece of slate in the arch with a list of names on it.
V0 The missing.
P0 Look at what’s written on the other side.
V0 “Leave a light on.”`,
dReturn:`U0 Good morning. There is a loose stone on the fifth step.
S0 I’ll send somebody with a chisel.
U0 Thank you.
P0 Is there any post?
U0 A change of address. The family above the bakery will be coming down after breakfast.
P1 I’ll take it.`,
dStamp:`P0 That’s my round finished. Where do I take the bill?
V0 I’ll show you. It’s the blue door.`,
dBill:`Y0 Read me the damage.
V0 Eight pairs of boots. Heels, soles, oil and thread. Nine pounds of flour.
P0 Flour?
Y0 That lady from Saltmead makes lovely bread.
V0 Dad, who are we meant to pay?
Y0 Look at the bottom.`,
dPaid:`V0 “Paid in full. One week’s wages, left through the letter box.”
V4 I was nineteen.
Y0 I know exactly how old you were. Took me long enough to find a use for it.`,
dStep:`Y0 You waited on the step for me last night. I was glad of that.
V0 I know what it feels like to stand out there.`,
dVoice:`Y0 Your voice came all the way up the stairs last night. I could tell where to put my feet by it.
V0 I’ve been talking too much ever since.
Y1 Keep it up.`,
dTea:`V0 Your kettle’s doing that thing again.
A0 I think I know the rest of the tune.
Y0 Will you teach me?
A1 Well, I can teach the kettle.`,
dBoots:`V0 Whose little boots are these?
Y0 They were yours. A boy left them on the mat.
V0 I thought I’d have to look after him.
Y0 I think we both could have done a better job of that.
V0 Do we get another go?
Y0 You’re here, aren’t you?`,
dBreakfast:`P0 Is the clock still seven minutes fast?
Y0 It will be when I take the catch off.
V0 I thought you might set it right.
Y0 What, and have you late for work?
V0 Am I working here, then?
Y0 I could use a hand with the windows.`,
dOpen:`Y0 Get the left one first. The right one sticks.
V0 You always said it was the other way round.
Y1 I was usually outside.
P0 Listen.`,
dAfter:`P0 Mrs. Fenn’s put my name on the hook by the door.
V0 You can hang your bag there.
P0 It’ll be nice to know where to find it.`,
dLater:`Y0 Go on, then. You’ll be late.
V1 I’ve got seven minutes.`
});
(function(){
 const lane=CrossingRooms[7].lane,home=CrossingRooms[7].home;
 const rooms={
   laneDawn:{...lane,name:'Larkwell   ·   Mill Lane',art:'morningLane',stops:[
    ['baker',1327,475,94,1428,342,'A parcel for Mrs. Fenn'],['survey',441,528,90,438,405,'The green seal'],['clerk',988,667,82,1044,560,'A forwarding address'],
    ['reed',563,681,75,490,591,'The first two notes'],['garden',1217,667,88,1280,529,'Noll’s garden'],['arch',281,394,77,272,120,'The fifth step'],['bill',895,426,105,890,264,'Number eight']]},
   hill:{...Crossings[15].rooms.lastStep,score:'home',stops:[
    ['stone',832,482,110,832,205,'The old list'],['call',1206,501,105,1208,265,'Ask for the night office'],['back',835,863,88,835,908,'Back to the lane']]},
   inside:{...home,name:'Number eight   ·   Morning',art:'morningHome',stops:[
    ['billfold',1119,590,99,1133,476,'Hand Dad the bill'],['boots',671,467,91,765,327,'A little pair of boots'],['tea',333,505,98,319,290,'The singing kettle'],
    ['meal',1327,478,101,1355,270,'Have breakfast'],['window',877,469,93,884,138,'Open the windows'],['outside',837,863,85,837,917,'Take a walk']]}
 };
 const made=b=>b.baker&&b.survey&&b.clerk;
 const deliveries=['baker','survey','clerk'];
 const group=(hero,x,y,dir='S')=>({hero,x,y,dir,stride:0,walking:false,idle:1});
 Crossings[16]={
   rooms,score:'home',cover:'morningLane',revisit:['laneDawn',862,593],
   arrival(b){return {laneDawn:['dRound','dParcels']}[b.room]},
   point(id,b){
     if(id==='window'&&b.completed)return {label:'Watch the sunrise again'};
     if(deliveries.includes(id)&&b[id])return {label:['Mrs. Fenn','Sable and Morrow','Hush'][deliveries.indexOf(id)]};
     if(id==='bill'&&made(b))return {label:'Go home'}
   },
   goal(b){
     if(b.room==='hill')return !b.call?['call','Try the old copper line.']:['back','Return to Mill Lane.'];
     if(b.room==='laneDawn'){
       if(!b.baker)return ['baker','Take the parcel to Mrs. Fenn on the right.'];
       if(!b.survey)return ['survey','Give Sable the green envelope on the left.'];
       if(!b.clerk)return ['clerk','Find Hush near the south gate.'];
       return ['bill',b.completed?'Visit the neighbors or go home.':'Take the bill to the blue door.']
     }
     return !b.billfold?['billfold','Hand Dad the bill.']:!b.boots?['boots','Look underneath the workbench.']:!b.meal?['meal','Join the others at the table.']:['window',b.completed?'Play the ending again or go outside.':'Open the windows.']
   },
   notes(b,p,api){return [
     ['Morning post',deliveries.filter(id=>b[id]).length+' of 3 deliveries made. The bill is for number eight.'],
     b.baker&&['Mrs. Fenn',b.sat?'She made me sit down and eat.':'She walked with me.'],
     b.survey&&['Saltmead','Sable has one small correction to make.'],
     b.clerk&&['Hush','Wherever I happen to be.'],
     b.call&&['The Archive','Somebody is still answering the line.'],
     b.billfold&&['The letter box','One week’s wages. Paid in full.'],
     b.completed&&['Larkwell','The clock runs seven minutes fast.']
   ].filter(Boolean)},
   visit(id,{api,b,place,save,finish,goal}){
     const {say,flag,tip,choose}=api;
     const deliver=()=>{save(id);if(made(b)&&!b.ready)say('dStamp',()=>save('ready'))};
     switch(id){
       case 'baker':
         if(b.baker)return say('dAfter');
         return say('dFenn',()=>choose('A minute with Mrs. Fenn',['Sit down','Walk together'],i=>{
           b.sat=!i;say(i?'dWalk':'dRest',deliver)
         }));
       case 'survey':return say(b.survey?'dSurvey':['dSurvey',flag('chartPublic')?'dFront':'dFamily'],deliver);
       case 'clerk':return say(b.clerk?'dClerk':['dClerk',flag('handRoute')?'dHand':'dPair'],deliver);
       case 'reed':return say('dMusicians',()=>save(id));
       case 'garden':return say([flag('carFirst')?'dBack':'dEngine',flag('witnessFirst')?'dWitness':'dCylinder','dCircle'],()=>save(id));
       case 'arch':return place('hill');
       case 'back':return place('laneDawn',338,454,'S');
       case 'stone':return say('dStone',()=>save(id));
       case 'call':return say('dReturn',()=>save(id));
       case 'bill':return made(b)?place('inside'):tip(goal());
       case 'outside':return place('laneDawn',893,465,'S');
       case 'billfold':return say(b.completed?'dLater':['dBill','dPaid',flag('waited')?'dStep':'dVoice'],()=>save(id));
       case 'boots':return b.billfold?say('dBoots',()=>save(id)):tip(goal());
       case 'tea':return say('dTea',()=>save(id));
       case 'meal':return b.boots?say('dBreakfast',()=>save(id)):tip(goal());
       case 'window':
         if(!b.meal)return tip(goal());
         return choose('Open the windows?',['Let the morning in','Stay a little longer'],i=>{
           if(i)return tip(goal());
           say('dOpen',()=>{
             if(!api.playFilm('morning',finish))say('dLater',finish)
           })
         })
     }
   },
   people(room,cast,t,near,api,b,p){
     // Pip has the round. The others have their own places on the street.
     const pet=cast.find(q=>q.animal);
     cast.splice(2);cast[0].hero=room==='inside'?0:2;cast[1].hero=room==='inside'?2:0;
     if(pet)cast.push(pet);
     if(room==='laneDawn'){
       cast.push(group(1,425,431,'E'),group(3,508,438,'W'),group(7,1061,607,'W'),group(4,411,651,'E'),group(5,491,660,'W'),group(6,1300,623,'W'));
       cast.push({x:1370,y:409,resident:3,sheet:'merchants'},{x:640,y:407,resident:1},{x:699,y:442,resident:0},{x:1104,y:415,resident:4});
       if(b.baker&&!b.sat&&!made(b))Object.assign(cast.at(-4),{x:cast[1].x+53,y:cast[1].y+63})
     }
     if(room==='inside'){
       cast.push({x:1148,y:483,resident:2,sheet:'merchants'},group(5,281,445,'E'));
       if(['dBreakfast','dOpen'].includes(api.lineKey)){
         Object.assign(cast[0],group(0,885,470,'N'));Object.assign(cast[1],group(2,995,531,'W'))
       }
     }
   },
   light(room,t,shine,lamp,{c,im},b){
     if(room==='inside'){
       if(!b.completed){
         // Match the two hinged leaves in the morning film. The return visit uses the open plate.
         c.save();c.translate(874,39);c.imageSmoothingEnabled=true;c.globalAlpha=.85;
         for(let side=0;side<2;side++){
           c.drawImage(im['plates/sashes.png'],185,76,521,869,-148,0,149,168);
           c.scale(-1,1)
         }
         c.restore()
       }
       shine(320,267,95+11*Math.sin(t*4));shine(835,176,b.completed?230:158,'#ffdb90')
     }
     if(room==='laneDawn')shine(266,246,165,'#ffeaa8')
   },
   credits(t,api,b,p){
     const {c,im}=api;
     const {type,banner,keys,paper,gold,mint,gradient}=MenuInk(c,im);
     c.save();c.imageSmoothingEnabled=true;
     c.drawImage(im['plates/homes.png'],-72+Math.sin(t*.12)*29,-46,1105,622);
     gradient(0,0,960,540,[[0,'#0a041857'],[.32,'#090a1986'],[.74,'#080519d9'],[1,'#030318fb']]);
     c.drawImage(im['plates/name.png'],195,43,570,102);
     banner('The End',480,224,66,paper,554,.5);
     type('LARKWELL    /    THE MORNING SHIFT',480,256,gold,.5,771,4);
     const roll=[
       ['A MAGNUSOFT GAME','Creative direction   ·   Ryan Morrison','Developed with Codex'],
       ['THE MUSIC OF STILLWORLD','Gameplay music by Jonathan Shaw   ·   CC BY 3.0','RPG Orchestral Essentials   ·   jshaw.co.uk'],
       ['SOUND AND SCORE','Effects by Kenney and Peludo','Original film score   ·   The Empty Minute'],
       ['THE LAST TRAIN','A prelude for the conductor','Three notes from Platform Seven.'],
       ['ON THE ROAD HOME','Eight travelers   ·   '+Object.keys(p.pets).length+' animal companions','The clock is running seven minutes fast.']
     ];
     const names=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
     for(const [i,q] of Object.entries(p.quests||{}))if(q.step===3)
       roll.push([names[i].toUpperCase(),PersonalStories[i].title,PersonalStories[i].keeps[q.reply]]);
     if(api.flag('ledgerDeep'))roll.push(['LOWER ORISON',api.flag('namesDeep')?'The nursery fills with names.':'The letters reach their families.',api.flag('fireDeep')?'A lamp burns beside the last signal.':'The last train brings the night shift home.']);
     const pos=t/6,idx=Math.floor(pos)%roll.length;
     const [credit,one,two]=roll[idx];
     c.save();c.globalAlpha=api.reduced?1:Math.min(1,(1-pos%1)*10);
     type(credit,480,322,mint,.5,760,3);banner(one,480,389,32,paper,849,.5);type(two,480,407,gold,.5,834);c.restore();
     keys([['E','Visit Larkwell'],['N','New Game +'],['X','Title']],488);c.restore()
   }
 }
})();
