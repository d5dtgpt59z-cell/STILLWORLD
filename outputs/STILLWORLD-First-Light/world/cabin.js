// The travelling post office. The hull, joinery and light stay on one plate.
// The belt, the escapement and the two walking engines share a crank angle.
window.LandshipCabin=function(c,im){
 'use strict';
 const {round:R,sqrt,sin,cos,PI,abs,min,max,floor}=Math;
 const plate=()=>{const a=document.createElement('canvas');a.width=480;a.height=270;return a};
 const still=plate(),frame=plate();
 let g=still.getContext('2d'),seed=1303;
 const rnd=n=>floor(n*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ink='#110e24',tar='#211931',iron='#39314a',gray='#69647a',fog='#c9bad0',
   coal='#122132',pine='#143642',sea='#19515a',jade='#247879',glass='#50aea0',mint='#b7f8cf',
   root='#3c1e32',bark='#632f32',oak='#944a31',rum='#b86936',honey='#de9251',
   bronze='#894328',amber='#d18536',gold='#ffc460',lemon='#ffec98',milk='#fffadd',
   claret='#581d39',red='#ad3443',rose='#eb5250',salmon='#ff9871',
   wave='#254075',blue='#436ab7',azure='#8fcaef';
 function r(x,y,w,h,k=ink){g.fillStyle=k;g.fillRect(R(x),R(y),w,h)}
 const dot=(x,y,k)=>r(x,y,1,1,k);
 function line(x,y,u,v,k){
   const n=max(abs(R(x-u)),abs(R(y-v)),1);
   for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,k)
 }
 function oval(x,y,a,b,k){
   for(let i=-b;i<=b;i++){
     const d=R(a*sqrt(1-(i/(b+.25))**2));r(x-d,y+i,2*d+1,1,k)
   }
 }
 function shine(x,y,a,k){
   const l=g.createRadialGradient(x,y,0,x,y,a);
   l.addColorStop(0,k);l.addColorStop(1,k.slice(0,7)+'00');r(x-a,y-a,2*a,2*a,l)
 }
 function bevel(x,y,w,h,k,a,b){
   r(x-1,y-1,w+2,h+2);r(x,y,w,h,b);
   r(x,y,w-1,h-1,k);r(x,y,w-1,1,a);r(x,y,1,h-1,a)
 }
 const trim=(x,y,w,h)=>bevel(x,y,w,h,amber,lemon,bronze);
 const timber=(x,y,w,h)=>bevel(x,y,w,h,oak,rum,bark);
 const hull=(x,y,w,h)=>bevel(x,y,w,h,sea,jade,pine);
 function rivet(x,y){r(x-1,y-1,3,3);r(x-1,y-1,2,2,amber);dot(x-1,y-1,lemon)}
 function ring(x,y,a,b=a){
   oval(x,y,a+1,b+1,ink);oval(x,y,a,b,bronze);
   oval(x,y-1,a-1,b-1,amber);oval(x-1,y-1,a-2,b-2,lemon);oval(x,y,a-3,b-3,root)
 }
 function pipe(x,y,w,h,v=false){
   bevel(x,y,w,h,bronze,amber,root);
   if(v){r(x+2,y,1,h,gold);r(x+3,y,1,h,honey)}
   else{r(x,y+2,w,1,gold);r(x,y+3,w,1,honey)}
 }
 function rope(x,y,u,v,d){
   for(let i=0;i<=u-x;i++){
     const a=i/(u-x),b=y+(v-y)*a+d*4*a*(1-a);
     r(x+i,b,1,4);r(x+i,b+1,1,2,bronze);dot(x+i,b+1,i%3?gold:rum)
   }
 }
 function letter(x,y,w,h,paper=lemon,fold=amber){
   r(x,y,w,h,paper);
   const a=x+(w>>1),b=y+(h>>1);
   line(x,y+h-1,a,b-1,fold);line(a,b-1,x+w-1,y+h-1,fold);
   line(x,y,a,b+1,fold);line(x+w-1,y,a,b+1,fold);r(x,y,w,1,milk);
   r(a-1,b,3,2,red);dot(a,b,rose)
 }
 function wings(x,y){
   for(const s of [-1,1])for(let i=0;i<3;i++){
     for(let d=0;d<15-i*3;d++){
       const a=x+s*(10+d),b=y-4+i*4-floor(d*d/38);
       r(a,b,1,5,ink);r(a,b+1,1,3,amber);dot(a,b+1,lemon)
     }
   }
   trim(x-10,y-7,21,15);letter(x-8,y-5,17,11)
 }
 function windowLight(x,y,a){
   ring(x,y,a);
   const b=a-4;
   oval(x,y,b,b,ink);oval(x,y,b-1,b-1,'#36809c');oval(x,y+2,b-2,b-3,'#65e1dd');
   r(x-b+3,y+3,2*b-5,2,mint);r(x-b+6,y+1,5,3,milk);
   line(x-b+4,y,x-1,y-b+3,mint);line(x-b+5,y,x,y-b+3,mint);
   line(x+1,y,x+5,y-4,mint);
   if(a>11){
     r(x-1,y-b,2,b*2+1,sea);r(x,y-b,1,b*2+1,amber);
     for(const s of [-1,1])for(const d of [-1,1])rivet(x+s*R(a*.65),y+d*R(a*.65))
   }
   shine(x,y,a+8,'#55fff01e')
 }
 function plant(x,y,a){
   oval(x,y,8,2,'#090920a0');
   for(let i=-3;i<=3;i++){
     const u=x+i*3,v=y-a+abs(i)*2+rnd(4)-3;
     line(x,y-5,u,v,pine);line(x+1,y-6,u,v,jade);
     oval(u,v,2,3,sea);oval(u-1,v-1,2,2,'#4f9862');
     line(u-2,v-2,u,v,'#b1ca58');dot(u-2,v-2,lemon)
   }
   bevel(x-4,y-6,9,6,red,salmon,claret);trim(x-5,y-8,11,3)
 }
 function books(x,y,w){
   timber(x-2,y,w+5,3);
   for(let a=x;a<x+w-3;){
     const h=6+rnd(6),d=3+rnd(3);
     bevel(a,y-h,d,h,[blue,red,jade,rum][rnd(4)],bark,root);
     r(a,y-h+2,d-1,1,gold);r(a,y-2,d-1,1,amber);a+=d+1
   }
 }
 const lamps=[];
 function lamp(x,y){
   lamps.push([x,y]);
   if(y<120){r(x-1,y-12,3,14);r(x,y-12,1,14,amber)}
   oval(x,y,3,4,ink);oval(x,y,2,3,amber);
   bevel(x-4,y+3,9,12,gold,lemon,rum);
   r(x-2,y+4,5,9,milk);trim(x-5,y+1,11,3);trim(x-5,y+13,11,3);
   r(x-2,y+16,5,2,bronze);dot(x,y+18,lemon);
   shine(x,y+9,16,'#ffb52bbd');shine(x,y+12,49,'#ff9a2860')
 }
 // Underframe and bulbous ends. Lower decks disappear into the hold.
 r(0,0,480,270,'#070817');shine(240,132,246,'#3220469a');
 for(const s of [-1,1]){
   const x=s<0?23:393;
   oval(x+32,147,49,79,ink);oval(x+32,147,46,76,pine);
   for(let i=0;i<6;i++)hull(x+8+s*(10-5*i),167+i*10,48,24)
 }
 for(let j=0;j<6;j++){
   const a=50+11*j;
   hull(a,182+j*10,480-a*2,12);
   for(let x=a+5;x<475-a;x+=14)rivet(x,187+j*10)
 }
 for(let i=0;i<8;i++){
   const a=43-i*3;
   hull(a,40+9*i,480-a*2,12)
 }
 // Planks are offset half a board between rows, with hand-set patched ends.
 for(let y=105,j=0;y<226;y+=8,j++){
   const d=max(0,y-188),a=28+floor(d*.63);
   r(a,y,480-2*a,9,root);
   for(let i=a;i<480-a;){
     const w=min(480-a-i,(i===a&&j%2?13:51)+rnd(30));
     r(i,y,w-1,7,['#9e5034','#a85a37','#ae613a','#934731','#a45839'][rnd(5)]);
     r(i,y+1,w-1,1,'#d88849');r(i,y+6,w-1,1,'#743735');
     if(w>=10){
       dot(i+2,y+3,bark);dot(i+w-4,y+3,bark);
       for(let z=0;z<7;z++)r(i+2+rnd(w-9),y+2+rnd(4),2+rnd(5),1,z%2?'#71333377':'#fcb46a60')
     }
     i+=w
   }
 }
 for(const x of [66,413]){
   trim(x,108,3,103);
   for(let y=115;y<210;y+=13)rivet(x+1,y)
 }
 r(32,103,415,23,'#1d0f2699');r(55,123,370,10,'#1d0f2640');
 // A crimson runner, brass binding and the travelling office seal.
 for(let i=0;i<3;i++){
   const a=113+i*3;
   r(a,148+i*3,480-2*a,42-i*6,[root,honey,claret][i])
 }
 r(121,155,238,28,'#80293a');
 for(let x=114;x<366;x+=4)for(const y of [146,190])r(x,y,2,2,honey);
 for(const y of [153,184])for(let x=125;x<360;x+=7)dot(x,y,gold);
 for(const x of [127,159,190,290,321,353]){
   for(let i=-8;i<=8;i++)for(const s of [-1,1])dot(x+i,169+s*(8-abs(i)),rum);
   oval(x,169,2,2,red)
 }
 for(const rad of [20,18,14])oval(240,169,rad+7,rad,rad===20?root:rad===18?amber:claret);
 wings(240,168);r(110,144,260,51,'#56112922');
 // Curved wall, riveted divisions and an overhead copper steam main.
 for(let i=0;i<46;i++){
   const x=33+i*9;
   hull(x,37,9,70);r(x+2,45,1,55,'#51c9ac28');rivet(x+3,97)
 }
 timber(36,101,410,8);trim(36,101,410,2);
 pipe(41,38,398,8);
 for(let x=48;x<444;x+=44)trim(x,36,5,12);
 for(const x of [51,139,240,341,429]){
   timber(x-5,36,11,78);trim(x-6,44,13,6);trim(x-6,95,13,9);
   r(x-2,54,4,36,bark);r(x-1,54,1,36,honey);
   for(const y of [47,98])rivet(x,y)
 }
 for(const x of [71,110,169,211,265,319,370,406])windowLight(x,63,13);
 // Pillowed passenger berths with a ladder and a roll-away curtain.
 for(const y of [85,110]){
   r(59,y-19,69,27,root);bevel(61,y-19,64,24,bark,rum,root);
   r(64,y-17,58,19,tar);r(65,y-1,53,3,claret);
   bevel(64,y-7,55,7,lemon,milk,honey);
   bevel(65,y-11,16,7,milk,milk,fog);
   r(67,y-6,11,1,'#ce9891');
   bevel(79,y-10,40,12,blue,azure,wave);
   r(79,y-4,39,5,wave);r(81,y-10,4,12,azure);r(86,y-8,1,10,mint);
   for(let j=0;j<4;j++){
     line(91+j*6,y-7,89+j*6,y-5,azure);dot(90+j*6,y-2,lemon);
   }
   timber(60,y+2,67,5);trim(59,y+2,69,2)
 }
 r(58,60,11,50,claret);
 for(let j=0;j<4;j++){
   r(58+j*3,61,2,39-j*3,j%2?red:rose);r(59+j*3,61,1,24-j*3,salmon)
 }
 trim(57,92,12,4);trim(57,59,70,3);
 for(const x of [108,121])timber(x,69,4,48);
 for(let y=73;y<119;y+=8)trim(109,y,15,3);
 plant(50,119,20);
 // Chart room. A blue globe and a waxed map unrolled between two battens.
 books(154,85,28);
 ring(214,82,8);oval(214,82,6,6,blue);oval(213,81,5,5,'#70cfea');
 oval(215,80,3,2,jade);oval(212,83,2,3,jade);dot(211,79,milk);
 line(209,76,220,88,gold);trim(213,90,3,6);
 function counter(x,w){
   oval(x+w/2,116,w/2+6,6,'#100c2096');
   timber(x,98,w,18);
   for(const a of [x,x+w-7]){trim(a,101,7,16);timber(a,104,7,8)}
   for(let i=0;i<3;i++){
     const a=x+8+floor((w-16)/3)*i;
     timber(a,106,floor((w-16)/3),8);trim(a+5,108,4,3)
   }
   timber(x-3,92,w+6,12);trim(x-3,102,w+6,3)
 }
 counter(158,66);
 for(let i=0;i<14;i++){
   const d=floor(i/5);r(168-d,90+i,41+d*2,1,i===13?honey:lemon)
 }
 for(let j=0;j<2;j++){
   const x=166+44*j;
   bevel(x,89,4,16,honey,milk,amber);r(x+1,90,2,11,lemon)
 }
 for(const [x,y,w,h] of [[179,94,5,3],[184,96,4,2],[197,100,6,2],[200,96,3,2]]){
   oval(x,y,w,h,rum);oval(x,y-1,w-1,h-1,jade)
 }
 for(let i=0;i<10;i++)dot(177+i*2,101-floor(i*.9),red);
 r(192,93,5,1,red);r(194,91,1,5,red);
 ring(219,98,5);line(218,99,220,97,milk);
 // Watch bench with a hanging ratchet, two spanners and a pressure gauge.
 pipe(257,77,65,6);pipe(268,66,6,27,true);
 for(const x of [255,263,317]){
   r(x-1,71,4,19);r(x,72,2,16,gray);r(x,72,1,14,fog);
   r(x-2,68,6,5,fog);r(x,68,2,2,sea);dot(x,86,lemon)
 }
 ring(287,72,22);oval(287,72,17,17,coal);
 for(let i=0;i<18;i++){
   const u=PI*i/9;r(286+19*cos(u),71+19*sin(u),2,2,bronze)
 }
 counter(256,66);trim(256,94,66,3);
 for(const a of [263,316]){
   bevel(a-5,89,11,11,iron,gray,tar);
   r(a-2,88,4,11,amber);r(a-1,88,1,10,lemon);
   trim(a-6,85,13,4);rivet(a,102)
 }
 ring(307,86,8);oval(307,86,5,5,lemon);line(307,86,310,83,red);
 for(let i=0;i<5;i++)r(275+6*i,99,3,2,i%2?salmon:mint);
 // Postmaster's wall. Slotted pigeonholes, sealed letters and parcel string.
 timber(352,62,67,52);trim(350,60,71,4);
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const x=355+12*i,y=66+j*10;
   bevel(x,y,11,9,bark,rum,root);r(x+1,y+1,9,5,ink);
   if(rnd(4))letter(x+1,y+1,9,5,rnd(2)?lemon:fog);else trim(x+4,y+3,3,2);
   r(x+4,y+7,4,1,gold)
 }
 trim(350,105,71,5);timber(352,111,67,6);
 function parcel(x,y,w,h){
   bevel(x,y,w,h,rum,honey,bark);r(x+floor(w*.66),y,2,h,lemon);r(x,y+3,w,1,lemon);
   r(x+2,y+1,5,3,milk);dot(x+3,y+2,red)
 }
 parcel(348,106,19,12);parcel(360,109,14,10);letter(386,106,12,7);
 plant(423,118,20);
 // The curved roof bears the winged letter of the packet service.
 for(const s of [-1,1]){
   const x=s<0?20:431;
   hull(x,66,28,109);pipe(x+4,69,9,87,true);pipe(x+16,83,7,70,true);
   for(let i=0;i<4;i++)trim(x+1,75+i*22,15,5);
   for(let i=0;i<=9;i++){
     const a=x+(s<0?4*i:6-4*i);
     hull(a,66-i*4,21,9);rivet(a+10,70-i*4)
   }
   const e=s<0?42:437;
   pipe(e-7,120,15,42,true);trim(e-9,121,19,5);
   ring(e,177,26);ring(e,177,22);oval(e,177,19,19,tar);
   for(let j=0;j<10;j++){
     const a=PI*j/5;rivet(e+24*cos(a),177+24*sin(a))
   }
 }
 for(let i=0;i<3;i++){
   const x=50+i*13;
   hull(x,34-i*7,480-2*x,9);
   for(let j=x+7;j<470-x;j+=16)rivet(j,38-i*7)
 }
 trim(51,41,378,4);
 for(const x of [114,366]){trim(x-4,22,9,22);hull(x-6,27,13,13);rivet(x,33)}
 for(const x of [51,139,240,341]){
   const w=x===51||x===341?88:101;
   rope(x,38,x+w,38,11);rope(x,38,x+w,38,6)
 }
 ring(240,32,23);oval(240,32,19,19,sea);
 for(let j=0;j<12;j++){
   const a=PI*j/6;rivet(240+20*cos(a),32+20*sin(a))
 }
 wings(240,32);
 for(const x of [51,139,240,341,429])lamp(x,x===240?57:49);
 lamp(152,82);lamp(330,82);
 for(const x of [94,185,289,388])shine(x,105,68,'#ffa74332');
 for(const x of [43,437])shine(x,164,91,'#140d28a0');
 // Low forward coaming leaves the gangway open all the way to the steps.
 for(const x of [41,268]){
   hull(x,210,171,17);trim(x,209,171,4);
   for(let i=0;i<9;i++){
     const a=x+4+i*18;
     bevel(a,216,16,8,pine,sea,coal);rivet(a+8,220)
   }
   for(let i=0;i<4;i++){
     const a=x+i*50;
     if(i<3)rope(a+12,207,a+60,207,6);
     timber(a+6,204,9,15);trim(a+5,202,11,5);trim(a+5,214,11,4)
   }
 }
 books(68,219,24);plant(63,220,16);plant(183,221,12);
 parcel(339,212,23,12);parcel(362,214,13,11);parcel(340,204,15,9);plant(397,222,17);
 for(let i=0;i<6;i++){
   const x=214-i,y=206+i*6;
   timber(x,y,480-2*x,7);trim(x,y,480-2*x,2);
   r(227,y,26,5,claret);r(227,y,26,2,red);
   r(227,y,2,5,honey);r(251,y,2,5,honey)
 }
 for(const x of [212,268]){trim(x-4,203,8,26);lamp(x,202)}
 const dark=g.createLinearGradient(0,0,0,270);
 for(const [y,a] of [[0,'ff'],[32,'2a'],[69,'00'],[188,'00'],[231,'60'],[252,'eb'],[270,'ff']])
   dark.addColorStop(y/270,'#070817'+a);
 r(0,0,480,270,dark);
 function wheel(x,y,a,t){
   const n=a>12?12:8;
   for(let i=0;i<n;i++){
     const u=t+i*2*PI/n;
     const d=R(a*cos(u)),b=R(a*sin(u));
     bevel(x+d-2,y+b-2,5,5,amber,lemon,bronze)
   }
   ring(x,y,a-1);oval(x,y,a-5,a-5,coal);
   for(let i=0;i<n;i+=2){
     const u=t+i*2*PI/n;
     for(let j=2;j<a-3;j++){
       const q=x+j*cos(u),p=y+j*sin(u);
       r(q-2,p-2,4,4,bronze);r(q-1,p-2,2,3,gold)
     }
   }
   ring(x,y,5);rivet(x,y)
 }
 // A cutaway of the crew deck. Keep the woodwork and hull from downstairs.
 function quarters(i,t,empty){
   seed=8701+i;
   const cloth=[red,sea,amber,jade,rum,wave,claret,iron][i];
   bevel(58,44,364,139,bark,rum,root);
   for(let y=48;y<178;y+=10)timber(62,y,356,9);
   for(let x=63;x<420;x+=87)pipe(x,44,6,136,true);
   windowLight(306,95,32);windowLight(386,95,20);
   rope(74,53,406,53,13);
   for(let j=0;j<8;j++){
     const x=100+37*j,y=54+R(13*sin(PI*(j+1)/9));
     letter(x,y,14,10,j===i?milk:amber,bronze);rivet(x+6,y)
   }
   for(const y of [97,131])books(92,y,43);
   bevel(79,148,321,32,cloth,amber,root);trim(78,145,324,5);
   for(let x=88;x<393;x+=21)rivet(x,157);
   for(let j=0;j<=i%4;j++)parcel(320+j*14,134-j*3,13,10);
   plant(106,144,22);plant(381,144,26);
   if(i===3)for(let x=290;x<360;x+=19)plant(x,144,20+rnd(14));
   if(i===4||i===6)wheel(325,129,14,t);
   if(i===1||i===7)letter(296,123,34,21);
   // A cabin berth and a keepsake remain even when the owner is missing.
   bevel(137,130,148,16,root,oak,tar);r(140,123,142,12,milk);
   bevel(141,114,35,17,fog,milk,gray);
   bevel(175,118,106,18,empty?iron:cloth,empty?gray:gold,root);
   for(let j=0;j<5;j++)r(185+18*j,120,2,14,empty?gray:amber);
   for(const x of [135,281]){bevel(x,110,7,37,oak,honey,root);rivet(x+3,115)}
   if(i===0){r(215,113,27,4,oak);bevel(238,108,8,14,gray,fog,iron)}
   else if(i===1){letter(208,104,38,16);line(212,114,238,107,blue)}
   else if(i===2){parcel(214,105,25,15);letter(221,101,19,12)}
   else if(i===3)plant(220,120,18);
   else if(i===4)wheel(231,109,10,0);
   else if(i===5){letter(213,104,34,17);for(let x=219;x<244;x+=8){r(x,107,1,8,ink);r(x-2,114,3,2,ink)}}
   else if(i===6){r(215,108,31,14,claret);r(218,108,5,14,rose);rivet(236,114)}
   else{letter(212,105,32,15);line(217,115,244,108,ink);line(217,116,244,109,amber)}
   shine(304,94,51,'#75fcef28')
 }
 return function draw(t=0,room=-1,beacon=false,star=false,empty=false){
   g=frame.getContext('2d');g.drawImage(still,0,0);
   const phase=floor(t*12)/12*1.6;
   for(const x of [42,437]){
     const u=phase+(x===42?0:PI);
     wheel(x,177,16,u);
     const a=R(x+10*cos(u)),b=R(177+10*sin(u)),p=R(135+9*sin(u));
     bevel(x-5,p-8,11,17,gray,fog,iron);trim(x-7,p-6,15,4);
     for(let i=-3;i<=3;i++)line(x+i,p+3,a+i,b,[ink,root,amber,lemon,amber,bronze,ink][i+3]);
     ring(a,b,4);rivet(a,b);rivet(x,p+3);
     shine(x,p,20,'#ff933344')
   }
   wheel(287,72,14,-phase*.5);
   for(const [x,y] of lamps){
     const light=R(16+1.7*sin(phase*3+x)+sin(phase*5+y));
     shine(x,y+8,light,'#ffb33867');r(x-1,y+5,3,6,milk)
   }
   if(room>=0)quarters(room,t,empty);
   if(beacon){windowLight(240,36,11);shine(240,36,20,'#85ffff66')}
   if(star)for(let j=-6;j<=6;j++){r(240+j,36,1,1,milk);r(240,36+j,1,1,milk)}
   c.save();c.imageSmoothingEnabled=false;c.drawImage(frame,0,0,960,540);c.restore()
 }
};
