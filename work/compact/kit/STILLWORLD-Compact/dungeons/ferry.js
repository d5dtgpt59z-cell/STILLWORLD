// Chain ferry at the old landing. One source pixel is one field pixel.
// The standing point is between the two middle boards, just aft of the drum.
// All moving pieces follow the field clock, including reflections and wakes.
window.GroveFerry=(()=>{
 'use strict';
 const {round:R,sin,cos}=Math;
 const inks={
   k:'#160e23',v:'#26152a',z:'#381d2a',h:'#562334',a:'#743343',b:'#914835',
   c:'#af6044',d:'#ce8357',e:'#f0a85f',f:'#ffd487',g:'#ffe6a4',u:'#faedc1',
   i:'#202238',j:'#30364f',l:'#46516a',m:'#657686',n:'#96abb0',p:'#d9e4c9',
   o:'#b86c28',s:'#e89021',t:'#ffb81f',w:'#ffe765',x:'#ffffd6',r:'#f55915',
   q:'#02495b',y:'#08898a',A:'#23b3ba',B:'#72e6d9',C:'#ccfff3'
 };
 function tile(rows){
   const a=rows.trim().split(/\s+/),pic=document.createElement('canvas');
   pic.width=Math.max(...a.map(q=>q.length));pic.height=a.length;
   const ctx=pic.getContext('2d');
   a.forEach((row,y)=>{
     for(let x=0;x<row.length;x++){
       const k=row[x];if(k==='.')continue;
       ctx.fillStyle=inks[k];ctx.fillRect(x,y,1,1)
     }
   });
   return pic
 }
 let art;
 function details(){
   if(art)return art;
   const oak=tile(`
kkkkkkkkkkkkkkkkkkkkkkkk
kaabbbahkaabbbahkbaabbak
kbccbccakccddcbhkccbcbak
kdcdccbakdeccdbhkdcdbcbk
keccdcdbkebcccdakdcbdcbk
kdbhcccbkdcbbcdakcbhccbk
kdcecccbkddcccdakdccccbk
kdcecdcbkddccdcbkecccdak
kdcccdcbkdccdcebkeddcdak
kdcccdcbkecddcdbkecccdbk
kdeccdcbkecddccbkddcccbk
kdcccddbkebcdccbkddbdcbk
kcdccddbkdbcdcdbkdcabdbk
kcdccdcbkcccdccbkdcacdbk
kdcccdcbkccccdcbkdcdbcbk
kdcbdccbkcccdccbkeddccbk
kdcbdccbkccddddbkddcccbk
kecacdcbkdcbdddbkdcdccbk
kecacdcbkdcbdcdbkdcdccbk
kecccdbbkdcbdcbakdcdccbk
kecdecbbkdcadcbbkecdddbk
kdcdeccbkdcbdccbkecdddbk
kdccdcdckdcddccbkddcdcbk
kdccdcdbkdcddccbkdcbdcbk
kdccdddbkecdcccbkdcbdcbk
kdcbdcdbkeddbddakdcccdbk
kdccdcdbkddbbcdakdccdcbk
kecddccbkddcccdakdcddcbk
kecdbcdbkddcdddbkdcbcdck
kecdbcdbkecdcddbkecbdbak
kdcccddbkecdccdbkecbdcbk
kdcddccbkecbccdbkecbcdck
kdcdbccbkecbccdbkecbcdck
kdcbdccbkecbccdbkdcbcdak
kdcccddbkddcccdckdcccdak
kccddccbkccccccbkddcccbk
kbcccbbakccbccbbkbbccbak
kbabhbaakabbacbakabbbbah
kahaaaaakhaahaahkaahaaak
khhzzhhhkzzhhzhhkzvhzhhk`);
   const timber=tile(`
kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
beefefeeeeeeeeddcddeeeffddccdeeb
hddcddcbbbccdddddddcbbdbccccccbh
zcbbabccccccbbbbaaabbbccccaaabhz
vbaaaabbaahhhaaaaaaaaahhahahhhvv
kzhhhhhhzhhzhzhhhzhhzhhzzzvhzvkk
kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk`);
   const rail=tile(`
...kkkkkk..
..knmmmllk.
.kpmllllik.
.kmlijjjik.
.kmipnjjik.
.kljmljjik.
.kljijjjik.
.kljijjjik.
.kmjpmljik.
.kljmljjik.
.kljijjjik.
.kljjijjik.
.kljpnljik.
.kljmmljik.
.kljjijjik.
.kljjijjik.
.kljpmljik.
.kljjjjjik.
.kljijjjik.
.kljijjjik.
.kljpnljik.
.kljmmljik.
.kljjijjik.
.kljjijjik.
.kljijjjik.
.kljpnljik.
.kljmmljik.
.kljjijjik.
.kljjjjjik.
.kljpnljik.
.kljmmljik.
.kljjijjik.
.kljjijjik.
.kljjijjik.
.kljpnljik.
.kljmmljik.
.kljjijjik.
.kljjijjik.
.kljjijjik.
.kmjpmljik.
.kljmljjik.
.kljijjjik.
.kljjjjjik.
.kljjjjjik.
.kmjpmljik.
.kljmljjik.
.kljjijjik.
.kjjjjiiik.
..kkiiiik..
....kkkk...`);
   const bit=tile(`
..kkkkkkk..
.kfedeeebk.
kufeffgdcbk
kfcddcccbak
kbcbbbaahhk
kkzkkkkkvkk
knmlmlmllik
kljiijjjiik
kcdcdcccaak
kdcbcccbahk
kddbcccahhk
kegedbbccbk
kbdegeedcbk
khhbcceffck
kmljijjjiik
kljlmjjiiik
kijjjiiiivk
.kijiiiivk.
..kkkkkkk..`);
   const stay=tile(`
.egdb..............
.bgggdb............
..abbfggdc.........
....hhbdfgffedcbb..
......hhaabcfeffgec
.........zzhabceedb
............zzhahhz`);
   const drum=tile(`
.......kkkkk.......
.....kknpnnmkk.....
....knllmmlljlk....
...kjlmkiiikmljk...
..knmiefbbbdhkllk..
.kmlkedeggfebikljk.
.kniddbeemccbailjk.
knlkebmliniilbbkljk
kmmikemjcnjkmahiblk
kllihdmlpnkkmbhiljk
kllihdmljlkklcbiljk
klmihadliiilcckijk.
.kjlkhccdeedbajjjk.
.kljikhhcdcbailjk..
..kllijkhhhjlljk...
...kjjlmmlllijjk...
....kkijjjjiikk....
......kkkkkkk......`);
   const link=tile(`
..kkkkkkk..
.kppnmnmlk.
knlvkkkkmik
kmkmnpmljik
klijjjjjijk
.kiikkkljk.
..kjlljik..
...kkkkk...`);
   const brace=tile(`
kkkkk...
knmlik..
klpnlik.
klmmmlik
kljjjlik
kljjjmik
kljmpmik
kljmmlik
kjjjjjik
kijiiiik
.kkkkkk.`);
   const charm=tile(`
...kkk...
..kewsk..
.kewwtsk.
kfftwwsek
.koftook.
..kosk...
...kkk...`);
   const beam=tile(`
.....kkkkkkkkkkkkk
....knccffeedffedk
....kldcdddccccbbk
....kjkhkkkkkbddak
.....kik...kdcbbak
.....kik..kddkbcbk
.....kkk.kddkkbcbk
........kdbk.kdcbk
.......kdbk..kcccak
.......kkk...kdbbak
.............knmmik
.............kmljjk
.............kcdcbk
.............kdcbbk
.............kcbbak
.............kcbhak
.............kdbbbk
.............kcbhak
.............kcbhak
.............kmmmlk
.............kiljik
.............kbbbak
.............kchhak
.............kkkkkk`);
   const flame=tile(`
.....kik.....
....kotok....
...kstttok...
..kosotssk...
.kkkkkkkkkkk.
.kfftwwttsfk.
.ktorwtwtrok.
.ktrotxwtrsk.
.ktrowxxwtsk.
.ktwtxxxwttk.
.kswxxuxxwok.
.koewxxxwtsk.
.kdttwwwttck.
..kksssstkk..
..kfeoonnsk..
...kbsssk....
....kkkkk....
.....ksk.....
......k......`);
   const rim=tile(`
.....kkkkkkkkkkk....
...kknnnnnnpnmllkk..
..klmmlllmlmljjllik.
.kmlkiikkkkkkkkijik.
knjk...........kjjik
klikk..........kijik
kjiliikkkkkkkkijjijk
.kkjjlllllljjjjikk..
...kkkiiiiiikkkk....
......kkkkkk........`);
   const wake=tile(`
..............AAA.....y...
....BA....yyAABBBAy...ABy.
..AACBAy.ABBAAy..AA...yAA.
.yAA.yAABBAy.............A
AAy....yAy......y.........
..A..........BBBAAy.......
.........yBAAy...y........`);
   const curl=tile(`
...qqyy
..qyAAB
.yBAB..
yCC....
.ABA...
..AA...
..AAy..
.yABA..
.AAy...
.B.....
..By...
..yAA..
...Ay..
.....y.`);
   // A narrow flat-bottomed hull with iron rubbing strips and twelve
   // individually laid boards. Keep the tread clear between the bollards.
   const deck=document.createElement('canvas');
   deck.width=108;deck.height=61;
   const c=deck.getContext('2d');
   function put(pic,x,y,flip=false){
     if(!flip){c.drawImage(pic,x,y);return}
     c.save();c.translate(x+pic.width,y);c.scale(-1,1);c.drawImage(pic,0,0);c.restore()
   }
   for(const x of [6,38,70]){put(timber,x,48);put(timber,x,0)}
   for(let i=0;i<12;i++){
     const grain=[0,1,2,1,0,2,0,1,2,0,2,1][i];
     c.drawImage(oak,8*grain,0,8,40,6+i*8,5,8,40);
   }
   for(const x of [6,38,70])put(timber,x,44);
   for(const x of [16,29,71,84])put(brace,x,43,x>50);
   for(const side of [0,1]){
     const x=side?98:0;put(rail,x,4,!!side);
     put(bit,x,34);put(bit,x,0);
   }
   for(let i=0;i<3;i++){
     const x=7+i*32;
     put(stay,x,33);put(stay,x+13,33,true)
   }
   put(bit,32,38);put(bit,65,38);
   put(rim,44,45);put(charm,49,45);
   for(let i=0;i<12;i++)put(link,5+i*8,1);
   put(drum,83,3);
   art={deck,beam,flame,wake,curl};
   return art
 }
 function draw(ctx,x,y,t=0){
   const {deck,beam,flame,wake,curl}=details();
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(R(x),R(y)+R(.85*sin(t*3)));
   // The hull and its reflection meet at the black waterline.
   ctx.save();
   const opacity=ctx.globalAlpha;
   for(let r=0;r<15;r++){
     const f=sin(4*t+r*1.7),drift=R((1+r*.4)*f);
     ctx.globalAlpha=opacity*(1-r/15)*(.36+.11*f);
     ctx.drawImage(deck,0,53-3*r,108,2,-54+drift,30+r,108,1)
   }
   ctx.restore();
   for(const d of [-1,1]){
     ctx.save();ctx.scale(d,1);ctx.globalAlpha*=.72+.11*sin(3*t+d);
     ctx.drawImage(curl,49+R(sin(t*2)*2),13+R(2*cos(4*t+d)));
     ctx.drawImage(wake,20,30+R(2*sin(3*t+d)));
     ctx.globalAlpha*=.51;ctx.drawImage(wake,2+R(4*sin(2*t+d)),29);
     ctx.restore()
   }
   ctx.drawImage(deck,-54,-24);
   ctx.drawImage(beam,-55,-41);
   const u=-55+R(sin(t*2.2)),v=-35+R(sin(t*3)*.55);
   const light=ctx.createRadialGradient(u+6,v+11,1,u+6,v+11,23+sin(4*t));
   light.addColorStop(0,'#fff481fc');light.addColorStop(.32,'#ffad3da0');
   light.addColorStop(.64,'#ff6d152c');light.addColorStop(1,'#ff6d1500');
   ctx.fillStyle=light;ctx.fillRect(u-19,v-14,50,51);ctx.drawImage(flame,u,v);
   ctx.restore()
 }
 return {draw}
})();
