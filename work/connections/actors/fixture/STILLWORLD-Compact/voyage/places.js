// Points use feet x,y, radius, glint x,y and prompt. The field camera and
// collision polygons stay in the unscaled native pixels of each painting.
window.SoundRooms={
 rill:{name:'Rillport   ·   Fish market',art:'rill',scale:.95,zoom:[.79,1.09,1.38],spawn:[770,827],
   bounds:[[668,930],[660,613],[565,569],[405,570],[375,522],[401,450],[384,403],[447,376],[725,367],[763,295],[776,226],[878,227],[894,318],[1062,364],[1114,410],[1155,383],[1225,408],[1247,309],[1330,281],[1386,476],[1321,551],[1243,512],[1112,484],[1051,495],[1037,557],[940,565],[840,613],[858,931]],
   holes:[[[1165,447],[1170,394],[1229,390],[1241,451]]],
   stops:[['fish',549,404,92,503,270,'The fish stall'],['spring',389,483,85,288,362,'Wash the paper'],['case',1140,450,83,1210,367,'The post box'],['packet',1330,416,93,1467,280,'Packet to Lantern Bay'],['oranges',977,372,73,1004,268,'The orange tree']]},
 harbor:{name:'Lantern Bay   ·   Low water',art:'bay',scale:.79,zoom:[.79,1.31,1.68],spawn:[1432,406],bounds:LanternStreets,
   stops:[['tower',303,460,82,301,335,'Orrik’s loft'],['stores',627,769,70,625,702,'Nell’s chandlery'],['dive',1198,578,77,1198,540,'Steps under the pier'],['boat',1560,405,90,1562,355,'Return to Rillport'],['bells',627,456,65,610,313,'Pilot bells']]},
 supplies:{...GrovePlaces.chandlery,
    stops:[['nell',840,482,152,838,135,'Trade with Nell'],['rope',303,503,122,156,290,'Coils of rope'],['oil',1385,519,118,1560,328,'The blue bottle'],['leave',830,843,92,832,867,'Lantern Bay']]},
 loft:{name:'The lantern room   ·   Orrik’s loft',art:'chartLoft',scale:1.63,zoom:[.65,.84,1.08],speed:1.19,spawn:[834,753],
   bounds:[[729,916],[712,845],[482,796],[296,720],[225,662],[267,534],[290,491],[435,470],[499,415],[754,416],[853,460],[935,414],[1160,421],[1251,470],[1328,517],[1401,545],[1407,646],[1221,758],[941,822],[931,916]],
   stops:[['clock',831,521,126,849,316,'Meet Orrik'],['bed',342,589,105,138,442,'The spare bed'],['toy',1328,595,110,1491,496,'Clockwork crab'],['down',831,855,96,834,899,'Down to the bay']]},
 salt:{name:'The Salt Walk',art:'saltWalk',scale:1.24,spawn:[836,775],score:'grove',
   bounds:[[625,932],[608,867],[393,827],[321,753],[367,691],[261,625],[341,566],[278,471],[350,458],[397,368],[480,372],[484,288],[657,278],[714,139],[960,139],[1010,288],[1197,288],[1331,423],[1384,482],[1300,572],[1382,637],[1300,718],[1362,786],[1050,882],[1038,931]],
   stops:[['sea',371,636,104,182,532,'Read the sea staff'],['river',1297,678,103,1468,569,'Read the river staff'],['arch',832,204,107,831,93,'The gauge house'],['fossil',486,384,93,224,237,'Spiral shell'],['shore',839,889,93,835,906,'Back to the pier']],
   mobs:[['latch',840,414,120],['voyageWild0',606,612,105],['voyageWild1',1122,423,111]]},
 works3:{name:'The gauge house',art:'tideWorks',scale:1.21,spawn:[827,789],score:'grove',
   bounds:[[691,932],[674,792],[173,733],[131,695],[172,583],[293,543],[333,432],[483,428],[543,381],[1116,381],[1225,436],[1367,438],[1396,541],[1513,575],[1559,714],[989,797],[980,934]],
   stops:[['drain',338,500,108,232,425,'Open the west drain'],['bait',1333,503,123,1484,413,'Open the east drain'],['gauge',838,409,95,842,210,'The tide gauge'],['south',836,893,88,836,911,'Salt Walk']],
   mobs:[['tidebell',834,599,147]]},
 landing:{...GrovePlaces.square,name:'Underbough   ·   The landing',spawn:[754,855],stops:[
   ['sisters',421,482,114,392,352,'Find Tansy'],['roll',953,514,96,940,382,'Read the names'],['farewell',750,896,90,750,914,'Night packet'],['steps',1109,673,85,1165,628,'On the steps']]}
};

// The bridges at Cantor and the two steps at Skyglass have their own narrow
// thresholds. Outside, a full-size traveler fits the artwork's door lintels.
window.AbbeyRooms={
 abbey:{name:'Cantor Abbey   ·   The sun court',art:'abbey',spawn:[841,832],scale:1,zoom:[.73,1.04,1.31],
   bounds:[[602,930],[642,760],[656,662],[559,628],[526,588],[360,578],[351,516],[302,513],[235,503],[183,508],[143,534],[65,521],[66,475],[119,465],[151,468],[213,450],[304,463],[335,473],[383,462],[451,473],[457,458],[649,460],[693,480],[720,429],[935,429],[962,469],[1112,453],[1284,465],[1327,474],[1374,460],[1453,450],[1507,464],[1540,465],[1605,472],[1614,513],[1541,540],[1476,505],[1378,511],[1316,521],[1300,577],[1123,607],[1040,659],[1061,775],[1191,930]],
   stops:[['vesper',834,538,112,831,345,'Speak to Vesper'],['shop',93,501,65,93,413,'Linnet’s music shop'],['east',1574,497,71,1574,412,'Cross to the cloister'],['washing',438,507,71,373,354,'The washing line'],['hill',828,893,67,828,915,'Coach to Skyglass']]},
 music:{name:'Linnet’s music shop',art:'luthier',spawn:[835,732],scale:1.8,desk:[0,835,271,1.88],staff:'linnet',
   bounds:[[717,916],[703,804],[251,800],[165,711],[157,456],[1490,450],[1518,694],[1469,799],[963,807],[964,916]],
   lights:[[829,143,129,'#ffca55'],[1479,394,129,'#ffc258']],
   stops:[['linnet',829,484,149,834,135,'Talk to Linnet'],['violin',294,505,116,237,278,'Small fiddle'],['reeds',1386,493,116,1452,290,'The reed bundle'],['out',834,862,87,829,892,'Back to the sun court']]},
 cloister:{name:'Cloister of the Falls',art:'bellRun',spawn:[833,777],scale:1.24,
   bounds:[[681,929],[676,793],[510,748],[265,748],[246,382],[420,373],[423,340],[520,338],[550,390],[690,370],[786,252],[875,252],[972,366],[1135,385],[1151,330],[1269,331],[1277,373],[1400,383],[1421,742],[1123,746],[1004,802],[986,928]],
   stops:[['sun',483,389,110,479,239,'The sun bell'],['moon',1207,386,108,1210,245,'The moon bell'],['door',834,293,110,835,190,'The choir stair'],['path',833,885,91,833,916,'Abbey court'],['rug',836,658,80,833,673,'Read the runner']],
   mobs:[['echo',827,470,122],['voyageWild2',399,617,96],['voyageWild3',1289,630,106]]},
 choir:{name:'The water organ',art:'organHall',spawn:[834,802],scale:1.28,score:'grove',
   bounds:[[697,930],[683,791],[429,742],[186,632],[200,551],[287,469],[347,381],[546,386],[597,432],[1085,432],[1156,389],[1367,395],[1444,449],[1547,568],[1534,645],[1290,741],[1000,801],[980,931]],
   stops:[['wind',288,534,104,190,400,'Turn the bellows'],['chain',1402,516,107,1544,346,'Pull the chain'],['keys',835,466,89,830,297,'Play the water organ'],['exit',835,893,82,834,918,'Cloister']],
   mobs:[['chorus',834,645,144]]},
 sky:{name:'Skyglass   ·   The winter chart',art:'summit',spawn:[500,798],scale:1.06,zoom:[.78,1.06,1.37],
   bounds:[[375,928],[390,747],[434,701],[377,644],[321,645],[233,523],[297,489],[412,492],[548,493],[688,468],[782,400],[947,367],[1002,345],[1223,354],[1314,340],[1388,390],[1413,496],[1510,553],[1480,638],[1320,652],[1218,670],[1143,737],[824,744],[729,685],[670,703],[657,928]],
   holes:[[[1196,531],[1235,478],[1303,480],[1340,536],[1311,562],[1234,557]]],
   stops:[['dial',1141,519,90,1259,360,'Read the sky clock'],['mail',1124,386,83,1136,262,'The post cottage'],['dome',462,533,100,462,365,'Observatory'],['seat',1335,628,78,1339,572,'Stop for tea'],['road',502,895,79,512,909,'Return to Cantor Abbey']]},
 lens:{name:'Skyglass   ·   The long exposure',art:'darkroom',spawn:[834,771],scale:1.45,zoom:[.69,.91,1.1],
   bounds:[[700,924],[693,797],[397,751],[215,696],[121,585],[162,498],[361,503],[421,413],[497,379],[1182,382],[1251,453],[1381,476],[1501,507],[1516,608],[1310,719],[1057,762],[970,797],[963,923]],
   stops:[['tray',1362,512,111,1432,327,'The developing tray'],['camera',368,543,103,307,296,'Focus the camera'],['glass',840,431,114,837,132,'The eclipse plate'],['return',831,870,92,839,918,'Back to the square']]}
};
