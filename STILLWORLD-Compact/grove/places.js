// Footprints use native art pixels. The bridge has its own walkable strip.
// For interactions x,y are where to stand, ax,ay are where the marker lights.
window.GrovePlaces={
 square:{
   name:'Underbough',art:'underbough',spawn:[737,809],
   bounds:[[630,935],[624,798],[525,708],[338,645],[195,600],[46,504],[56,444],[183,479],[291,491],[412,433],[558,453],[702,427],[821,366],[917,369],[959,443],[976,462],[1072,427],[1177,425],[1291,477],[1411,485],[1486,470],[1528,508],[1444,552],[1345,559],[1265,509],[1169,487],[1061,490],[974,526],[1102,598],[1215,621],[1269,679],[1164,728],[1028,765],[892,801],[867,935]],
   stops:[
    ['morrow',922,529,87,936,411,'Morrow'],['ledger',1438,513,78,1475,412,'Ferry office'],
    ['shop',418,467,88,389,335,'Tansy’s shop'],['pantry',850,402,72,854,273,'The Copper Cap'],
    ['olin',226,537,78,215,419,'Olin'],['picnic',1092,678,76,1104,625,'Share a meal'],
    ['west',91,486,72,62,432,'Lantern Grove'],['pier',742,873,72,747,899,'Mail boat']
   ]
 },
 counter:{
   name:'Tansy’s workshop',art:'tansyShop',spawn:[830,715],scale:1.79,desk:[3,827,220,1.87],
   lights:[[539,189,108,'#ffab25'],[1139,169,108,'#ffab25']],
   bounds:[[731,914],[704,825],[423,844],[272,775],[231,653],[171,508],[243,388],[369,348],[1308,345],[1446,374],[1448,540],[1390,638],[1403,726],[1308,814],[973,831],[951,914]],
   stops:[
    ['tansy',825,394,118,821,130,'Tansy'],['parcel',1186,365,100,1126,225,'Lost parcel'],
    ['armor',383,385,90,331,209,'Reed armor'],['out',846,857,96,838,891,'Underbough']
   ]
 },
 grove:{
   name:'The Lantern Grove',art:'groveFloor',spawn:[839,763],
   bounds:[[642,935],[689,771],[510,753],[315,793],[230,730],[128,625],[98,476],[126,361],[271,289],[305,232],[685,203],[762,153],[894,155],[962,213],[1220,199],[1475,295],[1554,408],[1460,608],[1296,681],[1265,767],[997,779],[1020,934]],
   holes:[[[257,421],[323,315],[451,278],[540,320],[586,424],[563,567],[463,636],[332,625],[253,562]]],
   stops:[
     ['pool',443,665,99,437,548,'Floating lamps'],['stone',202,414,76,178,308,'River stone'],
     ['cache',1386,382,80,1440,260,'Strongbox'],['treeDoor',829,195,90,834,117,'Hall of Names'],
     ['village',820,891,80,816,909,'Underbough']
   ]
 },
 hall:{
   name:'The Hall of Names',art:'namesHall',spawn:[824,735],
   bounds:[[649,908],[636,792],[432,773],[283,724],[145,586],[134,433],[166,333],[295,311],[1403,307],[1561,270],[1566,387],[1515,590],[1391,703],[1183,791],[1051,797],[1033,908]],
   stops:[
    ['tree',362,354,93,359,158,'Tree seal'],['star',835,353,103,839,148,'Star seal'],
    ['flower',1305,357,94,1313,158,'Flower seal'],['lower',1522,340,80,1583,217,'High Crossing'],
    ['rack',204,530,78,100,441,'Shipping rack'],['bank',838,860,88,836,899,'Lantern Grove']
   ]
 },
 vault:{
   name:'The Lower Gate',art:'rootVault',spawn:[828,738],
   bounds:[[641,910],[645,770],[427,730],[251,662],[198,532],[275,382],[479,333],[762,313],[1159,336],[1392,393],[1481,517],[1396,650],[1223,717],[1019,773],[1034,910]],
   stops:[
     ['westLight',343,469,95,263,406,'West lamp'],['eastLight',1343,484,90,1415,402,'East lamp'],
     ['gate',829,369,110,839,182,'Sluice wheel'],['stairs',840,869,86,839,893,'Hall of Names']
   ]
 }
};

// South exits meet the same doorstep on the return trip. Desks refer to
// [keeper row, center x, far worktop edge y, sprite scale] on the full plate.
Object.assign(GrovePlaces,{
 chandlery:{
    name:'Nell’s chandlery',art:'chandlery',spawn:[831,722],scale:1.84,desk:[0,839,272,1.88],
    lights:[[367,251,94,'#ffb230'],[1356,251,94,'#ffb230']],
    tip:'Trade at the counter. Take the south stairs to the harbor.',
    bounds:[[736,908],[708,797],[248,796],[178,734],[232,433],[1447,425],[1478,704],[1381,781],[978,783],[934,906]],
    stops:[['desk',840,482,152,838,135,'Trade with Nell'],['left',303,503,122,156,290,'Rope coils'],
      ['right',1385,519,118,1560,328,'Flasks'],['out',830,843,92,832,867,'Lantern Bay']]
 },
 kitchen:{
    name:'The miner’s kitchen',art:'kitchen',spawn:[838,701],scale:2.48,
    lights:[[835,261,165,'#ff7321'],[615,131,85,'#ffc23a'],[1097,134,90,'#ffbe39']],
    tip:'Check the table, hearth and boots. Leave by the south door.',
    bounds:[[786,908],[768,754],[313,754],[318,643],[367,564],[362,383],[576,384],[714,402],[1110,389],[1359,373],[1393,490],[1480,551],[1441,748],[903,750],[884,908]],
    stops:[['desk',834,450,129,835,226,'The kettle'],['left',411,493,116,208,334,'The table'],
      ['right',1383,567,123,1556,415,'The boots'],['out',840,837,93,836,859,'Cinderwick']]
 },
 inn:{
    name:'The Copper Cap',art:'inn',spawn:[828,714],scale:1.79,desk:[1,830,290,1.87],
    lights:[[163,349,165,'#ff812c'],[401,281,80,'#ffab39'],[1522,200,74,'#ffa029']],
    bounds:[[749,918],[708,808],[297,802],[302,469],[471,439],[1296,446],[1413,524],[1371,788],[968,805],[899,922]],
    stops:[['moss',835,493,152,830,150,'Talk to Moss'],['bunk',1313,538,121,1547,315,'Rest by the window'],
      ['soup',365,577,139,139,431,'Supper for two'],['innOut',830,850,100,831,869,'Underbough']]
 },
 office:{
    name:'The ferry office',art:'office',spawn:[832,701],scale:1.78,desk:[2,814,281,1.82],
    lights:[[290,305,84,'#c3fc8b'],[657,778,91,'#ffac48'],[1021,778,90,'#ffac48']],
    bounds:[[712,914],[648,748],[342,753],[277,664],[252,450],[1376,451],[1370,746],[1003,742],[941,916]],
    stops:[['rue',821,483,145,814,138,'Ask for the ferry book'],['model',322,489,124,128,281,'Ferry model'],
      ['letters',1330,571,117,1503,438,'Unclaimed mail'],['officeOut',830,846,99,834,853,'Underbough']]
 }
});
