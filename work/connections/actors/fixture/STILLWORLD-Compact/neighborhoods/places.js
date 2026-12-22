// A landing is [old scene, feet x, feet y, return name, direction into town].
// Both ends of a link use this one record. Old story gates apply from either side.
window.TownLinks=function(stage){
 const routes=[];
 function lane(id,variant,style,name,room,main,a,b,left,right,gate){
   const point=([x,y,label,dir])=>[main,x,y,label,dir];
   routes.push({id,variant,style,name,room,main,gate,
     ends:{street:{west:point(a),east:point(b)},room:{
       west:typeof left[0]==='string'?left:point(left),east:typeof right[0]==='string'?right:point(right)}}})
 }
 const shop=(id,name)=>[id,263,713,name,'E'];
 const harbor=(main,nell,late=false)=>lane('bay',late?'bayAfter':'bay','stores','Lantern Reach','Nell’s stockroom',main,
   late?[453,455,'Tower road','E']:[165,396,'Lighthouse steps','E'],[1340,407,'Long pier','W'],
   shop(nell,'Nell’s chandlery'),late?[875,364,'High street','S']:[1018,307,'High street','W']);
 const forest=(main,late=false)=>lane('wood',late?'forestAfter':'forest','inn','Sporelight Pool','Copper Cap loft',main,
   [590,489,'Market path','S'],late?[789,749,'Relief pier','N']:[1211,461,'Ferry bridge','W'],
   main==='landing'?[228,534,'West path','E']:['counter',274,684,'Tansy’s workshop','E'],
   main==='square'?['inn',1300,742,'The Copper Cap','W']:late?[184,498,'West path','E']:[843,419,'Inn steps','S']);
 const city=late=>lane('city',late?'cityAfter':'city','post','Orange Court','The sorting floor',late?'canal':'city',
   [186,576,'Canal steps','E'],[1389,611,'East arcade','W'],
   shop(late?'ivoShop':'paper','Ivo’s stationers'),[457,740,'Clock lane','N'],late?null:['joined','Find Hush in the arch before visiting Ivo.']);
 const laneHome=(era,main,home,gate)=>lane('lane',era,'post','Bunting Lane','The letter room',main,
   [208,487,'Clock path','S'],[1416,677,'The garden','W'],
   [home,282,713,'Number Eight','E'],[735,420,'Upper lane','S'],gate);
 switch(stage){
   case 'post':case 'bay':harbor('bay','chandlery');break;
   case 'works':lane('works','forge','mill','Ore Yard','The mill floor','works',
     [467,530,'Kitchen path','S'],[971,749,'Coal road','N'],['kitchen',388,696,'Miner’s kitchen','E'],[762,578,'Mill square','S']);break;
   case 'bough':forest('square');break;
   case 'sound':
     lane('rill','rill','stores','Fountain Market','The citrus arcade','rill',
       [506,536,'Spring steps','E'],[1289,316,'Packet stairs','S'],[814,269,'Post road','S'],[726,609,'Market walk','N']);
     harbor('harbor','supplies');forest('landing');break;
   case 'cantor':
     lane('abbey','abbey','music','Washing Green','String workshop','abbey',
       [287,488,'Sun bridge','E'],[1351,493,'East bridge','W'],shop('music','Linnet’s shop'),[1032,550,'Sun court','W']);
     lane('sky','sky','post','The Winter Orrery','Post cottage','sky',
       [293,525,'West terrace','E'],[1360,461,'Chart steps','W'],['lens',299,688,'Observatory','E'],[907,696,'Winter square','N'],
       ['dial','Read the sky clock before opening the darkroom.']);break;
   case 'quay':lane('quay','port','stores','Silk Wharf','Tea warehouse','quay',
     [355,343,'West mooring','E'],[1452,488,'Crane pier','N'],shop('store','Kit’s salvage'),[659,515,'Crab market','S'],
     ['joined','Someone needs help on the pier before Kit opens.']);break;
   case 'city':city(false);break;
   case 'spire':laneHome('autumn','lane','home',['fenn','Stop by Mrs. Fenn’s before going home.']);break;
   case 'round':laneHome('snow','lane','home',['delivered','Use the postmark at the front door first.']);break;
   case 'soundings':lane('pilgrim','pilgrim','post','The Split Rails','Parcel depot','pilgrim',
     [145,578,'West platform','E'],[1508,681,'East platform','W'],shop('kitBoat','Kit’s outfitter'),[493,795,'Lower platform','N']);break;
   case 'branches':forest('boughAfter',true);break;
   case 'depths':harbor('beacon','supplies',true);break;
   case 'sender':city(true);break;
   case 'morning':laneHome('morning','laneDawn','inside',['baker survey clerk','Finish the three deliveries before going home.']);break
 }
 return routes
};
