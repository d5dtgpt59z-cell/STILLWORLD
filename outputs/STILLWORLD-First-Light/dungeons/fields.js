// Every vertex is in the painting's native coordinates. Only named, shared
// vertices join two trails. A projected intersection is not a staircase.
window.FieldAtlas={
 2:{name:'Lantern Grove  /  High Crossing',shortcut:'Chain ferry',
 nodes:{
   start:[716,972],fork:[723,769],landing:[952,751],lower:[695,655],
   find:[610,492],foot:[288,654],chest:[313,809],top:[105,442],
   device:[248,272],west:[349,481],patrol:[878,485],east:[1247,475],
   lever:[1308,750],bend:[1292,353],nook:[1142,310],branch:[1282,237],
   coins:[1392,137],exit:[793,159]
 },
 paths:[
   [63,'start',[734,872],'fork'],[86,[666,765],'fork',[782,777]],[48,'fork',[817,751],[886,749],'landing'],
   [53,'fork',[692,721],'lower'],[36,'lower',[748,616],[742,582],[673,544],'find'],
   [35,'lower',[483,657],'foot'],[32,'foot',[244,721],[251,747],[305,773],'chest'],
   [44,'foot',[174,609],[119,511],'top'],[44,'top',[102,399],[136,374],[206,355],[322,342],[364,316],[351,291],[310,272],'device'],
   [40,'top',[156,462],[219,439],[306,477],'west'],[46,'west','patrol','east'],
   [33,'east',[1308,543],[1324,582],[1288,631],[1349,728],'lever'],
   [47,'east',[1294,450],[1320,415],'bend',[1315,304],'branch'],
   [31,'bend',[1222,347],'nook'],[34,'branch',[1320,205],[1343,171],'coins'],
   [45,'branch',[1227,212],[1144,187],[1078,185],[933,205],[853,171],'exit']
 ]},
};
// These directions are tied to visible features on the paintings.
window.FieldDirections={
 2:'Take the west steps up to the root lights.',
 3:'Set a course through the shoals from the northeast shore.',
 4:'Climb to the bells in the northeast tower.',
 5:'Move the rings at the crane in the northwest corner.',
 6:'Sort the night receipts upstairs on the left.',
 7:'Fit the drive belts at the south end of the mill.',
 8:'Plan the post route at the house east of the square.',
 9:'Free the mooring line at the northeast pier.',
 10:'Guide the sunlight into the cutting on the lower left.',
 11:'Line up the echoes in the southeast gallery.',
 12:'Sort the coaches on the northwest siding.',
 13:'Check the witness marks on the west side of the court.',
 14:'Guide both boats through the locks in the middle.',
 15:'Wind the clocks in the northeast gallery.'
};
window.FieldPassages={
 1:['cwWind','cwCast','Winding House','Casting Floor','mine'],
 2:['hall','vault','Hall of Names','The Lower Gate','vault'],
 3:['salt','works3','Salt Walk','Gauge House','salt'],
 4:['cloister','choir','Cloister','Water Organ','abbey'],
 5:['dock','wreck','Dry Dock','Diving Bell','works'],
 6:['walk','hall','High Arcade','Night Office','hall'],
 7:['bridge','engine','Gear Train','The Governor','spire'],
 8:['lane','platform','Mill Lane','Platform','letter'],
 9:['pilgrim','saltmead','Pilgrim','Saltmead','salt'],
 10:['lanterns','crossing','Lanterns','Root Bridge','abbey'],
 11:['beacon','pressure','Lantern Bay','Sounding Gallery','engine'],
 12:['coach','siding','Coach','Siding','bridge'],
 13:['canal','scales','Canal Row','Courtroom','hall'],
 14:['lock','threshold','Lock','Threshold','spire'],
 15:['bellwalk','measure','Ferry Stairs','Seven Windows','engine'],
 16:['laneDawn','hill','Mill Lane','Tower Stairs','homecoming']
};

