from pathlib import Path
def update(file,edits):
 p=Path(file)
 s=p.read_text()
 for old,new in edits:
  assert old in s,old
  s=s.replace(old,new,1)
 p.write_text(s)
update('grove/places.js',[
 ("'Ferry book'","'Ferry office'"),("'Pantry'","'The Copper Cap'"),
 ("art:'tansyShop',spawn:[830,724],","art:'tansyShop',spawn:[830,715],scale:1.79,desk:[3,827,220,1.87],\n   lights:[[539,189,108,'#ffab25'],[1139,169,108,'#ffab25']],"),
 ("desk:[2,849,281","desk:[2,814,281"),("['rue',840,483,145,844","['rue',821,483,145,814")
])
update('grove/inside.js',[
 ("[.69,.86,1.06]","[.65,.79,1.05]"),
 ("const py=R(min(pic.height*z-540,max(0,hero.y*z-(centered?(hidden?331:387):(hidden?281:326)))));", """const top=room.desk?(room.desk[2]-48*room.desk[3])*z-47:0;
    const follow=hero.y*z-(centered?(hidden?322:365):(hidden?304:353));
    // Keep the host in frame from the threshold as long as both fit.
    const py=R(min(pic.height*z-540,max(0,room.desk?max(hero.y*z-463,min(top,follow)):follow)));"""),
 ("const top=min(n.y,h.y)*z-y-110*room.scale*z;","const top=room.desk&&n.id==='desk'?468:min(n.y,h.y)*z-y-110*room.scale*z;")
])
update('grove/chapter.js',[
 ("const opened=()=>", """const size=()=>site().scale||(book.room==='square'?1.13:1);
 const opened=()=>"""),
 ("['square','counter'].includes(id)","['square','counter','inn','office'].includes(id)"),
 ("'Read the ferry book across the bridge.'","'Visit the ferry office across the bridge.'"),
 ("    case 'counter':","""    case 'office':
      if(!book.recruited)return ['officeOut','Speak to Morrow by the bridge.'];
      return book.ledger?['officeOut','Return across the bridge to Tansy’s shop.']:['rue','Ask Rue for the ferry book.'];
    case 'inn':
      return !book.host?['moss','Speak to Moss at the counter.']:['innOut','Rest by the window or take the south stairs.'];
    case 'counter':"""),
 ("   return rows.slice(-7)", """   if(flag('rested'))rows.push(['Well rested','Gauges fill 12% faster until the next victory.']);
   return rows.slice(-7)"""),
 ("case 'picnic':case 'parcel':case 'pantry':case 'cache':", "case 'picnic':case 'parcel':case 'cache':"),
 ("if(q.id==='tansy'||q.id==='morrow'||q.id==='olin')", "if(['moss','rue','tansy','morrow','olin'].includes(q.id))"),
 ("""     case 'ledger':
       if(!book.recruited){tip(goal());return}
       say(book.ledger?'gLedgerAgain':'gLedger',()=>record('ledger'));return;""",
 """     case 'ledger':loadRoom('office');return;
     case 'rue':
       if(!book.recruited){say('gClerkEarly');return}
       say(book.ledger?'gLedgerAgain':['gClerk','gLedger'],()=>record('ledger'));return;
     case 'model':say('gModel');return;
     case 'letters':say('gMail');return;
     case 'officeOut':loadRoom('square',1417,520,'W');return;"""),
 ("     case 'pantry':say('gPantry',()=>{book.pantry=true;grant('pantry',35)});return;", """     case 'pantry':loadRoom('inn');return;
     case 'moss':
       if(!book.recruited){say('gInnEarly',()=>record('host'));return}
       if(!book.pantry)say(['gHost','gPantry'],()=>{book.host=book.pantry=true;grant('pantry',35)});
       else say('gInnAgain');return;
     case 'soup':say('gMeal');return;
     case 'bunk':
       if(flag('rested')){tip('Well rested. Gauges fill 12% faster until victory.');return}
       choose('Rest here? The search party stays free.',['Rest','Keep going'],i=>{
         if(i)return;
         const wake=()=>{fade=api.reduced?0:.42;fx('turn');say('gWake',()=>{
           book.slept=true;mark('rested');tip('Well rested. Gauges fill 12% faster until victory.',4)
         })};
         if(book.slept)wake();else say('gBed',wake)
       });return;
     case 'innOut':loadRoom('square',848,457,'S');return;"""),
 ("const span=dt*(run?250:151)", "const span=dt*(run?250:151)*(site().desk?1.23:1)"),
 ("hero.stride+=dist/TideActors.stepDistance(run)","hero.stride+=dist/TideActors.stepDistance(run)/size()"),
 ("hero.distance-155","hero.distance-270"),
 ("const d=hero.distance-j*62;", "const d=hero.distance-j*62*size();"),
 ("x=a.x+k*side*53;y=a.y+k*(a.y>795?-23:30);", "x=a.x+k*side*56*size();y=a.y+k*(a.y>795?-23:30);"),
 ("   return active.map((id,j)=>{","""   return active.map((id,j)=>{""")
])
update('game.js',[
 (" if(!receipt)return null;", " if(!receipt)return null;\n if(flags.rested)delete flags.rested;"),
 ("  reward,bonuses:()=>TrailGrowth.bonuses(growth),", """  reward,bonuses:()=>{
    const party=TrailGrowth.bonuses(growth);
    if(flags.rested)for(const b of party)b.haste+=12;
    return party
  },"""),
 ("const w=RidgeType.width(notice)+46,y=stage==='bough'?74:","const w=RidgeType.width(notice)+46,y=scene?.interior?.()?476:stage==='bough'?74:")
])
update('grove/scene.js',[
 ("   const z=[.75,1,1.25][api.zoom];","""   const plan=GrovePlaces[room],indoor=!!plan.desk;
   const cam=indoor?IndoorView.camera(plan,im,hero,api.zoom,hidden):null;
   const z=cam?.z||[.75,1,1.25][api.zoom];"""),
 ("const ox=R(clamp(cx*z-480,0,pic.width*z-960)),oy=R(clamp(cy*z-(hidden?255:306),0,pic.height*z-540));","const ox=cam?.x??R(clamp(cx*z-480,0,pic.width*z-960)),oy=cam?.y??R(clamp(cy*z-(hidden?255:306),0,pic.height*z-540));"),
 ("   living(room,t);", "   if(indoor)IndoorView.draw(c,im,plan,t);else living(room,t);"),
 ("   if(room==='counter')cast.push({x:817,y:252,name:'tansy'});","""   if(indoor&&hypot(hero.x-plan.desk[1],hero.y-plan.stops[0][2])<165&&hidden){
     for(let j=0;j<cast.length;j++)Object.assign(cast[j],{x:plan.desk[1]+[0,-121,121][j],y:plan.stops[0][2]+[0,33,33][j],dir:'N'})
   }"""),
 ("     if(p.copy)c.scale(.64,.64);", """     const k=plan.scale||(room==='square'?1.13:1);
     c.scale(k,k);
     if(p.copy)c.scale(.64,.64);"""),
 ("     if(near){\n       const [x,y]=project(near.x,near.y);","""     if(near){
       const [x,y]=project(near.x,near.y);
       if(indoor&&['rue','tansy','moss'].includes(near.id)){banner(c,near.label,480,467);return}"""),
 ("min(y,hero.y*z-oy)-142*z", "min(y,hero.y*z-oy)-131*(plan.scale||1.12)*z"),
 ("if(q===near||q===target||q.used)continue;","if(q===near||q===target||q.used||indoor&&['moss','rue','tansy'].includes(q.id))continue;"),
 ("if(target&&target!==near){","if(target&&target!==near&&!(indoor&&['moss','rue','tansy'].includes(target.id))){")
])
update('grove/chapter.js',[
 ("busy:()=>book.finished||locks.active()||closest()?.slot", "interior:()=>!!site().desk,busy:()=>book.finished||locks.active()||closest()?.slot||site().desk&&closest()"),
 ("   if(book.finished)return 'E to revisit", "   if(book.finished)return 'E to revisit")
])
