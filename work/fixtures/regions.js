 // Room names recur in the campaign. Anchor each district in its own
 // chapter so the gear train and the mail platform resolve locally.
 const districts={
   1:{path1:'works'},2:{grove:'wood',hall:'wood',vault:'wood'},
   3:{salt:'rill',works3:'rill'},4:{cloister:'abbey',choir:'abbey'},
   5:{dock:'quay',wreck:'quay'},6:{walk:'city',hall:'city'},
   7:{bridge:'spindle',engine:'spindle'},8:{cutting:'lane',platform:'lane'},
   9:{pilgrim:'pilgrim',saltmead:'pilgrim'},10:{lanterns:'wood',crossing:'wood'},
   11:{beacon:'bay',pressure:'bay'},12:{coach:'line',siding:'line'},
   13:{canal:'city',scales:'city'},14:{lock:'ferry',threshold:'archive'},
   15:{bellwalk:'ferry',measure:'archive',path15:'ferry'},16:{hill:'lane'}
 };
 function region(chapter,room){
   const id=districts[chapter]?.[room]||places[room]||room;
   return cities.find(q=>q.id===id)||cities.find(q=>q.id===starts[chapter])||cities[0]
 }
