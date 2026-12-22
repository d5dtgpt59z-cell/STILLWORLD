// Copperworks. Locations are measured at the soles, in 836 × 470 art pixels.
// The three paintings are stored intact. A two-pixel inset keeps the neighboring
// room outside the camera even at the widest zoom.
window.CopperPlans=function(im){
 const pages=[im.copperUpper,im.copperLower,im.copperDeep];
 const rooms={},art=Object.create(im);
 function room(id,name,floor,page,cell,spawn,bounds){
   rooms[id]={name,art:id,floor,page,cell,spawn,bounds,scale:.74,speed:.84,zoom:[1.155,1.43,1.72],stops:[]};
   Object.defineProperty(art,id,{configurable:true,get(){
     const img=pages[page],w=Math.floor(img.width/2),h=Math.floor(img.height/2);
     const tile=document.createElement('canvas');tile.width=836;tile.height=470;
     tile.getContext('2d').drawImage(img,w*(cell%2)+2,h*(cell>>1)+2,w-4,h-4,0,0,836,470);
     Object.defineProperty(art,id,{value:tile});
     return tile
   }})
 }
 room('cwHall','Shift Hall',1,0,0,[417,364],[[32,258],[84,245],[89,190],[364,188],[396,146],[460,146],[495,188],[734,188],[746,255],[806,262],[812,304],[756,337],[725,396],[650,421],[489,391],[466,398],[464,452],[367,452],[367,399],[330,391],[229,424],[103,395],[86,342],[30,315]]);
 room('cwLamp','Lamp Room',1,0,3,[88,268],[[29,238],[120,220],[186,214],[372,184],[473,206],[727,201],[789,234],[804,304],[744,359],[679,417],[494,391],[467,412],[461,448],[368,448],[367,406],[323,387],[156,402],[61,342],[28,305]]);
 room('cwPump','Pump Wells',1,0,1,[104,275],[[36,241],[184,232],[206,208],[620,208],[667,241],[817,251],[805,324],[746,419],[499,407],[465,419],[465,451],[368,451],[367,412],[173,433],[48,370]]);
 room('cwSort','Sorting Tracks',1,0,2,[413,384],[[29,204],[199,169],[723,168],[770,203],[801,205],[802,293],[740,332],[687,379],[488,405],[466,411],[463,449],[373,449],[369,417],[146,396],[133,355],[44,344]]);
 room('cwSeam','Crystal Seam',2,1,3,[129,266],[[23,241],[129,208],[218,187],[345,195],[437,212],[615,199],[673,238],[661,281],[777,319],[773,355],[675,401],[502,383],[460,400],[459,454],[373,454],[365,402],[286,389],[158,423],[160,366],[83,301],[25,281]]);
 room('cwSpan','Chain Trestle',2,1,0,[180,342],[[25,228],[101,207],[246,204],[287,245],[611,245],[629,214],[737,208],[780,187],[812,182],[818,235],[726,299],[713,368],[740,403],[674,449],[625,442],[605,359],[628,311],[598,277],[297,277],[282,304],[318,362],[253,382],[208,415],[43,413],[35,372],[100,348],[85,298],[27,269]]);
 room('cwWind','Winding House',2,2,0,[118,264],[[31,257],[142,208],[315,197],[383,200],[457,202],[703,199],[746,243],[802,257],[800,321],[706,370],[628,421],[500,399],[460,406],[456,456],[369,456],[367,408],[340,394],[171,423],[91,380],[31,318]]);
 room('cwAssay','Assay Office',2,2,3,[416,355],[[92,204],[726,204],[729,269],[790,286],[714,309],[701,365],[610,421],[471,386],[463,443],[373,443],[355,389],[203,398],[132,346],[137,297],[86,279]]);
 room('cwCast','Casting Floor',3,2,1,[96,300],[[26,272],[62,243],[781,243],[811,273],[811,336],[757,346],[69,346],[26,336]]);
 room('cwFoundry','The Foundry',3,1,1,[128,277],[[34,254],[89,222],[319,211],[361,202],[481,202],[515,211],[739,219],[810,254],[809,283],[734,301],[759,442],[95,443],[127,300],[31,282]]);
 room('cwValve','Cooling Channel',3,1,2,[407,365],[[69,242],[163,215],[680,215],[706,328],[595,383],[459,394],[449,452],[347,451],[341,397],[196,393],[115,330],[72,271]]);
 room('cwLine','Ore Line',2,2,2,[0,0],[]);
 // The bridge can never be walked after its planks fall. The elevator and
 // overflow sluice remain usable in both directions.
 function collision(b){
   const slab=(x,y,u,v)=>[[x,y],[u,y],[u,v],[x,v]];
   rooms.cwSpan.holes=b.down||!b.pin?[slab(312,202,579,307)]:[];
   rooms.cwCast.holes=b.cooled?[]:[slab(176,212,242,295),slab(384,294,450,369),slab(592,212,658,295)];
   rooms.cwFoundry.holes=b.stoker?[]:[slab(390,167,556,320)];
 }
 return {rooms,art,collision}
};
