// Coordinates are foot positions on native 1672 x 941 painted backgrounds.
window.Crossings={};
window.CrossingRooms=(()=>{
 const shop=(name,art,y,row,npc,stock,extra)=>({name,art,scale:1.62,spawn:[836,778],
  desk:[row,836,y,2.22],staff:'merchants',
  bounds:[[185,y+159],[1490,y+159],[1490,703],[1350,792],[943,792],[943,932],[726,932],[726,793],[292,793],[185,704]],
  stops:[[npc,836,y+237,144,836,y-58,'Talk to '+(row?'Ivo':'Kit')],[stock,1330,y+222,110,1348,y+8,row?'The orange parcel':'The pressure hose'],[extra,335,y+224,108,326,y,row?'Pens for left hands':'A ship in a bottle'],['out',835,862,81,835,911,'Leave the shop']]});
 const quay={
  quay:{name:'Pearl Quay   ·   The salvage pier',art:'quay',scale:.92,zoom:[.79,1.16,1.42],spawn:[748,848],
   bounds:[[697,937],[681,795],[576,696],[323,632],[235,625],[236,563],[542,579],[591,566],[598,432],[431,424],[381,363],[273,328],[305,286],[555,293],[574,269],[645,268],[681,300],[773,298],[783,240],[848,240],[890,300],[1218,299],[1305,320],[1320,278],[1420,278],[1469,331],[1492,482],[1488,530],[1255,530],[1251,474],[1282,400],[1235,366],[815,387],[760,431],[758,641],[795,672],[926,680],[972,704],[1053,710],[1150,731],[1189,717],[1264,735],[1265,805],[922,798],[858,824],[856,937]],
   holes:[[[1279,413],[1408,413],[1408,506],[1279,506]]],
   stops:[['noll',1084,756,94,1184,712,'Something in the rope'],['store',531,335,84,493,255,'Kit’s salvage'],['dock',1368,341,81,1360,260,'The dry dock'],['coach',805,302,89,810,230,'The Orison coach'],['crate',316,596,76,217,526,'Mislaid freight'],['lunch',1000,334,70,1006,234,'Hot crab buns']]},
  store:shop('Kit’s salvage','salvageShop',279,0,'kit','hose','bottle'),
  dock:{name:'The dry dock',art:'drydock',scale:1.23,score:'quay',spawn:[834,835],
   bounds:[[705,935],[705,797],[358,795],[258,672],[226,521],[194,372],[253,335],[610,351],[765,326],[979,332],[1076,358],[1371,328],[1437,385],[1391,579],[1348,699],[1268,784],[945,793],[945,937]],
   stops:[['winchLock',427,404,101,385,239,'Weigh the bell'],['chain',1234,414,98,1262,234,'Free the red chain'],['bell',832,397,86,830,198,'The diving bell'],['old',456,723,72,319,730,'Carved initials'],['pier',831,879,79,832,916,'Back to Pearl Quay']],
   mobs:[['voyageWild4',449,559,90],['voyageWild5',1228,623,92],['trawl',849,594,117]]},
  wreck:{name:'Station Nine   ·   Below the lagoon',art:'wreck',scale:1.29,score:'grove',spawn:[836,843],
   bounds:[[741,935],[743,781],[233,777],[137,693],[134,513],[232,435],[1450,435],[1539,543],[1528,689],[1410,775],[932,778],[927,933]],
   stops:[['blue',532,506,85,579,270,'Open the blue vent'],['red',1140,512,85,1088,268,'Open the red vent'],['spool',836,473,84,837,292,'Splice the cable'],['chest',261,592,96,165,426,'The lost property box'],['up',835,882,75,835,911,'Rise in the bell']],
   mobs:[['winch',835,641,130]]}
 };
 const city={
  city:{name:'Orison   ·   Twelve clocks',art:'orison',spawn:[834,845],scale:1.06,
   bounds:[[688,929],[678,782],[288,777],[230,645],[136,642],[140,506],[249,472],[663,474],[759,399],[916,399],[988,463],[1312,461],[1381,370],[1470,375],[1497,491],[1459,618],[1335,683],[1257,795],[983,789],[977,929]],
   stops:[['hush',832,482,81,840,365,'The hat in the arch'],['paper',325,535,88,313,377,'Ivo’s stationers'],['stairs',1423,460,88,1425,305,'The high arcade'],['widow',1171,687,98,1218,623,'The lady with oranges'],['clock',627,565,65,604,553,'Brass footprints'],['night',831,865,82,832,895,'The night coach']]},
  paper:shop('Ivo’s stationers','quillShop',306,1,'ivo','parcel','pen'),
  walk:{name:'The high arcade',art:'viaduct',scale:1.19,spawn:[835,833],
   bounds:[[655,938],[667,689],[262,671],[362,392],[458,310],[705,310],[745,169],[930,169],[972,308],[1183,308],[1299,402],[1399,667],[995,690],[1010,938]],
   stops:[['west',419,394,89,306,169,'The slow clock'],['east',1236,395,89,1340,177,'The fast clock'],['noon',834,483,69,835,468,'Set the noon bells'],['hall',836,228,88,830,110,'Records office'],['view',1180,620,73,1278,657,'Look over the rail'],['return',831,875,85,835,912,'Orison Square']],
   mobs:[['voyageWild6',536,547,96],['voyageWild7',1061,500,95],['watch',835,339,102]]},
  hall:{name:'Orison   ·   The night office',art:'indexHall',scale:1.31,score:'cantor',spawn:[837,837],
   bounds:[[708,932],[708,813],[122,815],[144,471],[1516,471],[1561,818],[958,818],[959,932]],
   stops:[['seal',300,534,94,174,204,'Lower the blue seal'],['flag',1403,516,94,1463,202,'Lower the red seal'],['roll',834,519,80,835,381,'Read the requests'],['desk',1136,523,82,1160,340,'The impression press'],['pension',359,744,79,361,676,'Unclaimed post'],['arch',829,879,77,835,911,'The high arcade']],
   mobs:[['clerk',831,669,125]]}
 };
 const spire={
  pier:{name:'The Spindle   ·   South landing',art:'spirePier',scale:1.16,spawn:[813,766],
   bounds:[[710,931],[703,751],[318,748],[391,646],[292,566],[307,404],[457,393],[475,273],[1215,267],[1253,405],[1334,410],[1356,631],[1432,744],[992,744],[985,932]],
   stops:[['kitBoat',424,640,88,233,583,'Board Kit’s ferry'],['horn',1257,518,95,1511,412,'Sound the horn'],['lock',834,355,90,838,135,'The service door'],['tide',528,362,80,316,249,'The high water mark']]},
  kitBoat:shop('Kit’s outfitter','salvageShop',279,0,'kit','supper','screw'),
  bridge:{name:'The gear train',art:'flyway',score:'spire',scale:1.19,spawn:[824,840],
   bounds:[[704,930],[700,743],[410,720],[196,656],[78,524],[120,355],[683,339],[746,243],[918,243],[1002,338],[1495,331],[1570,493],[1485,627],[1303,695],[1115,738],[960,743],[953,933]],
   stops:[['ivory',392,399,83,413,243,'The ivory wheels'],['jade',1371,408,87,1367,217,'The green wheel'],['scarlet',1114,419,83,1143,218,'The red wheel'],['north',835,283,82,830,162,'The regulator'],['catwalk',294,598,74,252,580,'Watch the shadows'],['back',826,888,81,830,926,'The south landing']],
   mobs:[['voyageWild8',541,538,97],['voyageWild9',1258,596,96],['escort',826,484,112]]},
  engine:{name:'The governor',art:'engineRoom',scale:1.31,spawn:[835,823],
   bounds:[[705,929],[701,807],[114,804],[99,469],[325,422],[1353,423],[1540,468],[1544,791],[966,811],[966,929]],
   stops:[['brake',289,515,105,181,281,'Pull the west brake'],['cut',1379,525,95,1498,255,'Pull the east brake'],['wind',831,449,82,842,163,'The governor'],['out',831,875,76,833,910,'Back to the gears']],
   mobs:[['governor',837,642,132]]},
  lane:{name:'Larkwell   ·   Mill Lane',art:'millLane',scale:1.13,score:'home',spawn:[834,849],
   bounds:[[660,931],[640,765],[285,743],[184,595],[188,395],[252,283],[319,274],[358,389],[786,392],[866,330],[932,335],[993,388],[1451,407],[1496,673],[1399,751],[1013,759],[1003,932]],
   stops:[['fenn',1273,500,103,1388,328,'Mrs. Fenn'],['home',890,419,86,889,265,'Number eight'],['pie',448,557,83,411,491,'Friends at the feast'],['tower',300,379,91,275,108,'The town clock']]},
  home:{name:'Number eight   ·   Mill Lane',art:'blueHouse',scale:1.64,zoom:[.64,.82,1],speed:1.2,score:'home',spawn:[834,764],
   bounds:[[734,934],[734,823],[248,802],[156,630],[172,418],[565,419],[1261,415],[1474,451],[1444,762],[941,823],[939,932]],
   stops:[['dad',838,551,118,852,360,'Dad'],['kettle',346,490,98,350,283,'The kettle'],['soup',1276,506,109,1331,258,'Sit down to eat'],['street',834,865,87,834,916,'Go outside']]},
  red:{name:'Redpost   ·   After the loss',art:'redAfter',scale:1.03,zoom:[.77,1.08,1.34],score:'lost',spawn:[783,681],
   bounds:[[661,930],[667,694],[628,647],[558,628],[433,477],[285,461],[267,375],[356,336],[443,420],[610,473],[844,444],[936,392],[1034,431],[1110,521],[1369,484],[1411,563],[1040,594],[855,684],[833,934]],
   stops:[['letters',1130,538,85,1119,433,'Gather the letters'],['westGate',388,421,87,351,310,'The west gate'],['box',1274,517,77,1227,388,'Try the post box']]}
 };
 return {5:quay,6:city,7:spire}
})();
