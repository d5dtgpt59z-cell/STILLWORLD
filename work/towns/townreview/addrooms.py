from pathlib import Path
p=Path('../../../outputs/STILLWORLD-First-Light/neighborhoods/interiors.js')
s=Path('before-rooms.js').read_text()
s=s.replace('   stores:{',"""   // Three pairs of arcade columns keep a straight aisle to the sea.
   rill:{
     gate:[395,682,744],floor:['rill',638,385,318,118],tint:'#ed9c5955',wood:['#246687','#42aab4','#152744'],
     back:[[378,'rill',8,514,387,279],[548,'rill',60,67,583,291],[402,'rill',901,506,455,278]],
     pane:[455,530,'rill',1061,145,580,263],rays:[[715,297,122]],
     walls:[[411,224,39,120],[411,476,39,68],[411,703,39,147],[991,224,39,116],[991,478,39,68],[991,705,39,145],[72,521,199,34],[1186,515,214,34]],
     rugs:[['sea',741,540,340,412],['jute',234,692,226,129]],
     props:[['orange',150,339,117,132],['orange',347,337,113,137],['orange',505,518,110,139],['orange',935,521,110,139],
       ['supper',233,800,132,117],['apples',118,809,89,95],['sacks',312,816,88,108],
       ['seaChest',1274,330,127,106],['barrel',1346,540,79,106],['apples',1249,538,112,116],['orange',1111,796,127,141],['apples',1324,790,105,111]],
     local:[316,489,0],look:[742,285,88,744,208],find:[1145,329,82,1274,257],
     lamps:[[735,119,1],[327,342],[1111,395],[204,648],[1271,272]]
   },
   // Cross the packing floor on the central runner or thread through
   // the silk and tea at the south end. The hoist is just outside.
   port:{
     gate:[655,412,435],floor:'chandlery.planks',tint:'#58203867',wood:['#732131','#bf493c','#32142c'],
     back:[[385,'quay',75,103,441,181],[461,'salvageShop',409,0,842,277],[482,'quay',1162,27,408,302]],
     pane:[936,446,'quay',1010,307,602,282],rays:[[1148,143,-132]],
     walls:[[72,488,331,36],[393,224,36,92],[604,438,34,412],[615,437,319,35],[1092,224,34,147],[1092,503,34,186],[1124,509,276,34]],
     rugs:[['star',710,336,448,149],['sea',426,689,164,265],['violet',886,717,321,158]],
     props:[['silk',216,323,201,121],['silk',255,505,213,136],['crate',373,509,81,77],
       ['rope',127,814,104,137],['crate',221,813,91,76],['crate',302,813,88,78],['crate',251,751,86,72],
       ['silk',811,463,198,119],['supper',790,605,126,108],['barrel',678,601,77,106],
       ['silk',1276,545,213,117],['barrel',1313,813,89,119],['seaChest',1221,812,121,109]],
     local:[462,561,0],look:[1233,296,81,1235,115],find:[1214,673,84,1221,743],
     lamps:[[198,154],[604,140,1],[1103,186,1],[426,618],[881,556],[1273,716]]
   },
   // The winter cottage keeps the hearth and its letter racks on
   // opposite sides of a brass planetarium inlay.
   sky:{
     gate:[427,690,988],floor:['inn',289,450,126,271],tint:'#18185573',wood:['#313068','#60549a','#181435'],
     back:[[325,'blueHouse',24,0,558,392],[470,'summit',0,0,739,444],[533,'office',554,0,566,251]],
     pane:[405,455,'summit',0,0,793,399],rays:[[620,188,-97]],
     walls:[[374,224,36,158],[72,526,266,37],[539,643,35,207],[924,224,36,144],[923,492,35,120],[958,492,442,36]],
     rugs:[['orrery',669,486,478,313],['violet',294,707,325,153],['plum',1173,709,315,157]],
     props:[['supper',236,816,131,119],['sacks',134,815,81,103],['barrel',346,814,76,114],
       ['globe',449,371,67,116],['globe',859,367,68,117],['index',751,783,94,157],
       ['mail',1186,522,261,171],['index',1341,515,74,145],['scribe',1182,814,245,107],['index',1337,809,78,141]],
     local:[283,311,3],look:[1121,293,85,1062,105],find:[1169,595,79,1184,422],
     lamps:[[224,149],[631,138,1],[840,320,1],[1167,406],[1157,750],[302,738]]
   },
   // Parallel freight lanes interrupted by a weighing counter and
   // two inspection tables. Mail goes overhead, out of the spray.
   pilgrim:{
     gate:[557,527,750],floor:'office.parquet',tint:'#16274684',wood:['#34455b','#647480','#13172d'],
     back:[[385,'coachLate',0,0,643,302],[598,'pilgrim',312,0,1124,321],[345,'coachLate',1040,0,632,299]],
     pane:[469,588,'pilgrim',251,0,1286,342],rays:[[606,176,144],[947,180,136]],
     walls:[[319,224,34,170],[318,788,35,62],[553,376,36,269],[891,376,36,269],[1165,224,33,74],[1165,660,33,190]],
     rugs:[['star',751,591,209,438],['sea',451,529,173,311],['sea',1044,532,171,317]],
     props:[['mail',189,351,198,139],['index',136,818,77,145],['index',238,815,77,143],
       ['scribe',188,679,204,99],['case',412,788,116,97],['case',482,787,115,97],
       ['crate',639,439,78,77],['crate',844,439,79,75],['case',1063,806,123,101],
       ['mail',1292,826,180,126],['case',1258,426,144,111],['sacks',1347,420,76,91]],
     local:[1040,283,0],look:[743,293,84,858,133],find:[193,420,72,192,286],
     lamps:[[188,256],[211,637],[777,161,1],[1214,143,1],[683,408],[928,676,1]]
   },
   // Mill Lane's three visits keep the same doors and furniture.
   lane:{
     gate:[640,357,589],floor:['inn',289,450,126,271],tint:'#a3471b22',wood:['#783634','#b76230','#34162b'],
     back:[[365,'blueHouse',0,0,595,393],[421,'office',554,0,566,251],[542,'blueHouse',600,0,622,232]],
     rays:[[1096,221,-161]],
     walls:[[72,470,296,34],[366,412,34,92],[407,714,37,136],[760,417,34,235],[789,515,170,34],[1107,498,34,352]],
     rugs:[['leaf',563,557,327,189],['star',1256,636,154,321],['plum',218,665,211,131]],
     props:[['mail',230,495,227,135],['sacks',138,799,86,101],['case',232,815,125,104],['barrel',319,811,76,89],
       ['mail',914,548,228,150],['index',1000,819,90,144],['index',867,816,88,156],
       ['supper',1169,818,115,113],['plant',1331,809,81,145],['plant',1330,304,65,117]],
     local:[1174,312,0],look:[606,281,89,596,142],find:[240,378,75,233,415],
     lamps:[[265,405],[598,186],[1083,152],[838,439],[314,703]]
   },
   stores:{""")
s=s.replace('   compass:[',"""   orange:['rill',338,594,186,200,[6,41,14,23,32,17,42,9,65,10,77,20,92,28,96,48,84,55,82,64,60,64,62,75,69,79,64,94,42,97,31,87,39,76,47,75,44,65,19,66,14,55]],
   silk:['quay',1225,659,330,174,[5,40,10,40,10,25,20,23,26,29,26,45,35,44,41,50,42,36,52,34,58,38,58,53,63,51,64,18,77,18,83,24,89,26,91,43,97,47,96,78,94,90,76,91,74,86,56,90,44,86,32,91,23,94,13,83,13,75,6,77]],
   orrery:['darkroom',370,345,928,383,'oval'],
   globe:['darkroom',165,720,106,148,[43,3,57,3,67,12,91,24,95,56,82,67,71,70,74,82,94,88,81,95,13,95,6,86,32,80,29,69,10,57,3,29,16,16]],
   case:['coachLate',30,294,185,152,[0,51,5,13,34,5,71,4,78,44,95,55,100,84,13,99,11,78]],
   leaf:['blueHouse',503,431,663,250,'oval'],
   compass:[""")
s=s.replace('TownInside(variant,im,empty=false){','TownInside(variant,im,empty=false,locale){')
s=s.replace("const q=rooms[variant],", """const lane=['autumn','snow','morning'].includes(locale);
   const house={autumn:'blueHouse',snow:'homeAfter',morning:'morningHome'}[locale];
   const q=lane?rooms.lane:rooms[locale]||rooms[variant],""")
s=s.replace("const [main,board,lantern,step,windows]=details[variant],art=pic(main);","const [main,board,lantern,step,windows]=details[variant],art=pic(main);\n     const view=id=>house&&id==='blueHouse'?house:id;")
s=s.replace('return [pic(id),x,y,w,h]','return [pic(view(id)),x,y,w,h]')
s=s.replace('c.drawImage(pic(id),a,b,u,v,x,48,span,T-48);','c.drawImage(pic(view(id)),a,b,u,v,x,48,span,T-48);')
s=s.replace('     for(const args of windows)shaft(...args);',"""     if(q.pane){
       const [u,w,id,a,b,pw,ph]=q.pane;
       c.drawImage(pic(id),a,b,pw,ph,u,51,w,T-51);
       rail(u,48,15,T-43);rail(u+w-15,48,15,T-43);
       rail(u,T-10,w,20);
       for(const d of [u+w*.24,u+w*.76]){
         fill(round(d),51,7,165,lo);fill(round(d)+2,51,3,165,hi)
       }
       fill(u,86,w,6,lo);fill(u,88,w,1,'#ffcd82');
       if(locale==='rill')for(const x of [736,750])fill(x,T-7,4,13,'#fff8d5')
     }
     for(const args of q.rays||windows)shaft(...args);""")
s=s.replace("     if(empty){","""     if(locale==='pilgrim'){
       for(const x of [532,624,858,958]){
         for(const z of [x-27,x+27])fill(z,49,3,77,lo);
         draw('crate',x-36,110,72,61)
       }
     }
     if(empty){""")
s=s.replace("     shade(0,H,W,-72);shade(0,0,W,33);","""     shade(0,H,W,-72);shade(0,0,W,33);
     const tone={snow:'#10155164',morning:'#ffbc5e18',bayAfter:'#0812426e',cityAfter:'#1d175446',forestAfter:'#33116a50'}[locale];
     if(tone)fill(24,26,W-48,H-69,tone);""")
s=s.replace("const cold=variant==='post'||variant==='stores'", "const cold=!(lane&&!empty||locale==='rill')&&(variant==='post'||variant==='stores')")
s=s.replace("const g=c.createLinearGradient(x,T,x,T+440);","c.save();c.transform(1,0,dx/420,1,x,T);\n       const g=c.createLinearGradient(0,0,0,420);").replace("       c.save();c.transform(1,0,dx/420,1,x,T);\n       for(let i=-2","       for(let i=-2")
p.write_text(s)
