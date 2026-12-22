// Hand-set pixel clusters on a 16 px lattice. Dot is air. The same folds
// carry snow, amber sunlight or red sandstone depending on their elevation.
window.WorldRelief=function(broken){
 'use strict';
 const colors=s=>s.split(' ').map(k=>'#'+k);
 const rock=colors(broken?'251735 402443 62314c 844553 ab594e d77c52 f5a756 ffc767 ffde8e ffeaab':'1e1a31 332637 50323a 6b403c 935744 b9784b e49f55 f6c76a ffe296 fff5bd');
 const snow=colors(broken?'211636 342041 523250 77445e 9d6073 c57c83 836ea5 af9cc0 ffc69c fff0c6':'16203b 22294a 353853 4c5067 6e7081 948a86 5786b9 85bce1 c9eeff fffdee');
 const mesa=colors(broken?'25172f 441930 672338 942936 b44239 db6038 fa8634 f49f3f ffc15a ffe499':'2b1a31 4e2235 712833 923337 b54432 d56037 f27e38 f5a647 fdc35b ffe07d');
 const wood=colors(broken?'19152c 30203b 442743 5e3548 87403f b5503f e77b3d ffbc54 ffdf77 c77647':'0e2029 113435 16473d 1c5a40 337042 4c9342 79b947 b3d959 ddf284 ac6f3b');
 const deep=colors(broken?'17142c 26203d 393050 54435c 7c495a 9d5659 c66d5a fc9e62 ffc576 904a40':'0d1c2b 102f37 0f4141 135451 1d6956 348661 5ea962 9dcc64 cbee85 935344');
 const caps=[colors('241630 482039 732545 a92942 cf3548 eb6246 fe9c50 ffdb8c fff3cc a56e59'),
             colors('211734 3a2250 5b2d76 7a408c 9f559c cb79bf f9a6bd ffd9b3 fff6d6 966075'),
             colors('141936 1c3055 164674 1c6990 178c9c 39beba 85eac5 fce8a6 fffadc 81716b')];
 // Each row compiles into horizontal runs once when the sheet is opened.
 function cut(s){
   const rows=s.trim().split(/\s+/),runs=[];
   rows.forEach((line,y)=>{
     for(let x=0,j;x<line.length;x=j){
       j=x+1;while(line[j]===line[x])j++;
       if(line[x]!=='.')runs.push([x,y-rows.length+1,j-x,+line[x]])
     }
   });
   return runs
 }
 const spires=[cut('.......00....... ......0980...... ......0970...... .....098760..... ....0998760..... ....0988670..... ...098897660.... ...089785620.... ..09975857620... ..08753546520... .0985343524120.. .0754543523120.. 085542435231120. 065342532121120. 0543424312132120 0532243142131110 0421242131121120 0324321210121010 .02121010101000. ..000..00..0....'),
   cut('....00.......... ...0980......... ...09780........ ..0988760....... ..09875600...... .09855871000.... .087458660980... .095435629870... 08753535288660.. 07553523267520.. 054342113642120. 053142125431120. 0421321243231110 0232121533131120 0211342321121210 .01232121001100. ..001010..00....'),
   cut('.........00..... ........0980.... .......09970.... ......0988760... ......0988560... .....098875760.. ...00987584620.. ..098878545620.. ..0875655354120. .08754435334120. .085434353231120 0854324523222110 0653325323121210 0542125313131120 0432134212131210 033124211211110. 01233211200100.. .02111010..0.... ..000..0........'),
   cut('.....000........ ....0988000..... ...098878980.... ..09987577560... ..08754585720... .0874555543620.. .0754535423520.. 085435242324120. 065334232314120. 0542342232121110 0321242131121210 021232121012100. .01211000..0.... ...00...........')];
 const buttes=[cut('...000000....... ..08878770...... ..076656580..... ..055544430..... ..043232430..... ..054333420..... .0755545450..... .0433323120..... .032213232000... .0543334467870.. 075544455454320. 043432343333320. 033132312121210. 0321321321312120 0433323455443210 021132122111210. .0010011101000.. ...0..000.0.....'),
   cut('.......00000.... ......0887870... ......0756640... ....007444320... ...0776654430... ...0654333330... ...0434232320... ...06443434320.. ..076655544440.. ..054334331320.. .0643312321320.. .04322122213220. 0755544344334310 0433223212112110 032212121211100. .01100101000.... ..00...0........'),
   cut('...000000000.... ..08778887770... .0875565556540.. .0654444444430.. .0433343433320.. .05223221212210. 076555444333320. 054343433332320. 043213212122110. 0323242232121120 043232332211110. .0111101010000.. ..000..0.0......')];
 const fir=[cut('....0.... ...070... ...0610.. ..07520.. ..06410.. .0733220. ..65431.. .0754320. .0533210. 076524210 053323110 042211010 .0009300. ...090... ...00....'),
   cut('...0... ..060.. ..7520. .06410. .75320. ..5330. .764210 .542110 0633210 0411100 .00900. ...0...'),
   cut('...0... ..070.. .07610. ..6410. .07520. 0764210 .43210. 0522110 .00900. ...0...')];
 const fungi=[cut('....0000.... ..00555600.. .0758844450. .0648843240. 075433344830 085445884320 064333882220 033222222110 .0176677710. ..00187000.. ....0870.... ....08790... ...087790... ...077990... ...00000....'),
   cut('...000... .0075500. .0588440. 065884330 083344420 043222210 .0777760. ..08700.. ...8790.. ..07790.. ...000...'),
   cut('..000.. .07540. 0688430 0432220 .07760. ..0890. ..070.. ..00...')];
 // The irregular saddle, trailing talus and two lines of saplings close
 // the spaces between neighbours. The west slopes always catch the sun.
 const shoulder=cut('...00... ..0540.. .065420. .053220. 06541320 04231210 03121210 02111110 .010000. ..0.....');
 const scree=cut('..00... .0650.. 054320. 0321220 .00000.');
 const grove=cut('....222.... ..2334332.. .233454432. 23433333332 .222112122. ...11.11...');
 const edge=[0,1,2,2,3,3,2,2,2,3,3,2,1,2,1,0];
 return function(c,x,y,kind,mask,seed){
   const n=mask&1,e=mask&2,s=mask&4,w=mask&8;
   const tree=kind==='pine',toad=kind==='cap',red=kind==='mesa',cliff=red||kind==='rock'||kind==='peak';
   const pal=tree||toad?wood:red?mesa:kind==='peak'?snow:rock;
   const pick=(seed>>>8)&3,lean=(seed>>>23)&1,rise=(seed>>>13)%3;
   const paint=(k,a,b,l=1,h=1)=>{c.fillStyle=k;c.fillRect(x+a,y+b,l,h)};
   function stamp(tile,a,b,pal,shade=0){
     for(const [u,v,l,i] of tile){
       const col=shade&&i>0?Math.max(1,i-shade):i;
       const x0=Math.max(w?-3:0,a+u),x1=Math.min(16,a+u+l);
       if(x1>x0)paint(pal[col],x0,b+v,x1-x0)
     }
   }
   // Extend each shadow under its neighbour. Gaps in a diagonal chain
   // remain open so meadows and roads can turn around the cliff's foot.
   const shadow=cliff?(broken?'#63323b':'#455536'):(broken?'#713b3c':'#446d33');
   paint(shadow,w?0:2,10,16-(w?0:2)-(e?0:1),5);
   paint(shadow,w?0:4,15,16-(w?0:4)-(e?0:3));
   if(s)paint(pal[1],w?0:3,11,16-(w?0:3)-(e?0:3),5);
   if(n)paint(pal[1],w?0:3,0,16-(w?0:3)-(e?0:3),10);
   if(w||e){
     const a=w?0:4,b=e?16:12;
     for(let i=a;i<b;i++){
       const top=n?0:6-edge[i];
       paint(pal[1],i,top,1,14-top);
       if(!n)paint(pal[0],i,top);
     }
   }
   if(cliff){
     if(w&&n)stamp(shoulder,-3,7,pal,2);
     if(e&&n)stamp(shoulder,9,7,pal,1);
     if(w)stamp(shoulder,-3,13,pal,lean);
     if(e)stamp(shoulder,10,13,pal,1);
     const variant=mask===15&&pick===1?3:pick;
     const height=s?14-rise:15-lean;
     const offset=e&&w?(seed>>>22)%5-2:0;
     stamp(red?buttes[variant%3]:spires[variant],offset,height,pal);
     if(n&&(seed>>>17)%3===1)stamp(shoulder,offset<0?8:0,14,pal);
     if(!s&&pick!==1){
       stamp(scree,lean?0:9,15,pal);
       paint(shadow,1+rise,15,1)
     }
     if(s||((seed>>>15)&1))stamp(scree,lean?2:7,15,pal,lean);
     if(!s){
       paint(pal[1],1+(seed%4),14,2);
       paint(pal[4],10+((seed>>>12)&3),14);
       paint(pal[2],6+pick,15,2)
     }
   }else if(tree||toad){
     stamp(grove,1+pick,14,wood);
     if(n||w)stamp(grove,0,9,deep);
     if(n||e)stamp(grove,6,10,deep);
     if(tree){
       if(n||e)stamp(fir[2],9,6+lean,deep);
       stamp(fir[1+lean],w?-1:0,7+rise+(pick&1),pick===2?wood:deep);
       if(w)stamp(fir[2],-3,14,deep);
       stamp(fir[pick===1?1:0],7-(pick&1)-lean,10+rise+lean,pick===2?deep:wood);
       stamp(fir[pick===0?0:1+lean],rise+1,15-lean,lean?wood:deep);
       if(s&&e)stamp(fir[2],9,15,deep)
     }else{
       if(n||w)stamp(fir[2],0,9,deep);
       stamp(fungi[1],7,7+rise+lean,caps[(seed>>>5)%3]);
       stamp(fungi[0],lean?4:0,14-rise,caps[broken?1:(seed>>>19)%3]);
       stamp(fungi[2],lean?0:9,15,caps[pick%3])
     }
     if(!s){paint(wood[5],1,14);paint(wood[7],13,14,2)}
   }
 }
};
