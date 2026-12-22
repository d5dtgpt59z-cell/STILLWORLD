   const dinners={
     5:[[1,4],[['Orrik','I took the spare axle off your map table. We need it for the left leg.'],['Sable','I need it to get us there.'],['Orrik','...How steady are your hands?'],['Sable','Sit down. Hold this corner.']]],
     6:[[2,5],[['Pip','Do that bit again. The low bit.'],['Vesper','It’s a rest, Pip. Nobody plays.'],['Pip','I know. I can hear the legs keeping time.']]],
     7:[[0,6],[['Noll','I put all the tickets in the stove.'],['Venn','Those were the only record we had of who got on.'],['Noll','I kept the stubs. People shouldn’t have to pay twice to get home.']]],
     8:[[2],[['Pip','One for the pot. One for the road.'],['Pip','...'],['Pip','I still make enough for eight.']]],
     9:[[0,2],[['Venn','You kept the stove lit all that time?'],['Pip','I was angry with you.'],['Venn','I know.'],['Pip','I wanted you to come in so I could tell you.']]],
     11:[[1,3],[['Morrow','There’s a hole in your map.'],['Sable','I rubbed out your house. I thought you’d hate seeing it under the water.'],['Morrow','Lend me the pencil. I want you to see where the garden was.']]],
     14:[[7,2],[['Pip','You can have the end piece.'],['Hush','You always save it.'],['Pip','I was saving it for you.']]]
   };
   const dinner=dinners[chapter];
   if(dinner&&dinner[0].every(aboard)&&!flag('table'+chapter))
     return scene(dinner[1],()=>api.mark('rested',{['table'+chapter]:true}));
