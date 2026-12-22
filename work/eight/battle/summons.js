 // A summon is a free action. It enters the same fixed-step timeline as
 // every strike, without clearing a ready gauge or a selected defense.
 const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
 const roster=bonuses.pets||[bonuses.pet];
 s.pets=[];
 if(count<3)for(const entry of roster){
   if(!entry||![1,2,3].includes(entry.rank)||!Object.hasOwn(tricks,entry.id)||tricks[entry.id]!==entry.trick)continue;
   const {id,rank,trick,evolved=false}=entry;
   const amount={fetch:rank,rescue:20+rank*10,pounce:15+rank*15,haste:20+rank*15,blaze:13+rank*13,ward:15+rank*15}[trick]*(evolved?2:1);
   const name=entry.name||id[0].toUpperCase()+id.slice(1),art=entry.art||id+(evolved?'Evo':'');
   const label=trick[0].toUpperCase()+trick.slice(1);
   const effect={
     fetch:'Add '+amount+(amount===1?' tonic.':' tonics.'),
     rescue:'Heal standing allies by '+amount+'% of max HP.',
     pounce:amount+' damage to one foe.'+(evolved?' Expose for two hits.':''),
     haste:'Add '+amount+'% to charging time gauges.',
     blaze:amount+' damage to every foe.',
     ward:'Shield each ally for '+amount+' HP.'
   }[trick];
   s.pets.push({id,name,art,trick,rank,evolved,label,effect,amount})
 }
 if(s.pets.length)s.pet={...(s.pets.find(p=>p.id===bonuses.pet?.id)||s.pets[0]),used:false};
 function summonBlock(index){
   const pet=s.pets[index];
   if(!pet)return 'No companion here.';
   if(s.pet.used)return 'Already summoned.';
   if(pet.trick==='rescue'&&!team.some(p=>living(p)&&p.hp<p.max))return 'No one needs healing.';
   if(pet.trick==='haste'&&!team.some(p=>living(p)&&p.time<1))return 'All gauges are ready.';
   return ''
 }
 function summon(index,foe=enemies.find(living)?.i){
   if(s.result||s.action||summonBlock(index)||!enemies[foe]?.hp)return false;
   const caller=s.actor>=0?s.actor:team.find(living).i;
   if(s.actor>=0&&s.ready[0]!==s.actor)s.ready=[s.actor,...s.ready.filter(i=>i!==s.actor)];
   const pet=s.pet={...s.pets[index],used:true,foe,caller};
   s.started=true;s.actor=-1;
   s.action={actor:-3,caller,key:'summon',title:pet.name+'   ·   '+pet.label,pet,foe,
     target:caller,age:0,impact:1.12,duration:2.08,hit:false};
   emit('begin',s.action);return true
 }
 function perform(a){
   const {trick,amount,evolved}=a.pet;
   if(trick==='fetch'){
     s.tonics+=amount;
     emit('status',{target:a.caller,label:'+'+amount+(amount===1?' tonic':' tonics')})
   }else if(trick==='pounce'||trick==='blaze'){
     for(const e of enemies)if(e.hp&&(trick==='blaze'||e.i===a.foe)){
       harmEnemy(e,amount,a.caller,true);
       if(trick==='pounce'&&evolved)expose(e,2)
     }
     s.freeze=.071
   }else for(const p of team)if(p.hp){
     if(trick==='rescue')repair(p,Math.round(p.max*amount/100));
     if(trick==='ward'){
       p.ward=amount;
       emit('status',{target:p.i,label:'Ward +'+amount})
     }
     if(trick==='haste'&&p.time<1){
       p.time=Math.min(1,p.time+amount/100);
       if(p.time===1)s.ready.push(p.i);
       emit('status',{target:p.i,label:p.time===1?'Ready':'Haste'})
     }
   }
 }
