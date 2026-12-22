
// Small sheets drawn at one source pixel per row cell. Brass rims, amber
// glass and enamel shadows are shared so the moving pieces read at 2–5x.
const pigments={
 k:'#0c091e',v:'#231633',u:'#362646',w:'#504768',y:'#897f90',z:'#c9bdac',
 h:'#4f2230',i:'#893529',j:'#be522a',l:'#ed8444',m:'#ffa948',n:'#ffda72',p:'#fff4bf',
 d:'#483348',a:'#91514c',b:'#ba7954',c:'#dba664',e:'#f3d292',f:'#ffefb8',g:'#fff9df',
 q:'#143047',r:'#10515b',s:'#168b8f',t:'#51d6ba',x:'#a6ffe7',
 A:'#510e34',B:'#971835',C:'#da2934',D:'#ff5c3a',E:'#ff9c59',F:'#ffe249',G:'#fff8be',
 L:'#c2ecff',M:'#6fbae5',N:'#41679e',O:'#353765',
 U:'#273835',V:'#398445',W:'#93c13e',X:'#d7e467'
};
const grids={
 lamp:`
kkkkk
knllk
kikkhk
kmhkhmk
kikhihk
kijkhjk
knjjik
kkkkkkkk
kknpnlmlikk
knmmmjijllmjk
kkmmljiihhiijkk
kkmmjinnmlhhiijjkk
knnmljilnnljiihhiijk
kpmnnnmmmllljjjjjjlik
kkkkkkkkkkkkkkkkkkkkk
kmlkkkkkkhkkhkkkkjlk
kmmkmkkBBBBBBkkjkihk
kllkmkBBCCCCBBklkihk
kmikmkBCCCCDCBkmkihk
kilklkBCCCDDCBkmkjhk
kmikikBCCDDECBlikjhk
kniljkBCCDEDCBijkihk
kmjlmkBCDEEDDBijkihk
kjkmnkBDDEFECCijlihk
kikmlkBEEFGEDDjkmlhk
khkilkBEFGGFEEjkmllk
khkjjkBEFGGFEEkkmlik
kkkiikBEEFFEEEkkijkk
kmnlijkBEEEEEDjjik
kikklhkkkkkkhijkik
kplmnnnnnnllllllmjlik
kmmjiijjnmljhhiiiijik
kkkjllmmllmllljjikkk
kkkkjijljjiihkkkk
hkkkkhhhkkkh
kmmmmkjik
kniijk
klijk
kkk`,
 chain:`
.kkk.
kmlik
kmkhk
klkhk
.kik.
kmhik
kiihk
.kkk.`,
 bud:`
...kk...
..kpjk..
.kpnnjk.
kpnmmlih
knmlliih
.kmlih..
..kih...
...kk...`,
 flag:`
kk
knkkk
kmpDEkk
klECCCDkk
kjBCCCCBDkk
kjBCDDCCCBBk
kiBDkkCCBBk
kikk..kkkk
kik
kik
klk
kjk
kik
kkk`,
 boat:`
.......kk.............
......kmlk............
.....kpknk............
....kpcknk............
...kpcfkmfgk..........
..kpffckmfffk.........
..kffgckmffcck........
.kffffekjffffck.......
kpeeeckkmkecckk.......
.kkkkk.kmkkhhi....kkk.
.kmkkk.knljnik...kmlk.
.kijkkkkkkkhhkkkkimk..
.kknmmnnnnnnnnnnllkk..
..khhlhhlhhahhhjjik...
...kjlmjlmjlmljiik....
....kiiijiiiiiihk.....
.srtskkkkkkkkkkktsr...
rrxttsrrrrrrxsrrrsrrtt`,
 stone:`
.......kkkkk......
......kyzwywk.....
.....kzyyywwukk...
....kzywzywuuvk...
..kkzyuywwwuvkk...
.kyykkwywwkvuuwk..
kyzywwkkuvkywuuk..
kywuuwkkvkywwuuvk.
kuvkkkvkkuvvkvvkk.
kvkwwukwwvvkvkkk..
.kkkukkkuvkkkk....
...kkkkkkkk.......`,
 wave:`
...sssss............
.ssxtxttss..........
stxxxsstttss......ss
tstssrrssttssttssttt
rsrrrssrsrrssttsssss
.rrrrrr..qqqrrsrrr..`,
 bell:`
kkkk
kmnik
knkihk
kmkhhk
kkjjkk
kkkkkkkk
kpllmmmjik
kkimnljjihhkk
kmlpkknnkkhjik
kmkmnppnllihkik
kkjlnnnmljjhliikk
knknmnknllklijhjk
knpmnjmmlljjjhijk
kmlnnnnnnmmmmmljk
kilnplnllijiiiiik
kmmpmnlllljjjiijk
kmnpmmlllmmjjiiik
kmnnnmlllljjiihhk
klpnmmnljjjiiihhk
kmpnmnmljjiihihhik
kppnmmlllnihiihhhjk
kpnmmlljjljjjjjjiiihk
khhhhhhhjhhhihhiihhjjhk
knpppnnnnmmmmmmnnnnnmjjjk
kmnnmmlllllljjmmmmljljihk
kkkjjiiiihhhhhhhiiiiihkkk
kkkkkkkkkkkkkkkkkkkkkkk
khlllik
kplihk
kkkk`,
 hook:`
.kkkkk....
kmnnlik...
knmljjk...
knlljjk...
kkihhik...
..kjik....
..klk.....
..kk...kk.
..kk..kmk.
..kjkkmmk.
..kljjik..
...kkkk...`,
 weight:`
kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
kkcceffccccbbbceccbbbbbbccccccbbbaaaaakk
kcfggggggeeececeeeeffffffffeeeeeeeeeeebcak
kfecfffggccaaabceggggggggeeeecbaacffcccbak
kcccfgggcaakkkabeefgggeeeeceekkkabcecbbaak
kcbceeeecbbaabbbceeeceecceecbaaabccecbbaak
kbbcceeccbcabbbbcceeceeccbcaabaaaacbbbaadk
kaaaaabaaaaaaaabbbbbbbaaaaaaaaaaaaadddaakk
kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk`,
 letter:`
kkkkkkkkkkkkkkkkkkkkk
keggggggggggggggggggek
kcfgfffffffffffffffcck
kfcfffffffffffffffacfk
kfgacfgggggggggfcagfek
kggfcacfffffffcaefffek
kggffecaefgfeaceffffek
kffefffcahhhaecfeeffek
kffffeckCDCDBkceffffek
kffecackECECBkcaceffek
kceacfgkDDCBBkffgcaeek
kcceffgfkBBBkfgfffecak
kaecefeffkkkffffeecbak
kbbbbbccccccccccccbbbk
kkkkkkkkkkkkkkkkkkkkkk`,
 home:`
.......kk.........
......kDEk..kk....
.....kDCBCk.klk...
....kEDCCBBklmk...
...kEDCCBADBklk...
..kDDBBCBCBCBkk...
.kDDCBCCBBCBBABk..
kDCCDCCCBABCCBAAk.
kBkkmfffffnnnkkBk.
..kebccbabeffek...
..kckkkhakkkcek...
..kckpmkakhikbk...
..kcknmkakjikak...
..kbkhhkakjnkak...
..kbcccbakhhkak...
..kkkkkkkkkkkkk...`,
 post:`
....kkkkkkkkk...
...kDDEDCCCCCk..
..kDECCBCCCCCck.
..kCAAAAABBBBbk.
..kDBBBABAAAAak.
..kCggfffeeccck.
..kDBBBBAAAAAak.
..kCDDCBABCCCbk.
..kCBCBAABCBCbk.
..kBBBBBABCCBak.
..kBBBBBABBBBak.
..kkkkkkkkkkkkk.
......kcbak.....
......kcaak.....
......kbaak.....
......kaadk.....
....kkkddakkk...
....kkkkkkkkk...`,
 grate:`
kkk..kkkkkkkkkkk..kkkk
ktxkkrstttttttrrkktttk
krrssrrrrqqqqqrsrrrrrk
krssqkkkkkkkkkkqsrrrqk
krqkqwyzzywwuwkqqkrrqk
krqqkwukkwwkukwkkqqrqk
krqkwkktxttskkwkkwkrqk
krqkkyrststrrykkwukrqk
krqkwwykkkkkywwkvqkrqk
krqqqwyzzwuywwvkkqqrqk
krrqqkvuuuuuvvkkqqrsqk
krrsssssssssssssrrrqk
kkkkkkkkkkkkkkkkkkkkk`,
 reel:`
....kkkkkkkk....
..kkfccccccakk..
.kfeeaabbcccbak.
.kfcbccffeeebak.
kcccfbcccccecbak
kcecbckkjcabecak
kebcckkmnikbecak
kcebaklnnjkacbak
kcbaabkijkaecbak
kaaabbkkkkcebbak
.kbaccbeeeeccbk.
.kabbbcaaabbak..
..kkbaaaaaakk...
....kkkkkkkk....`,
 leaf:`
...........kkkkkkkk...
..........kXXWXXWWVkk.
.........kXWWXWWWVUVk.
..kkk...kXXWXXWVVUUk..
.kXXWkk.kWWVXVVVVUk...
.kWXWWVkkWVUVVVUUk....
.kVWXWVUkVUVWUUkk.....
..kVVWVVkVUkkkk.......
...kVVWUVUk...........
....kkkWWk............
.......kVk............
.......kVk............
......kVVk............
....kkVVUkkk..........
..kkWVVUUVVVkk........
..kkkkkkkkkkkk........`,
 sun:`
........p........
...m...pnp...m...
....mm.mnm.mm....
....mnmmnmmnm....
...mlnnpppnnlm...
..lmnpggggggnml..
...mnpgfgfffpm...
.pnmnggfffffgnmnp
npnmnpgfffpggnmnnp
.mpmmnpggfggpnmmp
...lmnnpgggpnnm...
..lmmmnppppnmmmll.
....lmmnnnnmml....
...mmnmmnmmnmm....
...mm..mpm..mm....
..m.....n.....m...
........p.........`,
 carriage:`
kkkkkkkkkkkkkkkkkkkkkkkk
kyzzzzyyyyyyyyyyyyyyywuk
kkkkkkkkkkkkkkkkkkkkkkkkkk
kcccffggggggggggfffcbbbbk
kjikikkkkkkkkkkkkkikiijk
kjnkmkhhhhhhhhhhhkmkhmnk
kjnkmkhhhhhhhhhhhkmkhmnk
kmmkjkhhhhhhhhhhhkjkhllk
kjikikhhhhhhhhhhhkikhiik
kmmmmkkkkkkkkkkkkkmmmmlk
kijkiijjjjjjjjjjjjiikijk
klllmmmmlllllllllmllliik
kkihhihiiihhhhhhhhhhhikk
kkkkkkkkkkkkkkkkkkkkkkkkkk
kyyyk.kyykwwwwwkyyk.kyyyk
kzyyk.kzykwuuuwkyzk.kyzyk
kwukk.kkukkkkkkkukk.kkuwk
kkk...kkk......kkk...kkk`,
 mirror:`
..kkkkkkkkkkkkkkkk..
.kmnppnnnmmmmmljjik.
kmnmmllljiihhilnmjik
kmllkkkkkkkkkkkklihk
kmlkxtstxxtsttttkjhk
klkxtstxxtsttttttkik
kiktttxxtstttttttkik
knktstxtstttttttskik
kmkstxtstttttttsrkik
klktttstttttttssrkik
kjkssttttttttssrrkik
kjktttttttttssrrrkik
kjkttttttttssrrrqkik
kjktttttttssrrrqrkik
kjkttttttssrrrrqqkik
kjiktttssssrrrqqkijk
klmmkkkkkkkkkkkkmjjk
knmmlllllllljjjjjijk
.kjljjjjjjjiiiiihhk.
..kkkkkkkkkkkkkkkk..`,
 pin:`
kkkkkk
kmnmmllk
kmpnnmmllk
knljkiijjik
knlkiikhjjk
knlkkihjijk
kmjiihhiiik
kliijjlhjk
kjiihhhk
kkkkkk`,
 pointer:`
....kk....
...knpk...
..knppmk..
.knpnnmmk.
knpmjmlmik
kmjikkijik
kikk..kkik
kk......kk`
};
const cache=new Map();
function stamp(name,pal){
 const id=name+(pal||'');
 if(cache.has(id))return cache.get(id);
 const rows=grids[name].trim().split(/\s+/);
 const tile=document.createElement('canvas');
 tile.width=max(...rows.map(r=>r.length));tile.height=rows.length;
 const ctx=tile.getContext('2d'),sub=pal?{
  dark:['v','u','w','u','w','y','z'],
  cyan:['q','r','s','s','t','x','g'],
  brass:['h','i','j','l','m','n','p'],
  flame:['A','B','C','D','E','F','G']
 }[pal]:null;
 for(const [y,row] of rows.entries()){
   const dx=floor((tile.width-row.length)/2);
   for(let x=0;x<row.length;x++){
     let q=row[x];if(q==='.')continue;
     if(sub){
       const i=(name==='lamp'?'ABCDEFG':name==='weight'?'dabcefg':'hijlmnp').indexOf(q);
       if(i>=0)q=sub[i]
     }
     if(!pigments[q])throw Error(name+' ink '+q);
     ctx.fillStyle=pigments[q];ctx.fillRect(x+dx,y,1,1)
   }
 }
 cache.set(id,tile);return tile
}


function makePainter(api,def,backdrop){
 const {c,im}=api;
 const {ink,paper,gold,mint,gradient,sweep,type,banner,keys,headline}=MenuInk(c,im);
 const red='#ff9974',dim='#c4b7ce',dark='#0a0b20';
 let v,i,t,m,good;
 const text=(s,x,y,col=paper,maxW=189,space=1)=>type(String(s),x,y,col,.5,maxW,space);
 const label=(s,x,y,size=28,col=paper,maxW=177)=>banner(String(s),x,y,size,col,maxW,.5);
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))};
 const stroke=(pts,col,w,dash=[])=>{
   c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;
   c.setLineDash(dash);c.beginPath();
   for(const [j,[x,y]] of pts.entries())j?c.lineTo(R(x),R(y)):c.moveTo(R(x),R(y));
   c.stroke();c.setLineDash([])
 };
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(R(x),R(y),r,0,PI*2);c.fill()};
 const halo=(x,y,r,col='#ffb348')=>{
   const g=c.createRadialGradient(x,y,1,x,y,r);
   g.addColorStop(0,col+'cf');g.addColorStop(.47,col+'4a');g.addColorStop(1,col+'00');
   rect(x-r,y-r,r*2,r*2,g)
 };
 const put=(id,x,y,w,pal,h,angle=0)=>{
   const img=stamp(id,pal);h??=R(w*img.height/img.width);
   c.save();c.translate(R(x),R(y));if(angle)c.rotate(angle);
   c.drawImage(img,-R(w/2),-R(h/2),R(w),R(h));c.restore()
 };
 const chain=(x,a,b)=>{
   c.save();c.beginPath();c.rect(x-10,a,20,b-a);c.clip();
   for(let k=a;k<=b;k+=13)put('chain',x,k,10);
   c.restore()
 };
 const cursor=(x,y)=>put('pointer',x,y+sin(5*t)*3,32,'cyan');
 const bar=(x,y,w,h)=>{
   rect(x-3,y-3,w+6,h+6,ink);
   gradient(x,y,w,h,[[0,'#b05b36'],[.15,'#ffca63'],[.37,'#8b4930'],[.54,'#542336'],[.8,'#2c192d'],[1,'#9b4e2d']]);
   for(const d of [7,w-7])put('pin',x+d,y+h/2,10)
 };
 const cable=(pts,lit=true)=>{
   stroke(pts,ink,12);stroke(pts,lit?'#80522f':'#433248',8);
   stroke(pts,lit?'#dea659':'#706378',5);
   stroke(pts,lit?'#ffed8e':'#91829d',3,[8,6])
 };
 const water=(x,y,w,h)=>{
   gradient(x,y,w,h,[[0,'#133853'],[.37,'#144660'],[.73,'#123146'],[1,'#0e192a']]);
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   for(let r=0;r<h;r+=31){
     c.globalAlpha=r===0?.94:.22;
     for(let k=-2;k<w/58+3;k++)put('wave',x+(k*58)+(r*17)%58+(t*13)%58,y+r+6,60,null,r?10:18)
   }
   c.restore()
 };
 function lamps(){
   const pos=v.map((_,j)=>[146+j*167,[256,279,246,279,256][j]]);
   for(let j=1;j<5;j++){
     const [x,y]=pos[j-1],[a,b]=pos[j];
     cable([[x,y],[x+34,y+41],[a-34,b+41],[a,b]],v[j-1]&&v[j])
   }
   bar(70,146,820,12);
   pos.forEach(([x,y],j)=>{
     y+=sin(t*2+j)*2+(i===j?4*m:0);
     chain(x,157,y-62);
     if(v[j])halo(x,y+19,115+sin(4*t+j)*6);
     put('lamp',x,y,93,v[j]?'brass':'dark');
     text(roman[j],x,366,i===j?gold:paper);
     if(i===j)cursor(x,403)
   })
 }
 function arches(){
   const level=tides[v[1]],surface=360-level*19;
   water(34,surface,892,395-surface);
   for(const [j,n] of depth.entries()){
     const x=208+j*149,y=360-n*19;
     const on=v[0]===j;
     for(const side of [-1,1]){
       const a=x+side*49;
       rect(a-8,213,16,167,'#170e23');
       for(let k=0;k<11;k++){
         rect(a-6,212+k*15,12,13,'#573849');
         rect(a-5,212+k*15,4,12,'#a96c53')
       }
       rect(a-13,y-2,26,5,gold);
       rect(a-11,y+3,22,3,ink)
     }
     if(on)halo(x,209,67,'#ff9944');
     bar(x-61,194,122,17);
     put('pin',x,194,46,v[0]>j?'cyan':on?'brass':'dark');
     label(n,x,203,25,v[0]>j?mint:paper,28);
     if(on)put('pointer',x,150,31,'cyan',24,PI);
     if(on&&level===n)halo(x,y,63,'#75edd6');
     stroke([[x-33,y],[x+33,y]],level===n?mint:gold,3,[8,5])
   }
   const x=v[0]===5?895:74+v[0]*149;
   halo(x,surface-35,77,'#60e6e4');put('boat',x,surface-32+sin(3*t)*2,87);
   text('TIDE',74,156,mint);label(level,74,210,32)
 }
 function bells(){
   text('SCORE',256,155,gold,103,2);text(line(score.slice().reverse()),480,155,paper,345,4);
   for(let j=0;j<4;j++){
     const x=207+j*182,y=274,a=(22-j*3);
     chain(x,196,y-a*2);
     put('pin',x,194,22);
     if(i===j)halo(x,y,99);
     const swing=i===j?sin(m*9)*m*.2:0;
     put('bell',x,y,119-j*12,i===j?'brass':'cyan',null,swing);
     label(j+1,x,377,27,i===j?gold:paper);
     if(i===j)cursor(x,400)
   }
 }
 function crane(){
   const px=n=>202+n*278;
   bar(59,140,842,15);bar(57,367,846,14);
   function ring(n,x,y){
     const w=84+48*n;
     put('weight',x,y,w,['','cyan','brass','flame'][n],34);
     text(n,x,y-8,paper,27)
   }
   for(let j=0;j<3;j++){
     const x=px(j);
     c.save();c.translate(x-1,305);c.rotate(PI/2);bar(-61,-7,121,17);c.restore();
     v[j].forEach((n,k)=>ring(n,x,350-32*k));
     if(i===j){
       halo(x,191,76);chain(x,149,186);put('hook',x,193,41);
       if(v[3])ring(v[3],x,227)
     }
     text(['Port','Center','Starboard'][j],x,391,j===i?mint:j===2?gold:paper)
   }
 }
 function slip(x,y,w,h){
   rect(x-w/2+5,y-h/2+6,w,h,'#090719ae');
   rect(x-w/2-2,y-h/2-2,w+4,h+4,ink);
   gradient(x-w/2,y-h/2,w,h,[[0,'#ffefc7'],[.07,'#ffdeaa'],[.56,'#f6cd8e'],[1,'#ba7b58']]);
   for(const side of [-1,1]){
     const a=x+side*(w/2-7);
     rect(a,y-h/2,2,h,'#a05742');
     for(const b of [-1,1])put('bud',a,y+b*(h/2-8),13)
   }
 }
 function sorter(){
   const px=j=>148+166*j;
   for(let j=0;j<5;j++){
     const n=v[j],x=px(j),pick=i===j||i+1===j,y=275-(pick?9:0);
     if(pick)halo(x,273,113,'#ffaf35');
     c.save();c.translate(x,y);c.rotate((pick?-1:1)*(j%2?.018:-.023));
     slip(0,0,140,161);
     put('letter',0,-37,65);
     text(files[n],0,6,ink,109);
     text(n<2?'PM':'AM',0,35,ink);
     c.restore();
     if(pick)cursor(x,379)
   }
   const a=px(i);
   stroke([[a,399],[a+166,399]],mint,3);
   put('pin',a+83,399,24,'cyan')
 }
 function cog(x,y,theta,pal){
   const tones=pal==='cyan'?['#144052',mint,'#358e8c','#1b5264']:['#682c2b',gold,'#c47538','#873c28'];
   c.save();c.translate(x,y);c.rotate(theta);
   for(let a=0;a<12;a++){
     c.rotate(PI/6);rect(-10,-57,20,18,ink);
     rect(-7,-55,14,16,tones[2]);rect(-6,-55,12,4,tones[1]);
     rect(-7,-51,4,9,tones[3])
   }
   for(const [r,col] of [[49,ink],[46,tones[1]],[43,tones[2]],[39,tones[3]],[36,tones[0]],[33,ink]])circle(0,0,r,col);
   for(let a=0;a<6;a++){
     c.rotate(PI/3);rect(-5,-36,10,34,tones[3]);rect(-3,-36,5,34,tones[2]);rect(-3,-36,2,34,tones[1]);
     put('pin',0,-41,8,pal)
   }
   put('pin',0,0,39,pal);c.restore()
 }
 function belts(){
   const x0=153;
   for(let j=0;j<4;j++){
     const x=x0+j*218,a=x+(v[j]?26:-26);
     if(j<3)for(const d of [-1,1]){
        stroke([[x,257+d*37],[x+218,257+d*37]],ink,11);
        stroke([[x,257+d*37],[x+218,257+d*37]],'#bd7854',5);
        c.lineDashOffset=R(d*t*23);stroke([[x,257+d*37],[x+218,257+d*37]],'#ffdb93',2,[7,13]);c.lineDashOffset=0
     }
     if(i===j)halo(x,257,98);
     cog(x,257,t*.36*(j%2?-1:1),i===j?'brass':'cyan');
     for(const side of [-1,1]){
       const b=x+side*26;
       put('pin',b,159,22,side===(v[j]?1:-1)?'brass':'dark')
     }
     cable([[a,159],[a,193],[x,210]],true);
     const name=(j>1?'Divide by ':'Times ')+(v[j]?j%2?3:2:1);
     label(name,x,358,27,i===j?gold:paper);
     if(i===j)cursor(x,390)
   }
 }


 function postRoute(){
   const coords=p=>[176+152*(p%5),186+90*floor(p/5)];
   for(let j=0;j<15;j++){
     if(path[floor(j/5)][j%5]!=='.')continue;
     for(const key of ['S','D']){
       const n=step(path,key,j);
       if(j===n)continue;
       if(n===j+1)bar(coords(j)[0],coords(j)[1]-4,152,10);
       else cable([coords(j),coords(n)])
     }
   }
   if(v.length>1){
     stroke(v.map(coords),dark,10);stroke(v.map(coords),mint,5,[9,3])
   }
   for(let j=0;j<15;j++){
     if(path[floor(j/5)][j%5]==='#')continue;
     const [x,y]=coords(j);
     if(j===v.at(-1)){
       halo(x,y,66,'#75ffe1');
       if(im.pipField)c.drawImage(im.pipField,0,0,96,96,x-47,y-57,94,94);
       else put('letter',x,y,55)
     }else if(j===4){halo(x,y,66);put('post',x,y,59)}
     else if(v.includes(j))put(j===0?'pin':'letter',x,y,43,'cyan');
     else put('home',x,y,65)
   }
 }
 function lock(grid,cx,w,boat,goal,reel,flip){
   const width=grid[0].length,h=grid.length===4?60:70,x0=cx-w*(width-1)/2,y0=184;
   const pos=j=>[x0+j%width*w,y0+floor(j/width)*h];
   const x=cx-width*w/2,y=y0-h/2,r=w*width;
   rect(x-3,y-4,r+6,h*4+8,ink);
   water(x,y,r,h*4);
   for(let j=1;j<width;j++)rect(x+j*w-1,y,2,4*h,'#070c249e');
   for(let j=1;j<4;j++)rect(x,y+h*j-1,r,2,'#060d268c');
   for(let j=0;j<4*width;j++){
     const [a,b]=pos(j);
     if(grid[floor(j/width)][j%width]==='#'){
       put('stone',a+5,b-2,66);put('stone',a-19,b+10,40)
     }
     if(j===goal){
       halo(a,b,59);
       put('grate',a,b,64);
       for(const d of [-1,1])put('bud',a+d*34,b,15);
       if(boat!==goal&&reel!==goal)put('flag',a-7,b,39,null,48)
     }
     if(j===boat){
       halo(a,b,46,'#65ffee');
       c.save();c.translate(a,b+sin(t*3)*2);if(flip)c.scale(-1,1);
       put('boat',0,0,61);c.restore()
     }
     if(j===reel){halo(a,b,44);put('reel',a,b,48)}
   }
   bar(x,y-7,r,10);bar(x,y+4*h-2,r,10)
 }
 function mirrors(){
   const pts=reflections(v);
   halo(102,348,104);put('sun',102,348,67);
   const points=[[283,348],[283,184],[660,184],[660,348]];
   const lit=pts.length-2;
   if(good)halo(842,348,85,'#87db63');
   put('leaf',842,348,84);
   c.lineDashOffset=R(-t*40);
   stroke(pts,'#f4761f66',19);
   stroke(pts,'#ffcf4e',7);
   stroke(pts,'#fffede',4,[16,7]);
   c.lineDashOffset=0;
   points.forEach(([x,y],j)=>{
     if(i===j)halo(x,y,78);
     put('mirror',x,y,72);
     const d=v[j]?1:-1,line=[[x-22,y+d*22],[x+22,y-d*22]];
     stroke(line,ink,13);stroke(line,j<lit?gold:paper,7);
     label(roman[j],x+(j===1||j===0?66:-66),y+7,22,i===j?gold:paper,40);
     if(i===j)cursor(x,y+52)
   })
 }
 function waves(){
   const first=250,limit=875,dx=(limit-first)/7;
   for(let j=0;j<2;j++){
     const base=265+130*j,on=i===j;
     if(on)halo(134,base-52,83,'#2fb8c1');
     put('reel',133,base-56,72,null,null,(v[j]+m*.3)*PI/4);
     text(j?'Lower':'Upper',132,base-12,on?mint:paper);
     const pts=trace[j].map((_,k)=>[first+k*dx,base-16*trace[j][mod(k-v[j],8)]]);
     for(let k=0;k<8;k++){
       const [x,y]=pts[k],mark=base-16*trace[j][k];
       rect(x-10,base-88,20,90,'#150e28cd');
       rect(x-5,y,10,base-y,'#167982');
       rect(x-5,y,2,base-y,'#6ffaff');
       rect(x-28,mark-3,56,5,gold);
       for(let r=0;r<4;r++)rect(x+13,base-(r+1)*16,7,2,'#c1d3e562')
     }
     stroke(pts,ink,7);stroke(pts,mint,3);
     for(const [x,y] of pts)put('pin',x,y,23,on?'cyan':'dark');
     bar(first-40,base+1,limit-first+80,10)
   }
 }
 function coaches(){
   function track(a,b,y){
     for(let x=a;x<b;x+=21)rect(x-4,y-7,11,27,'#6b3b33');
     for(let x of [0,11]){rect(a,y+x,b-a,6,ink);rect(a,y+x,b-a,2,'#e4dccd')}
   }
   const train=(j,x,y)=>{
     const a=j===v[2].length+1;
     if(a)halo(x,y,65,'#5fcbae');
     put('carriage',x,y,79,a?'cyan':'brass');
     text(j,x,y-13)
   };
   track(56,905,355);track(384,577,218);
   cable([[577,224],[675,361],[800,361]],false);
   cable([[384,224],[286,361]],false);
   put('pin',286,360,21);put('pin',675,360,21);
   text('Siding',479,139,gold);text('Arriving',188,250,paper);text('Leaving',777,250,paper);
   v[1].forEach((n,j)=>train(n,429+j*95,192));
   v[0].forEach((n,j)=>train(n,430-j*83,329));
   v[2].forEach((n,j)=>train(n,855-j*83,329));
   if(v[0].length)cursor(430,398);
   if(v[1].length)cursor(429+(v[1].length-1)*95,250);
   text('Next',133,391,gold);label(v[2].length+1,192,410,25,mint);
   if(good)put('flag',901,329,42)
 }
 function proofs(){
   const margin=164,w=158,top=190;
   const matches=fits(v),edge=(a,x,y,dir,col)=>{
     for(let j=0;j<6;j++){
       const n=mod(j-a,6),d=n===0?22:n===2?14:5;
       rect(x-(dir===-1?d:0),y+j*18,d,14,ink);
       rect(x-(dir===-1?d-2:1),y+j*18+2,d-1,10,col)
     }
   };
   for(let j=0;j<4;j++){
     const a=margin+j*w+w/2,choice=v[j];
     if(i===j)halo(a,268,125);
     slip(a+5,272,w-24,176);slip(a,266,w-24,176);
     const [l,r]=edges[j][choice];
     text(roman[j],a,top+4,ink);
     for(let line=0;line<4;line++)rect(a-30,top+35+line*9,line%2?52:60,3,'#8d644a9c');
     put('letter',a,top+94,54);
     text((choice+1)+' / 3',a,top+131,ink);
     edge(l,a-w/2+13,top+15,1,matches[j]?mint:gold);
     edge(r,a+w/2-13,top+15,-1,matches[j+1]?mint:gold);
     if(i===j)cursor(a,399)
   }
   for(let j=0;j<5;j++){
     const x=margin+w*j;
     if(j===0||j===4){
       const d=j===0?-1:1;edge(j?5:0,x+13*d,top+15,d,matches[j]?mint:gold);
       chain(x+d*46,185,349)
     }
     put('pin',x,top-34,26,matches[j]?'cyan':'brass')
   }
 }
 function clocks(){
   for(let j=0;j<2;j++){
     const x=226+508*j,y=272;
     const a=v[j],hit=a===(j?360:353);
     if(hit)halo(x,y,154,'#58eed4');
     text(j?'Larkwell   6:00':'Lantern Bay   5:53',x,143,gold,259);
     for(const [r,col]of [[102,ink],[99,'#874834'],[96,gold],[93,'#a56835'],[89,'#372240'],[86,'#090b27']])circle(x,y,r,col);
     for(let k=0;k<60;k++){
       const ang=k*PI/30,p=r=>[x+sin(ang)*r,y-cos(ang)*r];
       stroke([p(k%5?78:70),p(83)],k%5?dim:gold,k%5?2:4);
       if(!(k%5))put('pin',...p(94),11);
       if(!(k%15))text(k/5||12,...p(56).map((n,q)=>n-q*7),paper,35)
     }
     for(const [angle,rad]of [[a*PI/360,39],[a*PI/30,67]]){
       const p=r=>[x+sin(angle)*r,y-cos(angle)*r];
       stroke([p(-13),p(rad)],ink,11);stroke([p(-10),p(rad)],rad===39?gold:mint,5);
       put('bud',...p(rad),12)
     }
     put('pin',x,y,22);
     label(hour(a),x,408,30,hit?mint:paper)
   }
   for(let j=0;j<2;j++){
     const y=219+j*104;
     if(i===j)halo(480,y,83);
     put('pin',480,y,64,i===j?'brass':'dark');
     label(roman[j],480,y+7,24);
     text(j?'+2    /    -1':'+1    /    +2',480,y+39,i===j?gold:paper);
     if(i===j)put('pointer',421,y,27,'cyan',22,PI/2)
   }
 }
 const paint={
   2:lamps,3:arches,4:bells,5:crane,6:sorter,7:belts,8:postRoute,
   9:()=>lock(sea,480,115,v[0],5,v[1]),10:mirrors,11:waves,
   12:coaches,13:proofs,14:()=>{lock(left,254,93,v[0],3);lock(right,706,93,v[1],0,null,true)},15:clocks
 };
 return (board,time,motion,status,warning,ready)=>{
   v=board.work;i=board.cursor;t=time;m=motion;good=ready;
   c.save();c.imageSmoothingEnabled=false;
   const bg=typeof backdrop==='function'?backdrop():backdrop;
   c.drawImage(bg||im.rootVault,0,0,960,540);
   gradient(0,0,960,540,[[0,'#080519ce'],[.2,'#100824cf'],[.5,'#07071caf'],[.8,'#0a0820ee'],[1,'#060418']]);
   sweep(1,-79,66,663,91,-.039);
   headline(def.title,37,57,508,56,-.039);
   type('CHAPTER  '+roman[def.ch-1],920,39,gold,1,238,3);
   text(def.hint,480,104,paper,896);
   paint[def.ch]();
   text(status,480,442,warning?red:mint,901);
   keys([...def.controls,['Q','Undo'],['E','Confirm'],['R','Reset'],['X','Back']],491);
   c.restore()
 }
}
})();

