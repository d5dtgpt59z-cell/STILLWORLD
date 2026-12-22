// Interior cutaways in native pixels. Walls and pieces of furniture
// supply both the collision shapes and artwork for the same ground.
window.TownInside=(()=>{
 const W=1472,H=966,L=72,R=W-L,T=224,B=850;
 const {round,min,max,sin,PI}=Math;
 // Mouldings, post lamps and stairs also come from the destination's art.
 const details={
   stores:['chandlery',[539,346,170,55],[712,15,43,82],[710,838,235,90],[[359,127,-97],[1094,128,102]]],
   post:['office',[537,339,165,60],[531,92,39,82],[710,835,240,100],[[190,71,-100],[1210,90,110]]],
   mill:['kitchen',[453,817,145,53],[577,57,53,106],[767,829,133,97],[[328,230,-54],[1233,101,-97]]],
   music:['luthier',[488,335,185,69],[652,97,48,80],[709,832,249,103],[[170,69,125],[774,162,-82],[1250,72,-106]]],
   inn:['inn',[497,340,168,68],[588,37,55,100],[726,829,220,100],[[757,172,-55]]]
 };
 // The gate array records west and east landings (y), then the stair (x).
 // Objects use their floor contact, rugs use their centers.
 const rooms={
   // Three pairs of arcade columns keep a straight aisle to the sea.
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
   stores:{
     gate:[506,643,753],floor:'chandlery.planks',tint:'#72352744',wood:['#233056','#526ba4','#0e1232'],
     back:[[425,'chandlery',24,0,491,219],[485,'chandlery',533,0,586,219],[418,'chandlery',1158,0,513,219]],
     walls:[[475,224,34,197],[475,610,34,240],[72,608,201,32],[993,395,32,295],[1022,395,378,32]],
     rugs:[['compass',753,688,245,199],['sea',1191,603,296,153]],
     props:[['rope',162,364,134,145],['seaChest',202,779,107,91],['desk',746,533,315,103],['crate',1311,788,84,69],['crate',1230,789,84,69],['crate',1298,737,79,66],['crate',581,319,87,78],['crate',654,337,78,72],['crate',577,276,81,66],['seaChest',1292,329,110,90],['deskEnd',894,533,71,99]],
     local:[345,297,0],look:[1174,284,84,1174,140],find:[309,757,71,202,717],
     lamps:[[762,98],[340,231],[1174,190,1],[254,190,1],[639,452]]
   },
   inn:{
     gate:[613,485,713],floor:['inn',289,450,126,271],tint:'#43132540',wood:['#6c2819','#a75228','#341222'],
     back:[[228,'inn',0,0,294,448],[237,'inn',301,0,338,246],[456,'inn',591,0,477,240],[204,'inn',1092,0,284,247],[203,'inn',1392,0,280,470]],
     walls:[[443,224,36,269],[443,718,36,132],[876,224,34,175],[876,552,34,298],[1050,360,350,35],[1093,616,307,32]],
     rugs:[['mushroom',670,542,341,172],['plum',278,530,257,160],['plum',1128,731,266,141]],
     props:[['supper',236,416,126,116],['supper',1194,604,121,113],['apples',1339,807,111,114],['apples',143,812,111,114],['sacks',222,818,79,82],['plant',945,343,62,107]],
     local:[359,317,3],look:[670,312,76,670,148],find:[1171,300,76,1289,195],
     lamps:[[156,153],[597,90],[832,90],[1300,142],[706,149,1],[226,353],[1147,570]]
   },
   post:{
     gate:[409,707,555],floor:'office.parquet',tint:'#2018537a',wood:['#48234c','#894565','#180e2c'],
     back:[[432,'indexHall',205,0,463,437],[475,'office',563,0,558,254],[421,'indexHall',970,0,477,436]],
     walls:[[72,553,337,36],[397,552,36,105],[689,224,34,208],[698,607,35,243],[1007,389,34,225],[1041,579,359,35]],
     rugs:[['plum',560,615,182,351],['plum',1192,451,248,178]],
     props:[['mail',275,584,217,148],['mail',1221,610,206,137],['index',1111,356,82,145],['index',1320,360,82,145],['scribe',462,365,265,103],['index',866,561,90,158],['index',158,803,87,142],['index',265,803,87,142],['mail',895,824,186,117],['scribe',1214,814,215,82]],
     counter:407,local:[492,288,0],look:[925,285,85,929,162],find:[1241,329,62,1306,272],
     lamps:[[532,284],[788,127],[1288,121],[182,118,1],[890,446,1]]
   },
   mill:{
     gate:[692,429,939],floor:'kitchen.terracotta',tint:'#59192933',wood:['#77432f','#af603b','#301421'],
     back:[[495,'works',295,0,739,392],[350,'kitchen',592,0,490,355],[483,'kitchen',1096,0,457,321]],
     walls:[[552,224,33,165],[270,501,317,32],[553,528,34,322],[758,758,35,92],[1110,225,34,105],[1110,527,34,323],[1142,530,124,33]],
     rugs:[['jute',949,482,263,158],['jute',332,686,270,160]],
     props:[['ore',388,535,275,83],['meal',706,659,184,164],['barrel',1337,333,85,116],['barrel',1312,795,92,124],['barrel',139,347,79,105],['sacks',1226,761,90,102],['sacks',1198,787,83,89]],
     local:[963,253,3],look:[468,311,89,472,165],find:[1283,628,65,1208,694],
     lamps:[[185,113,1],[450,129,1],[721,175],[978,96],[654,556]]
   },
   music:{
     gate:[471,573,790],floor:['luthier',461,716,727,62],tint:'#351f3433',wood:['#562033','#aa4947','#2b0f22'],
     back:[[459,'luthier',135,0,541,268],[386,'luthier',642,0,380,267],[483,'luthier',986,0,564,268]],
     walls:[[518,224,34,183],[518,566,34,284],[72,559,244,34],[1024,399,32,289],[1054,399,346,34]],
     rugs:[['star',791,543,306,476],['violet',315,394,308,119],['violet',1223,641,235,144]],
     props:[['chord',213,591,251,105],['books',238,797,213,136],['plant',437,818,67,109],['plant',139,351,65,119],['plant',1319,802,68,119],['plant',624,339,65,119],['plant',940,339,65,119],['music',1265,435,259,105]],
     local:[777,297,0],look:[339,296,84,341,156],find:[369,681,78,251,711],
     lamps:[[164,184],[776,109],[920,145],[1257,175],[278,716]]
   }
 };
 // A polygon here describes the silhouette of a freestanding piece, as
 // percentages of its source rectangle. No alpha masks need to be stored.
 const pieces={
   orange:['rill',338,594,186,200,[6,41,14,23,32,17,42,9,65,10,77,20,92,28,96,48,84,55,82,64,60,64,62,75,69,79,64,94,42,97,31,87,39,76,47,75,44,65,19,66,14,55]],
   silk:['quay',1225,659,330,174,[5,40,10,40,10,25,20,23,26,29,26,45,35,44,41,50,42,36,52,34,58,38,58,53,63,51,64,18,77,18,83,24,89,26,91,43,97,47,96,78,94,90,76,91,74,86,56,90,44,86,32,91,23,94,13,83,13,75,6,77]],
   orrery:['darkroom',370,345,928,383,'oval'],
   globe:['darkroom',165,720,106,148,[43,3,57,3,67,12,91,24,95,56,82,67,71,70,74,82,94,88,81,95,13,95,6,86,32,80,29,69,10,57,3,29,16,16]],
   case:['coachLate',30,294,185,152,[0,51,5,13,34,5,71,4,78,44,95,55,100,84,13,99,11,78]],
   leaf:['blueHouse',503,431,663,250,'oval'],
   compass:['chandlery.compass-rose',0,0,0,0,'oval'],
   sea:['salvageShop.shell-rug',0,0,0,0,[7,3,94,3,99,98,1,98]],
   mushroom:['inn',432,463,804,281,'oval'],
   plum:['tansyShop',330,379,1011,307,[7,2,94,2,99,99,1,99]],
   jute:['kitchen',662,454,348,153,'oval'],
   star:['quillShop',273,472,1124,289,[7,0,92,0,100,100,0,100]],
   violet:['luthier',404,466,859,237,'oval'],
   desk:['chandlery',274,202,446,200,[14,31,19,26,21,9,24,0,29,0,33,11,35,25,45,24,50,27,100,27,100,100,4,100,4,59,0,55,5,33]],
   seaChest:['chandlery',1503,404,169,178,[3,31,17,14,42,3,87,11,100,25,100,84,62,96,3,70]],
   crate:['office',113,568,92,85,[1,27,46,3,96,17,99,76,52,100,1,86]],
   deskEnd:['chandlery',1264,209,137,191,[9,26,40,17,49,4,73,6,81,17,82,26,98,26,98,99,0,99,0,26]],
   rope:['chandlery',0,363,187,337,[0,4,36,0,64,10,78,25,100,54,98,77,81,84,79,92,34,100,0,95]],
   apples:['inn',1428,566,244,245,[2,38,20,30,42,32,57,36,61,11,74,4,89,7,100,17,100,80,65,99,41,98,2,76]],
   supper:['inn',2,631,274,227,[0,25,23,13,24,0,43,0,44,15,77,22,81,36,92,22,100,24,94,92,88,98,62,86,38,87,0,100]],
   mail:['office.mailboxes'],
   index:['indexHall',394,253,109,207,[43,0,57,0,59,5,100,11,96,16,89,89,100,93,88,98,16,98,2,93,9,89,9,16,0,10,41,7]],
   scribe:['office',225,239,402,166,[3,34,10,34,16,0,24,0,24,24,46,24,49,5,60,5,53,26,100,26,100,100,4,100]],
   ore:['copperUpper.ore-bins'],
   barrel:['kitchen',32,625,141,191,[3,26,15,10,43,2,74,7,99,19,94,98,12,98,0,79]],
   sacks:['tansyShop',75,637,90,99,[15,26,6,16,15,9,29,10,42,2,61,3,60,12,84,14,86,23,67,30,87,49,99,96,41,99,34,88,34,74,11,57,1,45]],
   coat:['kitchen',1552,214,105,250,[49,0,63,0,63,15,95,33,98,78,91,81,91,96,73,99,56,99,49,95,16,89,12,70,0,66,3,48,20,33,22,25,48,17]],
   meal:['kitchen',24,277,298,332,[1,33,16,24,31,14,58,5,64,17,73,5,100,0,98,44,84,62,75,94,40,98,8,91]],
   chord:['luthier',97,225,367,187,[0,28,18,28,23,0,41,0,41,24,100,24,100,99,0,99]],
   music:['luthier',1148,235,393,178,[0,20,54,20,94,0,100,0,100,100,0,100]],
   books:['quillShop',202,124,334,165],
   plant:['luthier',15,405,108,173,[0,16,21,12,11,0,59,0,65,16,100,0,88,57,77,70,69,98,29,98,17,67,3,61]]
 };
 function mask(c,shape,w,h){
   if(!shape)return;
   c.beginPath();
   if(shape==='oval')c.ellipse(w/2,h/2,w/2,h/2,0,0,PI*2);
   else for(let i=0;i<shape.length;i+=2)c.lineTo(shape[i]*w/100,shape[i+1]*h/100);
   c.closePath();c.clip()
 }
 return function TownInside(variant,im,empty=false,locale){
   empty=empty||variant==='mill';
   const lane=['autumn','snow','morning'].includes(locale);
   const house={autumn:'blueHouse',snow:'homeAfter',morning:'morningHome'}[locale];
   const q=lane?rooms.lane:rooms[locale]||rooms[variant],{gate:[w,e,d],wood:[mid,hi,lo],local:[nx,ny,row]}=q;
   const stops={west:[126,w,88,55,w-24],east:[W-126,e,88,W-55,e-24],door:[d,853,86,d,894],
     look:q.look,find:q.find,local:[nx,q.counter||ny+59,81,nx,ny-99]};
   const blocks=[...q.walls,[nx-21,ny-16,42,24],...q.props.map(([id,x,y,a,h])=>[x-a/2+5,y-min(61,h*.43),a-10,min(61,h*.43)])];
   function open(x,y){
     if(!((x>L+21&&x<R-21&&y>T+23&&y<B-17)||(x>d-57&&x<d+57&&y>B-42&&y<B+64)))return false;
     return !blocks.some(([a,b,u,v])=>x>a-17&&x<a+u+17&&y>b-10&&y<b+v+12)
   }
   let base;
   function paint(c){
     base=c.canvas;
     // Keep crop sources only for this single paint. Some interiors sample
     // more than four distinct pages, beyond the scrolling camera cache.
     const pages=Object.create(null),pic=id=>pages[id]??=im[id];
     const [main,board,lantern,step,windows]=details[variant],art=pic(main);
     const view=id=>house&&id==='blueHouse'?house:id;
     c.save();
     const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
     function source([id,x,y,w,h]){
       if(!id.includes('.'))return [pic(view(id)),x,y,w,h];
       pic(TileStamps.stamps[id][0]);
       return TileStamps.rect(pages,id)
     }
     function draw(id,x,y,w,h){
       const a=pieces[id];
       c.save();c.translate(round(x),round(y));mask(c,a[5],w,h);
       c.drawImage(...source(a),0,0,w,h);c.restore()
     }
     // Remove perspective from the long edges of the runner when turning
     // a chamber rug by 90 degrees to fit a landing.
     function runner(id,w,h){
       const [im,sx,sy,sw,sh]=source(pieces[id]);
       for(let j=0;j<h;j++){
         const inset=sw*.069*(1-j/h);
         c.drawImage(im,sx+inset,sy+j*sh/h,sw-2*inset,sh/h,-w/2,j-h/2,w,1)
       }
     }
     function pool(x,y,rx,ry,center,edge){
       c.save();c.translate(x,y);c.scale(rx,ry);
       const g=c.createRadialGradient(0,0,0,0,0,1);
       g.addColorStop(0,center);g.addColorStop(1,edge);fill(-1,-1,2,2,g);c.restore()
     }
     function shaft(x,w,dx){
       const cold=!(lane&&!empty||locale==='rill')&&(variant==='post'||variant==='stores'), tone=cold?'#80dbff':'#ffdd67';
       pool(x,T,w,128,tone+'4a',tone+'00');
       c.save();c.transform(1,0,dx/420,1,x,T);
       const g=c.createLinearGradient(0,0,0,420);
       g.addColorStop(0,tone+'37');g.addColorStop(.52,tone+'22');g.addColorStop(1,tone+'00');
       for(let i=-2;i<2;i++){
         const a=i*w/4,b=w/4-4;
         fill(a,0,b,420,g);
         for(let j=0;j<5;j++)fill(a,48+j*35,b,28,g)
       }
       c.restore()
     }
     function shade(x,y,w,h,dir=1){
       const g=c.createLinearGradient(x,y,x+(dir===1?0:w),y+(dir===1?h:0));
       g.addColorStop(0,'#160b25c0');g.addColorStop(1,'#160b2500');fill(x,y,w,h,g)
     }
     function rail(x,y,w,h){
       fill(x,y,w,h,lo);fill(x+3,y+3,w-6,h-7,mid);
       const n=max(1,round(max(w,h)/99));
       c.save();c.translate(x+4,y+4);
       if(h>w){c.translate(w-8,0);c.rotate(PI/2)}
       const u=(max(w,h)-8)/n;
       c.globalAlpha=.8;
       for(let i=0;i<n;i++)c.drawImage(art,...board,i*u,0,u+1,min(w,h)-8);
       c.restore();
       fill(x+3,y+3,w-6,3,'#edb65f');fill(x+4,y+7,w-8,4,hi);fill(x+6,y+h-9,w-12,3,'#0f092499');
       fill(x+5,y+8,3,h-15,hi);fill(x+w-8,y+8,3,h-15,'#160a2899');
       for(let i=56;i<w-10;i+=104){fill(x+i,y+7,5,h-15,lo);fill(x+i+5,y+10,2,h-19,'#ba8750')}
       for(let i=56;i<h-10;i+=104){fill(x+5,y+i,w-10,5,lo);fill(x+6,y+i+5,w-12,2,'#ba8750')}
     }
     function cap(x,y){
       fill(x-21,y-35,42,53,lo);fill(x-17,y-31,34,45,mid);
       fill(x-18,y-27,36,7,'#c68534');fill(x-18,y-27,36,2,'#ffd584');
       fill(x-14,y-16,28,24,lo);fill(x-11,y-13,21,18,hi);
       c.drawImage(art,...board,x-12,y-15,24,20);
       c.save();c.translate(x,y-5);c.rotate(PI*.25);fill(-6,-6,12,12,'#ffcf6c');fill(-4,-4,8,8,mid);c.restore()
     }
     fill(0,0,W,H,'#100e23');fill(24,26,W-48,H-69,'#24142c');
     const patch=source(typeof q.floor==='string'?[q.floor]:q.floor),pw=patch[3],ph=patch[4];
     c.save();c.beginPath();c.rect(L,T,R-L,B-T);c.clip();
     for(let y=T,j=0;y<B;y+=ph,j++)for(let x=L-(variant==='stores'?(j*71)%pw:0),i=0;x<R;x+=pw,i++){
       c.save();c.translate(x+(i%2?pw:0),y+(j%2?ph:0));c.scale(i%2?-1:1,j%2?-1:1);
       c.drawImage(...patch,0,0,pw,ph);c.restore()
     }
     fill(L,T,R-L,B-T,q.tint);
     for(const [id,x,y,a,b] of q.rugs){
       c.save();c.translate(x,y);
       if(id==='compass'){
         // Set the rose in a brass band like the one surrounding the wheel.
         for(const [n,color] of [[4,'#52251c'],[2,'#e6a54a'],[0,'#603022']]){
           c.beginPath();c.ellipse(0,0,a/2+n,b/2+n,0,0,PI*2);c.fillStyle=color;c.fill()
         }
         draw(id,-a/2+3,-b/2+3,a-6,b-6)
       }else if(b>a){
         c.rotate(PI/2);runner(id,b,a)
       }else draw(id,-a/2,-b/2,a,b);
       c.restore()
     }
     c.restore();
     let x=L;
     for(const [span,id,a,b,u,v] of q.back){
       c.drawImage(pic(view(id)),a,b,u,v,x,48,span,T-48);
       if(x>L)rail(x-10,47,20,T-32);
       x+=span
     }
     if(q.pane){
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
     for(const args of q.rays||windows)shaft(...args);
     if(variant==='mill'){
       rail(L,T-11,491,26);
       for(const x of [L+130,L+328])rail(x,43,16,T-45)
     }
     rail(L,21,R-L,31);rail(L-34,24,34,B-8);rail(R,24,34,B-8);
     shade(L,T,R-L,48);shade(L,T,64,B-T,0);shade(R,T,-64,B-T,0);
     rail(L-34,B,d-L-39,42);rail(d+73,B,R-d-39,42);
     function stairs(a,b,r){
       c.save();c.translate(a,b);c.rotate(r);fill(-78,-55,156,128,lo);
       for(let i=0;i<6;i++){
         fill(-72,-53+i*20,144,18,mid);fill(-72,-53+i*20,144,3,'#f7b467');
         fill(-72,-50+i*20,144,6,hi);fill(-72,-43+i*20,144,2,'#b27249')
       }
       c.drawImage(art,...step,-71,-51,142,119);
       rail(-91,-54,22,123);rail(69,-54,22,123);
       shade(-72,69,144,-78);c.restore()
     }
     stairs(L,w,PI/2);stairs(R,e,-PI/2);stairs(d,B,0);
     for(const [a,b,u,v] of q.walls){
       shade(a,b+v,u,22);shade(a+u,b,20,v,0);
       rail(a,b-21,u,v+21);
       cap(a+16,b+v-15);if(u>55)cap(a+u-15,b+v-15)
     }
     for(const [id,a,b,u,v] of q.props){
       pool(a,b-6,u*.71,29,'#140721ed','#14072100');
       draw(id,a-u/2,b-v,u,v)
     }
     if(locale==='pilgrim'){
       for(const x of [532,624,858,958]){
         for(const z of [x-27,x+27])fill(z,49,3,77,lo);
         draw('crate',x-36,110,72,61)
       }
     }
     if(empty){
       rail(nx-37,ny-119,74,17);
       rail(nx-8,ny-118,17,118);
       draw('coat',nx-28,ny-131,56,132)
     }
     for(const [a,b] of [[L,w-87],[L,w+87],[R,e-87],[R,e+87],[d-82,B],[d+82,B],[L,52],[R,52],[L,B],[R,B]])cap(a,b);
     for(const [x,y] of [[L,w-87],[L,w+87],[R,e-87],[R,e+87],[d-82,B],[d+82,B]]){
       c.save();c.translate(x-14,y-70);
       mask(c,[48,0,57,0,59,14,96,28,100,40,91,44,91,78,78,86,58,94,55,100,42,100,29,89,10,82,10,43,1,34,35,16],28,50);
       c.drawImage(art,...lantern,0,0,28,50);
       c.restore();
       pool(x,y-45,90,69,'#ffc33660','#ffa31600')
     }
     shade(L,B,R-L,-72);
     shade(0,H,W,-72);shade(0,0,W,33);
     const tone={snow:'#10155164',morning:'#ffbc5e18',bayAfter:'#0812426e',cityAfter:'#1d175446',forestAfter:'#33116a50'}[locale];
     if(tone)fill(24,26,W-48,H-69,tone);
     c.restore()
   }
   function animate(c,t){
     c.save();
     for(const [x,y,cool] of [...q.lamps,[L,w],[R,e],[d,B]]){
       const rad=106+sin(t*3+x)*5,g=c.createRadialGradient(x,y,0,x,y,rad),col=cool?'#7af2ff':'#ffbc40';
       g.addColorStop(0,col+'68');g.addColorStop(1,col+'00');
       c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)
     }
     for(let i=0;i<35;i++){
       c.fillStyle='#fff7b780';c.fillRect(round(L+(i*231)%1320+10*sin(t+i)),round(120+(i*173+t*7)%700),2,2)
     }
     if(!empty){
       c.fillStyle='#1608257a';c.beginPath();c.ellipse(nx,ny,25,7,0,0,PI*2);c.fill();
       c.drawImage(im.residents,Math.floor(t*4)%17*64,row*96,64,96,nx-32,ny-90,64,96);
     }
     c.restore()
   }
   function front(c,x,y){
     // Reuse the baked pixels for occlusion. Avoid pulling an entire image
     // back into the live tile cache just to draw a column over a shoe.
     if(!base)return;
     for(const [id,a,b,u,v] of q.props)if(y<b-12&&Math.abs(x-a)<u/2+180&&y>b-v-130){
       const xx=round(a-u/2),yy=b-v;
       c.save();c.translate(xx,yy);mask(c,pieces[id][5],u,v);
       if(y-b+v>53&&Math.abs(x-a)<u/2+17)c.globalAlpha=.58;
       c.drawImage(base,xx,yy,u,v,0,0,u,v);c.restore()
     }
   }
   return {layout:q,width:W,height:H,scale:1,zoom:[.76,1,1.26],open,stops,paint,animate,front}
 }
})();
