// Native 24-pixel overworld cels. One source pixel covers the same area
// as a roof pixel on the survey. Keep the feet on row 23 in every pose.
window.SurveySprites=function(){
 const colors={k:'211934',d:'382958',v:'62478d',l:'a386c6',b:'3454ae',a:'4596ee',i:'95efff',
  w:'fff2cd',y:'ffcc59',o:'d78128',u:'804336',s:'ffc48a',f:'db7954',n:'993d41',
  r:'ad2641',R:'ed5347',p:'ffae77',m:'ec4591',M:'ff96bb',h:'782b69',
  g:'1e4555',t:'26869b',T:'43c5c3',e:'bafbf4',j:'28806d',G:'c2f586'};
 const cache=new Map();
 function cel(id,dir,frame,alert=false){
   const key=[id,dir,frame,alert].join('/');
   if(cache.has(key))return cache.get(key);
   const a=document.createElement('canvas');a.width=a.height=24;
   const c=a.getContext('2d'),step=frame===1?1:frame===2?-1:0;
   function stamp(x,y,rows,mirror=false){
     rows.split('/').forEach((row,j)=>[...row].forEach((ch,i)=>{
       if(!colors[ch])return;
       c.fillStyle='#'+colors[ch];c.fillRect(mirror?23-x-i:x+i,y+j,1,1)
     }))
   }
   function pair(x,y,rows){stamp(x,y,rows);stamp(x,y,rows,true)}
   if(id==='venn'||id==='pip'){
     const pip=id==='pip',side=dir==='E'||dir==='W',back=dir==='N';
     if(dir==='W'){c.translate(24,0);c.scale(-1,1)}
     const y=(pip?2:0)+(step?0:1);
     for(const leg of [-1,1]){
       const up=step===leg,dx=side?(step?3:1):2;
       stamp(10+leg*dx,19-(up?1:0),side?'kkkk/kvdkk/kouuk/kukkk/kkkkk':'kkkk/kvdk/kook/kuuk/kkkk')
     }
     if(!pip&&side)stamp(0,y+11,step>0?'kkk....kkk/.kRkkkkRRk/..krRRRrk/...kkrrkk/.....kk':'......kkk/....kkRRk/..kkRRrk/kkRrrkk/krrkk/kk');
     stamp(6,y+11,side?'..kkkkkkkk/.kuoovvvdk/kuyyovvvvk/kouukdvdkok/kuyykdvksfk/kuookdbbkk/.kkkuoyok/..kbbbdkk/..kkkkkk':'...kkkkkk../..kvllvvdk./.kavvyyvdak/kibvvovvdvbk/kbdkvyyvdkbk/ksfkvoovkssk/.kkooyyuukk/..kbbdddbk/..kkkkkkkk');
     if(back)stamp(7,y+12,'..kkkkkk../.koyyyuuk./.kywwyyok./.kuuyouuk./.koyyyook./.koouuuuk./..kkkkkk');
     stamp(6,y+10,pip?'.kkkkkkkkkk./koyywwyyyook/.kooyyyuukk/..kkkkkk':'.kkkkkkkkkk./kRpRRRRRRrrk/krRRrrrroyyk/.krrrnnrukkk/..kkkkkk');
     if(!pip&&back)stamp(5,y+12,'..kRrrk/.kRRrk/.kRrkk/krRk/krk/kk');
     if(!back)stamp(6,y+5,side?'.kkkkkkkkkk/.koudfssssk/.kuufsskisk/.kdfssskssk/..kfnssssfk/...kkffffk/.....kkkk':'.kkkkkkkkkk./.kffsssssfk./kfsiksskisfk/kfsiksskisfk/.knssssssnk/..kfssssfk/...kkffkk/.....kk');
     if(pip){
       stamp(4,y, '.....kkkkkk/...kklaaavvkk/..klaaaabbbbdk/.kaabbbbbbbbdk/.kbbbbywybbbdk/.kooyyoyooyyok/..kkkdddddddkk');
       if(side)stamp(10,y+5,'..kkkkkkk/..kdvvvvdkk/.....kkkkkk');
       if(back)stamp(6,y+6,'koyyyyyyyook/kuuuouuuuuuk/.kfuouuuofk/..kkouuukk/....kkkk');
       else stamp(5,y+6,'kook/kuuk/.kk');
     }else{
       stamp(4,y-1,'.....kk...k/..kkkvlkkkvkk/.kdvllvvvvvdkk/..kvvvdvddvvvdk/kkvvdvddkddvvvkk/.kddvddkdddkddk/kkdddkddkkdkdk/.kddkkdk..kk.k/kddk..k/.kk');
       if(back)stamp(5,y+4,'kddvvddvddvvdk/.kdvddvdddvdkk/kddvdddddvdvdk/.kddvdddvdvkk/..kdkddkddk/...k.kk.kk');
       if(side)stamp(3,y+4,'..kkvvvddk/kkvdvvddk/.kdddvdkk/..kdddk/kkddvdk/.kkddkk/...kk');
     }
   }else if(id==='parasol'){
     const y=step>0?1:2;
     pair(5,15,step?'...kkk/..kgtg/.kTttk/ktgkk/kek/kk':'...kkk/..kgtg/..kTtg/.ktgkk/.kek/.kk');
     stamp(7,18,'..kkkkkk/.kthhhtk/ktkookgtk/kkkukkktk/..kk..kkk');
     pair(1,y,'........kkk/.....kkkMMm/....kMMwwwM/...kmpMyyMm/..kRMmmmmmR/.kmwyRmmwMR/.kMyomRmmRr/krmmRrRRrhh/khRrhhhhhkk/.kkkggkkkgT/..kTtkktggg/..kek.kgtkk/...k..kTgkk/......kkk');
     pair(7,y+9,alert?'..kkk/.kyyk/.kwok/..kkk':'..kkk/.kTek/.kttk/..kkk');
   }else if(id==='coffin'){
     const y=step?1:2;
     pair(2,y+8,'......kkkk/....kkjGGj/...kGjjjgg/..kjGjgghv/.khjghvvvl/kmlhvhlvhm/khvhhmhhvh/khdhmhdhdh/.kkhdhkkdd/..kddk..kk/...kk');
     pair(5,y,'.....kk/....kyo/...koyy/..kuyww/.koyyoo/kuyouuu/.kkkuyy/..koyoG/.kuyGjj/..kkggg');
     for(const leg of [-1,1]){
       stamp(9+leg*5,18+(step===leg?-1:0),'..kkk./.kvhdk/.kdddk/koyuuk/kkkkkk')
     }
     stamp(3,y+11,'..kkkkkk/.kvllhhvk/kvhvvhhddk/khhhdhhdk/kddhdddk/.kkddkk/..kkk');
     stamp(4,y+13,alert?'kwykkwyk/.kk..kk':'kykkkyk');
   }else{
     const y=step>0?0:2;
     stamp(11,y,'...kkkkkk/..ktTtggtk/.ktgkkk.ktk/.ktk....kk/kttk/kgk/kk');
     pair(0,y+4,step>0?'kk/kik/kTik/ktaik/kgbTik/ktbbaikk/.kbvbbTikkkk/.kdbbvbaaooy/..kdbbbaoyww/...kkvbaouyo/.....kkbbuoo/.......kbbba/........kkai/..........kk':'..........kk/........kkbb/.......kbaai/....kkkaabbt/..kkiaabbvby/.kittbbvaoyw/kitbbvbboyww/ktgdbvbaouyo/kk..kkbbbuoo/......kbbbba/.......kkiai/.........kkk');
     pair(7,y+(step>0?12:10),alert?'kwRk./.kk':'kTtk./.kk');
   }
   cache.set(key,a);return a
 }
 return cel
};
