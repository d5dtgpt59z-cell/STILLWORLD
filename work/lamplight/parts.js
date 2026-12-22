 // Damage to a joint is earned by a specific response. The main HP bar
 // always takes the full hit, so no lineup is required to finish a fight.
 const fittings={
   bridge:['Bell pin',1,'Block a fist','Stagger'],
   mine:['Feed pipe',1,'Drop Tinwhistle','Stop coals'],
   stoker:['Furnace',1,'Jam the hatch','Cool the forge'],
   warden:['Lamp',2,'Hit exposed seams','Blind'],
   tidebell:['Prism',1,'Drop Latchwing','Reflect spray'],
   chorus:['Reed',1,'Drop Latchwing','Silence choir'],
   winch:['Drum',1,'Block Tidal Charge','Unwind'],
   clerk:['Punch',2,'Hit exposed seams','Free a turn'],
   governor:['Crown',1,'Block Stop Work','End the tax'],
   postmaster:['Stamp',2,'Return or block mail','Rush delivery'],
   leviathan:['Anchor',2,'Block Undertow','Free the party'],
   briar:['Roots',3,'Hit exposed seams','Reverse Sap'],
   diver:['Valve',2,'Strike after vent','Vent pressure'],
   conductor:['Brake',3,'Hit before Express','Derail'],
   bailiff:['Scales',2,'Block single hits','Reverse verdict'],
   sentinel:['Locks',4,'Alternate attackers','Unbolt'],
   archive:['Drive',3,'Hit exposed seams','Cut power']
 };
 const part=!roam&&fittings[id];
 if(part)s.boss.part={name:part[0],max:part[1],left:part[1],hint:part[2],reward:part[3],last:-1};
 function crack(e,n=1){
   const joint=e.part;
   if(!joint?.left||!e.hp)return;
   joint.left=Math.max(0,joint.left-n);
   if(joint.left){emit('status',{target:-1,foe:e.i,label:joint.name+' −1'});return}
   emit('status',{target:-1,foe:e.i,label:joint.name+' broken'});
   if(id==='conductor'){
     // Discard the pending Express, then rebuild the forecast as steam.
     e.turn=1;plan(e);drain(e,1);expose(e,3)
   }else if(id==='leviathan'){advanceTeam(.65);expose(e,2)}
   else if(id==='diver'){drain(e,1);expose(e,4)}
   else if(id==='sentinel'){expose(e,6);drain(e,.5)}
   else if(id==='archive'){
     for(const p of team)if(p.hp)p.ward=(p.ward||0)+32;
     drain(e,.65)
   }else if(id==='postmaster'||id==='clerk'){advanceTeam(id==='postmaster'?.75:.5)}
   else if(id==='governor'){for(const p of team)repair(p,44)}
   else if(id==='bailiff'){for(const p of team)if(p.hp)p.ward=(p.ward||0)+45}
   else if(id==='tidebell'){for(const p of team)if(p.hp)p.ward=(p.ward||0)+28}
   else if(id!=='briar'){drain(e,.62);expose(e,id==='winch'?4:2)}
   forecast()
 }
 function seam(e,source,marked){
   const joint=e.part;
   if(!joint?.left||!e.hp)return;
   if(id==='sentinel'){
     if(source!==joint.last){joint.last=source;crack(e)}
     else {joint.left=joint.max; joint.last=-1;emit('status',{target:-1,foe:0,label:'Relocked'})}
   }else if(id==='conductor'&&e.intent.key==='express'&&s.action?.actor>=0)crack(e);
   else if(id==='diver'&&e.openValve)crack(e);
   else if(marked&&['briar','archive','clerk','warden'].includes(id))crack(e)
 }
