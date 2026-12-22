 function companionImage(pet,x,y,w){
   const face=im[pet.art+'Face'],atlas=im[pet.art];
   c.save();
   if(face){
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     c.drawImage(face,x,y,w,w)
   }else if(atlas)c.drawImage(atlas,0,96,96,96,x,y,w,w);
   c.restore()
 }
 function summonPicker({s,summon}){
   const {index,foe,blocked}=summon,pet=s.pets[index];
   const start=235-35*(s.pets.length-1);
   for(const [i,p] of s.pets.entries()){
     const x=start+70*i,on=i===index;
     if(on)select(x-33,395,66,68);
     else plate(x-32,396,64,66,.75);
     companionImage(p,x-31,398,62);
     if(p.evolved)star(x+24,403,5,gold)
   }
   const name=pet.name+'   ·   '+pet.label;
   words(name,33,469,gold);
   const rank=pet.evolved?'Evolved':'Rank '+pet.rank;
   words(rank,437,469,aqua,1,'right');
   const detail=blocked||(pet.trick==='pounce'&&s.enemies.length>1?
     pet.amount+' damage to '+s.enemies[foe].name+(pet.evolved?' and expose.':'.'):pet.effect);
   centered(detail,235,494,blocked?red:cream,Math.min(1,405/width(detail)))
 }
 function summonCard({s}){
   const {pet}=s;
   companionImage(pet,21,378,124);
   centered(pet.name,83,501,gold,Math.min(1,120/width(pet.name)));
   centered(pet.label,295,408,pet.evolved?aqua:gold,1.15,2);
   box(154,437,280,1,'#ad8b57a9');
   let row='',y=451;
   for(const word of pet.effect.split(' ')){
     if(row&&width(row+' '+word)>264){words(row,157,y,cream);row='';y+=21}
     row+=(row?' ':'')+word
   }
   words(row,157,y,cream)
 }
