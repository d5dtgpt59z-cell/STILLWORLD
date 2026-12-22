from pathlib import Path
folder=Path('../../../outputs/STILLWORLD-First-Light')
def edit(file,*pairs):
 prev=Path('original',file.replace('/','-')).read_text()
 for x,y in pairs:
  assert prev.count(x)>=1,(file,x)
  prev=prev.replace(x,y)
 (folder/file).write_text(prev)

edit('voyage/views.js',
("window.VoyageView=function", """// Staging is independent of the active battle formation and never changes
// the walker, followers, quest keys or save data. Extra lines stay in their
// host shot, including the chapter XVI post-quest answers.
window.JourneyCast=(()=>{
 let inserts;
 function beat(key){
   if(!key)return key;
   if(!inserts){
     inserts=new Map();
     for(const host of Object.keys(ChapterLines)){
       for(const page of window.HomeExpand?.(host)||[])
         if(host!==page)inserts.set(page,host)
     }
     for(const story of window.PersonalStories||[]){
       for(const reply of [0,1])inserts.set(story.id+'echo'+reply,story.where)
     }
   }
   return inserts.get(key)||key
 }
 // Standing poses continue breathing and glancing during a long read.
 function actor(hero,x,y,dir,t){
   return {hero,x,y,dir,stride:0,walking:false,run:false,speed:0,idle:1+t+.32*hero}
 }
 function set(cast,t,...positions){
   cast.length=0;
   for(const [hero,x,y,dir='S'] of positions)cast.push(actor(hero,x,y,dir,t))
 }
 // Dialogue uses a 960 x 540 viewport over a 1672 x 941 native floor.
 // Keep the cast above the portraits and the bottom two lines of type.
 function frame(x,y,z=.9){
   return {x:Math.round(Math.max(0,Math.min(1672*z-960,x*z-480))),
           y:Math.round(Math.max(0,Math.min(941*z-540,y*z-240))),z}
 }
 return {beat,actor,set,frame}
})();
window.VoyageView=function"""),
("cast.push({x:828,y:435,hero:4,dir:'S',stride:0});", "cast.push(JourneyCast.actor(4,828,435,'S',t));"),
("   if(!third)AbbeyView.people(b,room,cast,npc,page())", """   if(!third)AbbeyView.people(b,room,cast,npc,page());
   if(room==='loft'&&['sClock','sBench'].includes(page())){
     JourneyCast.set(cast,t,[4,828,435],[1,662,538,'E'],[0,990,538,'W'],[2,755,596,'N'],[3,884,607,'N'])
   }"""))
edit('crossing/view.js',
(" const page=()=>api.lineKey;", " const page=()=>JourneyCast.beat(api.lineKey);"),
("const member=(hero,x,y,dir='S')=>cast.push({x,y,hero,dir,stride:0});", "const member=(hero,x,y,dir='S')=>cast.push(JourneyCast.actor(hero,x,y,dir,t));"),
("if(!b.joined)member(6,1196,739,'W')", """if(!b.joined){
       if(['qNoll','qRule'].includes(page())){
         JourneyCast.set(cast,t,[6,1196,739,'W'],[0,1047,735,'E'],[2,1114,788,'N'],[1,970,774,'E'],[4,1248,788,'W'],[3,895,736,'E'])
       }else member(6,1196,739,'W')
     }"""),
("if(!b.joined)member(7,833,353)", """if(!b.joined){
       if(['cFound','cMark','cAsk'].includes(page())){
         JourneyCast.set(cast,t,[7,833,353],[6,745,454,'N'],[2,887,464,'N'],[0,970,490,'W'],[5,681,500,'E'],[1,819,555,'N'],[3,1010,591,'W'],[4,632,608,'E'])
       }else member(7,833,353)
     }"""),
("if(page()){\n       cast.length=0;", """if(page()&&page()!=='townLamp'){
       cast.length=0;"""),
("}else if(page()==='tKettle'){", """}else if(page()==='tAlarm'){
         member(1,713,564,'E');member(0,837,552,'W');member(2,957,610,'N');npc(999,445,2,'merchants')
       }else if(page()==='tKettle'){"""),
("member(4,172,321,'N');npc(283,296,2,'merchants');return","member(4,185,426,'N');member(5,587,454,'W');npc(283,322,2,'merchants');return"),
("   if(room==='home'&&page()){","""   if(room==='quay'&&['qNoll','qRule'].includes(page()))return JourneyCast.frame(1125,705,.92);
   if(room==='city'&&['cFound','cMark','cAsk'].includes(page()))return JourneyCast.frame(824,432,1);
   if(room==='home'&&page()&&page()!=='townLamp'){"""))
edit('returns/view.js',
("   for(const pt of petStop()){ ", """   if(room==='home'&&['rInside','rName','rTogether'].includes(api.lineKey)){
     // Pip meets Venn on the threshold. Leave space for the chosen pet.
     Object.assign(cast[0],JourneyCast.actor(2,755,641,'E',t));
     Object.assign(cast[1],JourneyCast.actor(0,908,636,'W',t));
     const pet=cast.find(p=>p.animal);
     if(pet)Object.assign(pet,{x:648,y:673,dir:'E'})
   }
   for(const pt of petStop()){"""),
("""   if(room==='home'&&['rInside','rName','rTogether'].includes(api.lineKey)){
     Object.assign(cast[0],{x:765,y:724,dir:'E'});
     Object.assign(cast[1],{x:881,y:726,dir:'W'})
   }""",""),
(" return {rooms,people,drawPet,light,", """ return {rooms,people,drawPet,light,
   camera(room){
     if(room==='home'&&['rInside','rName','rTogether'].includes(api.lineKey))return JourneyCast.frame(831,607,.9)
   },"""))
edit('sequel/early.js',
("   const line=api.lineKey;","   const line=JourneyCast.beat(api.lineKey);"),
("   if(room==='lanterns'&&!b.joined3){", """   if(room==='lanterns'&&!b.joined3){
     if(['leafHands','leafMarks','leafHome','leafNames'].includes(line)){
       JourneyCast.set(cast,t,[0,399,640,'E'],[1,325,710,'E'],[2,485,721,'N'])
     }"""),
("""   if(room==='loft'&&!b.joined4)hero(4,737,451,'E',.86);
   if(room==='pressure'&&!b.joined5)hero(5,557,696,'E')""", """   if(room==='loft'&&!b.joined4){
     if(['deepUp','deepWheel','deepHand'].includes(line))
       JourneyCast.set(cast,t,[4,737,451,'E'],[0,925,492,'W'],[2,832,572,'N'],[1,653,565,'E'])
     else hero(4,737,451,'E',.86)
   }
   if(room==='pressure'&&!b.joined5){
     if(['deepVesper','deepSuit'].includes(line))
       JourneyCast.set(cast,t,[5,557,696,'E'],[4,676,696,'W'],[2,615,770,'N'])
     else hero(5,557,696,'E')
   }
   // Keep the witnesses by the cylinder through the recording, confession,
   // and the two cutaway conversations, regardless of combat lineup.
   if(room==='pressure'&&['deepCylinder','deepBelow','deepLoss','deepAnswer','deepPipe','deepRear','deepEngine'].includes(line))
     JourneyCast.set(cast,t,[4,760,493,'E'],[5,900,477,'W'],[1,655,573,'E'],[0,1010,561,'W'],[2,803,611,'N'],[3,913,614,'N'])"""),
("     if(room==='pilgrim'&&['saltScarf'", """     if(room==='pilgrim'&&['saltDown','saltLetter','saltMap'].includes(JourneyCast.beat(api.lineKey)))return JourneyCast.frame(730,468,1.05);
     if(room==='pilgrim'&&['saltScarf'"""),
("cast.length=0;hero(1,780,450,'W');hero(0,673,456,'E');hero(2,733,517,'N')","JourneyCast.set(cast,t,[1,780,450,'W'],[0,673,456,'E'],[2,733,517,'N'])"))
edit('sequel/late.js',
("function social(cast){", "function social(cast,t){"),
("cast.push({hero,x,y,dir,stride:0,walking:false,run:false,speed:0,idle:1})", "cast.push(JourneyCast.actor(hero,x,y,dir,t))"),
("lines.forEach((i,j)=>cast.push({hero:i,x:x+[-94,94,0][j],y:y+(j===2?74:0),dir:facing[j],stride:0,walking:false,speed:0,idle:1}))", "lines.forEach((i,j)=>cast.push(JourneyCast.actor(i,x+[-94,94,0][j],y+(j===2?74:0),facing[j],t)))"),
("const {member,npc,bess,focus}=social(cast),k=api.lineKey;", "const {member,npc,bess,focus}=social(cast,t),k=JourneyCast.beat(api.lineKey);"),
("const {npc,bess,member,focus}=social(cast),k=api.lineKey;", "const {npc,bess,member,focus}=social(cast,t),k=JourneyCast.beat(api.lineKey);"),
("if(['lBasket','lNoll'].includes(k))focus([2,6,5],1342,548);", "if(['lBasket','lNoll'].includes(k))focus([2,6,5],1375,557);"),
("""if(['lBess','lBoat'].includes(k))focus([0,5,2],511,547);""", """if(['lBess','lBoat'].includes(k)){
       focus([0,5,2],513,542);
       member(1,339,653,'N');member(6,687,640,'W')
     }"""),
("""focus([5,0],1073,547);bess(1071,533)""","""focus([5,0,6],1073,553);bess(1071,506)"""),
("""if(['nLetter','nName','nAll','nLast'].includes(k))focus([2,7,6],830,516);
     else if(!b.joined7)member(7,836,481);
     if(['nWitness','nWax','nListen'].includes(k)){
       cast.length=0;member(5,707,548,'E');member(0,966,546,'W');bess(838,554)
     }else bess(345,503);
     if(['nStamp','nClaims','nHands','nPair'].includes(k))focus([7,2,3],501,563)""","""// A shot selects the party first. Put the witness in afterwards so a
     // change of speakers never clears her from her own testimony.
     if(['nWitness','nWax','nListen'].includes(k)){
       JourneyCast.set(cast,t,[5,707,548,'E'],[0,966,546,'W'],[2,875,651,'N']);
       bess(838,554)
     }else if(['nClaims','nStamp','nHands','nPair'].includes(k)){
       JourneyCast.set(cast,t,[7,551,531,'W'],[1,236,569,'E'],[2,465,632,'N'],[3,674,619,'W']);
       bess(363,518)
     }else{
       if(['nLetter','nName','nAll','nLast'].includes(k)){
         focus([2,7,6],830,521);member(0,613,596,'E')
       }else if(k==='nPencil')focus([0,7],396,618);
       else if(!b.joined7)member(7,836,481);
       bess(345,503)
     )""".replace("     )","     }")),
("""   if(room==='canal'){
     const left=b.handRoute,x=left?589:1157,y=left?516:594;
     if(['nDirect','nInk','nWindow'].includes(k)){
       focus([7,2],x,y+43);npc(1,x-12,y-24,'merchants')
     }
     npc(3,x+66,y-32);npc(4,759,431);npc(0,1261,461)
   }""", """   if(room==='ivoShop'&&['nIvo','nIvoHands','nIvoPair','nBuyer'].includes(k)){
     JourneyCast.set(cast,t,[7,787,537,'N'],[2,909,584,'N'],[6,1034,568,'W']);bess(658,554)
   }
   if(room==='canal'){
     const left=b.handRoute,x=left?589:1157,y=left?516:594;
     if(['nDirect','nInk','nWindow'].includes(k)){
       focus([7,2],x,y+67);npc(1,x-26,y-20,'merchants');
       bess(x-204,y+43)
     }
     npc(3,x+66,y-32);npc(4,759,431);npc(0,1261,461)
   }"""),
("""     if(k==='oBook')focus([7,0],1335,510);
     if(k==='oDry')focus([1,0],843,476);
     bess(k==='oDry'?828:1174,439)""","""     if(k==='oBook'){
       focus([7,0,6],1335,510);bess(1114,480)
     }else if(k==='oDry'){
       focus([1,0],843,503);bess(834,454)
     }else if(k==='oRoutes'){
       focus([1,3],369,518);bess(369,448)
     }else if(['oChart','oOpen','oShut'].includes(k)){
       JourneyCast.set(cast,t,[0,672,648,'E'],[1,801,603],[2,931,702,'N'],[3,1042,616,'W']);bess(896,555)
     }else bess(1174,439)"""),
("""     if(k==='oBoard')focus([4,6],1383,471);
     if(k==='oBell')focus([5,7],438,482);
     if(k==='oWhich'||k==='oHigh'||k==='oLow'){focus([3,6],968,440);npc(0,978,396,'merchants')}""","""     if(k==='oBoard')focus([4,6,1],1383,471);
     if(k==='oBell'){focus([5,7],406,487);bess(405,422)}
     if(k==='oWhich'||k==='oHigh'||k==='oLow'){focus([3,6,1],968,440);npc(0,978,365,'merchants')}"""),
("""     if(['oReply','oByHand','oBySheet','oStep'].includes(k))focus([1,7,2],834,519);
     if(k==='oNote'||k==='oScarf')focus([0,3],841,533)""","""     if(['oReply','oByHand','oBySheet','oNote','oScarf','oStep'].includes(k)){
       JourneyCast.set(cast,t,[1,655,560,'E'],[7,766,487,'E'],[2,841,605,'N'],[0,928,487,'W'],[3,1030,562,'W'],[4,740,668,'N'],[5,947,663,'N'])
     }"""))
edit('sequel/finale.js',
("""   people(room,cast,t,near,api,b,p){
     if(room==='bellwalk'){""","""   camera(room,hero,api){
     const key=api.lineKey;
     if(room==='blue'&&key?.startsWith('m')){
       const x={mDoor:857,mNote:843,mScarf:843,mBed:1213,mLamps:505}[key];
       if(x)return JourneyCast.frame(x,key==='mDoor'?594:516,.85)
     }
     if(room==='lastStep'&&key==='mFace')return JourneyCast.frame(836,495,.83);
     if(room==='lastStep'&&['mRing','mTalk','mWait','mBoy'].includes(key))return JourneyCast.frame(1145,516,.91);
     if(room==='lastStep'&&key==='mReply')return JourneyCast.frame(389,554,.92)
   },
   people(room,cast,t,near,api,b,p){
     const key=api.lineKey;
     if(room==='bellwalk'){
       if(['mBoat','mPilots','mCrew'].includes(key))
         JourneyCast.set(cast,t,[6,1276,554,'E'],[2,1363,641,'N'],[4,1480,600,'W']);
       if(['mRope','mLittle','mBig'].includes(key))
         JourneyCast.set(cast,t,[0,240,517,'E'],[1,357,527,'W'],[3,461,447,'W'],[2,445,586,'N']);"""),
("       if(b.ferry)cast.push", "       if(b.ferry||['mBoat','mPilots','mCrew'].includes(key))cast.push"),
("""     if(room==='lastStep'||room==='blue'){
       const animal=cast.find(q=>q.animal);
       cast.splice(2);cast[0].hero=0;cast[1].hero=2;
       if(animal)cast.push(animal);
       if(b.turn)cast.push({x:room==='lastStep'?347:975,y:room==='lastStep'?471:439,resident:2,sheet:'merchants'})
     }""","""     if(room==='measure'){
       if(['mWest','mPublic','mPrivate'].includes(key))
         JourneyCast.set(cast,t,[1,255,538,'E'],[3,402,526,'W'],[5,340,631,'N']);
       if(['mEast','mHands','mPaper','mYield'].includes(key))
         JourneyCast.set(cast,t,[7,1335,506,'E'],[2,1458,548,'W'],[6,1225,611,'E'],[4,1370,657,'N']);
       if(['mAnswer','mWitness','mSix'].includes(key))
         JourneyCast.set(cast,t,[2,784,462,'N'],[5,924,466,'N'],[1,670,532,'E'],[0,1022,541,'W'])
     }
     if(room==='lastStep'||room==='blue'){
       const pet=cast.find(q=>q.animal);
       cast.splice(2);cast[0].hero=0;cast[1].hero=2;
       const dad=(x,y)=>cast.push({x,y,resident:2,sheet:'merchants'});
       if(room==='lastStep'){
         // Dad's first reply comes through the glass. He only steps into
         // the room when Venn opens the door after the two taps.
         if(key==='mFace')JourneyCast.set(cast,t,[0,828,502,'N'],[2,698,551,'N']);
         if(['mRing','mTalk','mWait','mBoy'].includes(key))
           JourneyCast.set(cast,t,[0,1170,507,'N'],[2,1021,561,'E']);
         if(key==='mReply'){
           JourneyCast.set(cast,t,[0,402,558,'W'],[2,545,592,'W']);dad(265,531)
         }else if(b.turn)dad(265,531)
       }else{
         if(key==='mDoor'){
           JourneyCast.set(cast,t,[0,804,651,'N'],[2,936,648,'N']);dad(866,489)
         }else if(key==='mNote'||key==='mScarf'){
           JourneyCast.set(cast,t,[0,810,544,'E'],[2,664,577,'E']);dad(961,508)
         }else if(key==='mBed'){
           JourneyCast.set(cast,t,[0,1199,534,'E'],[2,1089,589,'E']);dad(1357,497)
         }else if(key==='mLamps'){
           JourneyCast.set(cast,t,[0,391,498,'W'],[2,495,592,'N'],[1,742,531,'W']);dad(602,475)
         }else dad(975,439)
       }
       if(pet){
         if(key?.startsWith('m'))Object.assign(pet,{x:cast[1].x-94,y:cast[1].y+39,walking:false});
         cast.push(pet)
       }
     }"""))
edit('sequel/morning.js',
("""   people(room,cast,t,near,api,b,p){
     // Pip has the round.""","""   camera(room,hero,api,b){
     const k=JourneyCast.beat(api.lineKey);
     if(room==='hill'&&k==='dReturn')return JourneyCast.frame(1150,519,.9);
     if(room==='inside'){
       if(['dReturn','dBreakfast','dOpen'].includes(k)||k==='dTea'&&hero.x>850)
         return JourneyCast.frame(890,540,.82);
       if(k==='dTea')return JourneyCast.frame(417,510,.84);
       if(['dBill','dPaid','dStep','dVoice','dBoots','dLater'].includes(k))
         return JourneyCast.frame(872,519,.86)
     }
   },
   people(room,cast,t,near,api,b,p){
     const k=JourneyCast.beat(api.lineKey);
     // Pip has the round."""),
("     if(pet)cast.push(pet);\n     if(room==='laneDawn'){", """     if(room==='laneDawn'){
       if(['dSurvey','dFront','dFamily'].includes(k)){
         cast[0]=JourneyCast.actor(2,396,534,'N',t);cast[1]=JourneyCast.actor(0,561,561,'N',t)
       }else if(['dClerk','dHand','dPair'].includes(k)){
         cast[0]=JourneyCast.actor(2,950,622,'E',t);cast[1]=JourneyCast.actor(0,846,684,'E',t)
       }else if(['dFenn','dWalk','dRest'].includes(k)){
         cast[0]=JourneyCast.actor(2,1288,487,'N',t);cast[1]=JourneyCast.actor(0,1164,510,'E',t)
       }else if(k==='dMusicians'){
         cast[0]=JourneyCast.actor(2,600,696,'W',t);cast[1]=JourneyCast.actor(0,646,588,'W',t)
       }else if(['dBack','dEngine','dWitness','dCylinder','dCircle'].includes(k)){
         cast[0]=JourneyCast.actor(2,1198,704,'N',t);cast[1]=JourneyCast.actor(0,1152,602,'E',t)
       }"""),
("""     if(room==='inside'){
       cast.push({x:1148,y:483,resident:2,sheet:'merchants'},group(5,281,445,'E'));
       if(['dBreakfast','dOpen'].includes(api.lineKey)){
         Object.assign(cast[0],group(0,885,470,'N'));Object.assign(cast[1],group(2,995,531,'W'))
       }
     }""","""     if(room==='hill'&&k==='dReturn')
       JourneyCast.set(cast,t,[2,1195,514,'N'],[0,1040,548,'E'],[1,1340,570,'W']);
     if(room==='inside'){
       const dad=(x,y)=>cast.push({x,y,resident:2,sheet:'merchants'});
       // If the Archive was not called from the hill its return plays here.
       // Keep everybody together through tea, breakfast and Pip's postcard.
       if(['dReturn','dBreakfast','dOpen'].includes(k)||k==='dTea'&&near?.id==='meal'){
         JourneyCast.set(cast,t,[0,838,472,'N'],[2,980,537,'W'],[1,683,551,'E'],[3,490,630,'E'],
           [4,527,476,'E'],[5,379,492,'E'],[6,1310,588,'W'],[7,1110,667,'N']);
         dad(1148,483)
       }else if(k==='dTea'){
         JourneyCast.set(cast,t,[0,451,551,'W'],[2,589,630,'N'],[5,281,445,'E']);dad(611,458)
       }else if(['dBill','dPaid','dStep','dVoice','dBoots','dLater'].includes(k)){
         JourneyCast.set(cast,t,[0,835,518,'E'],[2,706,584,'E'],[5,281,445,'E']);dad(1004,485)
       }else{
         dad(1148,483);cast.push(group(5,281,445,'E'))
       }
     }
     if(pet){
       if(k&&k!=='townLamp')Object.assign(pet,{x:cast[1].x-85,y:cast[1].y+53,walking:false});
       cast.push(pet)
     }"""),
("   camera(room,hero,api,b){", "   camera(room,hero,api,b){"))

edit('sequel/view.js')
