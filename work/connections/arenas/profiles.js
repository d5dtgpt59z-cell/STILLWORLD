// Freeze the geography once, before the transition. The sea view samples the
// actual coast, even after the breach. Never put a survey in the save data.
window.BellScene.location=function(id,chamber,chapter,trip,copper){
 const pick=(place,floor,plate,accent)=>({place,floor,plate,accent});
 const bank={
   field:pick('field','field','meadow','#ffc768'),
   wood:pick('wood','grove','groveArena','#91dfa8'),
   cliff:pick('cliff','snow','bridge','#aae5ff'),
   frost:pick('frost','snow','bridge','#baf4ff'),
   forge:pick('forge','foundry','spireArena','#ff863a'),
   mill:pick('mill','mine','mine','#ffaf4a'),
   tide:pick('tide','tide','tideArena','#74ebfc'),
   yard:pick('yard','quay','quayArena','#52dece'),
   choir:pick('choir','abbey','choirArena','#bbacff'),
   hall:pick('hall','city','cityArena','#f8b277'),
   shade:pick('shade','vault','hallArena','#a48efa'),
   snow:pick('snow','snow','returnArena','#bde2ff'),
   bridge:pick('bridge','bridge','bridge','#ffba70'),
   deep:pick('deep','vault','plates/lift-vault.png','#71ffde'),
   water:pick('water','tide','plates/lift-well.png','#5ebaf6'),
   rail:pick('rail','rail','plates/lift-rail.png','#59d9db'),
   sea:pick('sea','tide',null,'#61eaff')
 };
 let key;
 if(trip?.below){
   const room=trip.below.id;
   const plate='plates/lift-'+room+'.png';
   return {...bank.deep,plate,accent:({nest:'#ffa256',pit:'#ed7045',well:'#83ddff'})[room]||bank.deep.accent}
 }
 if(trip?.mode==='boat')key='sea';
 else if(trip){
   const {map,x,y}=trip;
   if(map){
     const i=map.index(x,y),material=map.material[i];
     const nearby=new Set();
     for(let j=-8;j<=8;j+=4)for(let k=-8;k<=8;k+=4)nearby.add(map.rock[map.index(x+k,y+j)]);
     key=material===3||nearby.has(4)?'frost':nearby.has(3)||nearby.has(5)?'cliff':
       nearby.has(1)||nearby.has(2)||material===1?'wood':'field'
   }else key='field'
 }else{
   const place={
     bridge:'bridge',mine:'mill',stoker:'forge',grove:'wood',warden:'shade',latch:'tide',tidebell:'tide',
     echo:'cliff',chorus:'choir',trawl:'yard',winch:'yard',watch:'hall',clerk:'hall',escort:'forge',
     governor:'forge',postmaster:'snow',leviathan:'tide',briar:'wood',diver:'water',conductor:'rail',
     bailiff:'hall',sentinel:'deep',archive:'shade',
     vow0:'mill',vow1:'cliff',vow2:'hall',vow3:'wood',vow4:'tide',vow5:'choir',vow6:'yard',vow7:'hall'
   };
   const area=['field','field','wood','tide','cliff','yard','hall','forge','snow','tide','wood','water','rail','hall','deep','forge','field'];
   key=place[id]||(copper?'forge':area[BellBattle.rules.patrols[id]?.chapter||chapter]||'field');
   if(chamber==='choir'&&id==='echo')key='choir';
 }
 const profile={...bank[key],late:trip?.map?.broken??chapter>=8};
 if(id==='deep4')Object.assign(profile,bank.choir);
 if(id==='deep11'||id==='diver')profile.plate='plates/lift-grotto.png';
 if(id==='sentinel'||id==='deep14')profile.plate='plates/lift-ruins.png';
 if(id==='vow2'||id==='vow7'||id==='bailiff'||id==='deep13')profile.plate='plates/lift-city.png';
 if(id==='vow4')profile.plate='sluiceArena';
 if(id==='vow6')profile.plate='quayArena';
 if(id==='vow1')profile.plate='sea';
 // Facing the starboard rail. Each sample follows the packet heading
 // and picks up low islands, taller peaks or open sea in the distance.
 if(key==='sea'&&trip.map){
   const {map,x,y,heading:a=0}=trip,u=Math.cos(a),v=Math.sin(a);
   const coast=profile.coast=[];
   for(let i=-8;i<492;i++){
     const bearing=(i-240)/264;
     for(let d=6;d<166;d+=2){
       const ix=map.index(x+d*(u-bearing*v),y+d*(v+bearing*u));
       if(map.ground[ix]){
         const base=map.rock[ix]||0;
         coast.push({x:i,y:Math.max(1,Math.round((13+base*6+3*Math.sin(i*.12)+3*Math.sin(i*.041)+2*Math.sin(i*.4))*30/(d+24))),far:d>65});break
       }
     }
   }
 }
 return profile
};
