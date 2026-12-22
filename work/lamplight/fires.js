 function watch(){
   if(!flag('fireDeep'))return story('fireDeep',LiftLines.camp);
   if(flag('fireKeeper'))return scene(flag('leaveLamp')?
    [['Sable','Look. Someone’s put fresh oil in it.'],['Venn','And a second set of boots by the fire.']]:
    [['Venn','I saw a light following us.'],['Sable','I know. I slowed down so they could catch up.']]);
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
