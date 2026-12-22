// Original field plates use 768 × 512 survey pixels, one per 2 × 2 native pixels.
// All perspective details are stamped into the same plate used by Y. Moving
// elements are registered on the plate and redrawn after the camera transform.
window.RouteScenery=function({n,field,unit,road,clear,box:b,halo,prop,reserve,water,roll}){
 if(unit!==2||!field.nodes||!Number.isInteger(n)||n<1||n>16)return;
 const {round:R,abs,min,max,sin,cos,sqrt,PI}=Math,ink='#211830',rust='#753a37',brass='#efa454',gold='#ffe69a',cream='#fff7d9',teal='#75eadf';
 const glow=[],motion=[],foreground=[],base=field.nodes;
 const point=k=>base[k].map(v=>R(v/unit));
 function line(x,y,u,v,col,w=1){
   const dx=u-x,dy=v-y,d=max(1,abs(dx),abs(dy));
   for(let i=0;i<=d;i++)b(x+dx*i/d,y+dy*i/d,w,w,col)
 }
 function oval(x,y,a,h,col){
   for(let j=-h;j<=h;j++){const w=R(a*sqrt(1-j*j/(h*h)));b(x-w,y+j,2*w+1,1,col)}
 }
 function lamp(x,y,hue=gold,r=19){
   halo(x,y,r,hue);b(x-1,y-1,3,3,cream);glow.push([x*unit,y*unit,r*unit,hue])
 }
 function rock(x,y,w,h){
   oval(x,y+2,w,h,ink);oval(x,y,w,h,'#c27c62');oval(x,y-1,w-1,h-1,'#604452');
   b(x-w+3,y-h,w,1,gold)
 }
 function ripple(x,y,w){
   for(let k=0;k<6;k++){
     let a=w-k+roll(4);
     b(x-a+roll(6),y+2*k,2*a,1,k%2?'#2b709b':'#15304a');
     b(x-a,y+2*k,2+roll(w),1,k%2?'#5990af':'#a7d3d2')
   }
 }
 function post(x,y,h=28){
   b(x-4,y-h,9,h,ink);b(x-3,y-h,7,h-1,'#683648');b(x-3,y-h,4,h-2,'#ae6248');b(x-2,y-h,1,h-3,'#fab069');
   for(const q of [y-h,y-7]){b(x-5,q,11,4,ink);b(x-4,q,9,3,'#a36944');b(x-4,q,7,1,gold)}
   b(x-2,y-5,2,1,cream)
 }
 function beam(x,y,w){
   b(x,y,w,7,ink);b(x+1,y+1,w-2,4,rust);b(x+1,y+1,w-2,2,brass);
   for(let i=3;i<w-1;i+=8)b(x+i,y+2,1,1,gold)
 }
 function deck(x,y,w){
   const d=R(w/2);
   for(const a of [x-d+6,x+d-6]){post(a,y+9,17);ripple(a,y+9,8)}
   b(x-d,y-8,w,10,ink);b(x-d+1,y-7,w-2,7,'#9a4a36');beam(x-d,y-4,w);
   for(let i=-d+2;i<d-1;i+=5)b(x+i,y-7,4,2,'#f6ac67')
 }
 function stamp(k,x,y,size,tone='copper'){
   reserve(x,y,R(size*.4));prop(x,y,k,size,tone)
 }
 function fixture(x,y,key,size=52,tone='copper'){
   if(water)deck(x,y,R(size*.71));else rock(x,y-1,R(size*.37),5);
   stamp(key,x,y-2,size,tone)
 }
 function cable(x,y,u,v,d,flags=false){
   for(let i=0;i<=u-x;i++){
     const a=i/(u-x),j=R(y+(v-y)*a+4*d*a*(1-a));
     b(x+i,j,1,2,ink);b(x+i,j,1,1,brass);
     if(flags&&i>5&&i<u-x-3&&i%10===0)for(let h=0;h<7;h++){
       const w=3-R(h*.5);
       b(x+i-w,j+1+h,w*2+1,1,['#f9c765','#b43e43','#e5804b','#60ceba'][i/10%4])
     }
   }
 }
 function bunting(l,y,r,h,flags=true){
   for(const x of [l,r])post(x,y,h+3);cable(l,y-h,r,y-h,6,flags)
 }
 function pipe(x,y,w,vert=false){
   function bar(a,j,len,h,col){if(vert)b(x+j,y+a,h,len,col);else b(x+a,y+j,len,h,col)}
   const colors=[ink,'#6e3140','#e08246','#ffe891','#d8874b','#a84f36','#743440','#562b3f',ink];
   colors.forEach((t,j)=>bar(0,j-4,w,1,t));
   for(let i=0;i<w-4;i+=17){bar(i,-6,5,13,ink);bar(i+1,-5,3,11,'#bb7249');bar(i+1,-4,3,3,gold);bar(i+1,2,3,3,rust)}
 }
 function ring(x,y,r,tint=brass){
   for(const [k,col] of [[0,ink],[2,rust],[3,tint],[5,'#92614c'],[7,ink],[10,tint],[11,'#443046']])oval(x,y,r-k,r-k,col);
   for(let i=0;i<24;i++){
     const a=i*PI/12,h=r-(i%2?15:19);
     line(x+cos(a)*(r-11),y+sin(a)*(r-11),x+h*cos(a),y+h*sin(a),gold,i%2?1:2)
   }
 }
 function gears(x,y,r){
   for(let i=0;i<16;i++){
     const a=i*PI/8,u=x+R((r+1)*cos(a)),v=y+R((r+1)*sin(a));
     b(u-4,v-4,8,8,ink);b(u-3,v-3,6,6,brass);b(u-2,v-2,4,4,rust)
   }
   reserve(x,y,r+7);ring(x,y,r);
   oval(x,y,9,9,ink);oval(x,y,7,7,brass);oval(x,y,5,5,rust);oval(x,y,3,3,gold);
   motion.push(['wheel',x,y,r-13])
 }
 function hooks(x,y){
   for(const d of [-1,1])post(x+19*d,y,26);
   beam(x-24,y-28,48);
   for(let i=-1;i<=1;i++){
     let u=x+i*12;
     b(u-2,y-22,5,12,ink);b(u-1,y-22,2,10,brass);
     b(u-2,y-14,10,5,ink);b(u-1,y-13,8,2,gold);b(u+4,y-16,3,5,brass)
   }
   reserve(x,y,25);motion.push(['glint',x-1,y-14,0])
 }
 function ribs(x,y,w,h){
   // Taper toward the crown and add a salt-stained waterline at the roots.
   const rim=new Path2D();
   for(let i=-w;i<=w;i++){
     const j=abs(i),d=j/w;
     const v=R(y-h*sqrt(1-d*d));
     const u=j>=w-12?y:R(y-(h-8)*sqrt(1-(j/(w-12))**2));
     const a=u-v+1;
     rim.rect((x+i)*unit,v*unit,unit,a*unit);
     b(x+i,v,1,a,'#281c35');b(x+i,v+1,1,a-2,'#896178');
     b(x+i,v+1,1,R(a*.62),'#d6ad87');b(x+i,v+1,1,R(a*.32),'#fff4bd');
     if(i%12===1&&a>6)b(x+i,v+3,1,3,'#96736c')
   }
   if(w>31)foreground.push({x:x*unit,y:y*unit,w:w*unit,h:h*unit,rim});
   for(const s of [-1,1]){
     const u=x+(w-6)*s;
     for(let i=0;i<12;i++){const v=roll(8);b(u-6+i,y-v,1,v+1,i%3?'#40727e':'#80c9b7')}
     ripple(u,y+1,11)
   }
 }
 function city(){
   // Clerks work over a sunken archive. Towers follow the edge of each
   // street and leave a margin at the curb, including inside the court.
   const tone=n===13?'violet':'red';
   for(let y=79;y<548;y+=64)for(let x=27+(y%3)*12;x<790;x+=54){
     if(!clear(x,y+3,28,69))continue;
     if(n===13&&x>290&&x<532&&y>190)continue;
     if(n===6&&x<240&&y>373)continue;
     if(n===6&&x>596&&x<715&&y<170)continue;
     stamp((x+y)%5===0?'spire':'hall',x,y,65,x%5?tone:'slate')
   }
   for(let y=6;y<504;y+=11)for(let x=4;x<763;x+=6){
     if(!road(x,y)||!road(x+4,y))continue;
     if(!road(x-4,y)||!road(x+8,y)){
       b(x,y,4,7,'#573643');b(x,y+1,4,4,'#c0874f');b(x,y,4,1,gold)
     }
   }
 }
 function canal(){
   // The upper bridge is a different floor from the trail to the chair.
   // Follow the ferry cable around the rooted bank into the lower pool.
   for(let y=260;y<512;y++){
     let a=R(488+sin(y*.078)*12+(y-380)*.24),u=R(633+sin(y*.066)*15+(y-380)*.35);
     if(y<345){a+=R((345-y)*.23);u-=R((345-y)*1.34)}
     if(y>334&&y<391){a=min(a,467+R(abs(375-y)*.7));u=max(u,657-R(abs(375-y)*.81))}
     for(let x=a;x<=u;x++){
       if(road(x,y))continue;
       let d=min(x-a,u-x);
       b(x,y,1,1,d<2?'#f4c571':d<5?'#803f38':d<9?'#312b40':d<16?'#599684':d<20?'#2f817b':'#286572');
       if(d>16&&roll(53)===0)b(x,y,2+roll(7),1,roll(2)?'#7bc8ae':'#21566b')
     }
     if(!(y%10))for(let x=a;x<u;x+=12)reserve(x,y,10)
   }
   for(let x=180;x<617;x++){
     const v=R(240+(x-174)*-.004);
     b(x,v-10,1,22,x%8?'#8f5037':ink);b(x,v-9,x%8?1:0,20,['#d78046','#ba663d','#ae5839','#efac65'][x%4]);
     if(!(x%9))b(x,v+4,2,1,gold)
   }
   beam(180,247,437);
   for(let i=0;i<9;i++){
     const x=181+i*54;post(x,253,14);
     if(i<8)cable(x,240,x+54,240,5)
   }
   for(const x of [477,653]){deck(x,379,27);post(x,378,22)}
   cable(477,363,653,363,5)
 }
 function face(x,y,r,hour,minute){
   ring(x,y,r,gold);
   for(const [a,l] of [[hour*PI/6,r*.51],[minute*PI/30,r*.71]]){
     const x2=x+sin(a)*l,y2=y-cos(a)*l;
     line(x-1,y-1,x2-1,y2-1,ink,4);line(x,y,x2,y2,cream,2)
   }
   oval(x,y,5,5,ink);oval(x,y,3,3,brass)
 }
 // Echo the building on the far side. Waterline doors have a real
 // landing under both feet even when their path is only one plank wide.
 function passage(x,y,tone){
   if(water)deck(x,y+3,66);
   if(n===1||n===7||n===11){
     for(const d of [-1,1])pipe(x+22*d,y-42,44,true);
     pipe(x-27,y-42,55);
     b(x-16,y-36,33,36,ink);
     for(let j=-2;j<=2;j++)b(x+j*6-1,y-36,3,15-abs(j)*2,rust);
     if(n===11)stamp('diver',x,y-24,43);
     else gears(x,y-42,19);
     for(const d of [-1,1])lamp(x+22*d,y-26,n===11?teal:'#ff8040',21)
   }else if(n===6){
     stamp('sorting',x,y,76,tone)
   }else if(n===8||n===12){
     for(let d of [-1,1]){
       post(x+d*20,y,37);stamp('signal',x+d*20,y-10,38,d<0?'red':'green')
     }
     beam(x-30,y-45,61);beam(x-30,y-40,61);
     for(let i=-23;i<25;i+=8)b(x+i,y-43,4,6,n===8?cream:brass)
   }else if(n===2||n===10||n===16){
     bunting(x-25,y,x+25,43,n===16);
     for(const d of [-1,1]){
       const u=x+d*17,v=y-30;
       b(u-1,v-11,2,14,ink);b(u-4,v-4,9,13,ink);
       b(u-3,v-3,7,10,n===2?teal:gold);lamp(u,v+1,n===2?teal:gold,21)
     }
     if(n===16)stamp('stair',x,y-3,38,tone)
   }else{
     if(n===4){organ(x,y-7);b(x-14,y-31,29,31,ink)}
     if(n===9)ribs(x,y,31,45);
     if(n===13||n===15){
       b(x-22,y-40,45,40,ink);b(x-16,y-38,33,38,n===13?'#612138':'#3a263e');
       for(const d of [-1,1])post(x+25*d,y,45);
       beam(x-32,y-45,65);
       if(n===15)face(x,y-49,20,6,0)
     }
     stamp('gate',x,y,59,tone);
     if(n===3||n===5||n===14){
       const key=n===3?'gauge':n===5?'diver':'moonbell';
       stamp(key,x,y-33,33,tone)
     }
   }
   reserve(x,y-22,32)
 }
 function grove(x,y,copper=false){
   for(let d of [-1,1]){
     const a=x+39*d;
     stamp('tree',a,y,75,copper?'copper':'green');
     for(let j=1;j<=3;j++){
       let u=a-d*(14+4*j),v=y-32+j*6;
       b(u,v-14,1,16,'#5a3e37');b(u-3,v,7,9,ink);b(u-2,v+1,5,6,copper?'#ffe06d':'#7ec8aa');lamp(u,v+4,copper?gold:teal)
     }
   }
 }
 function organ(x,y){
   oval(x,y+2,46,6,'#20162985');
   for(let j=0;j<3;j++){
     b(x-40-j*2,y-3+j*3,81+j*4,3,ink);
     b(x-39-j*2,y-3+j*3,79+j*4,2,j?'#9d7973':'#d9ba8f')
   }
   for(let i=-4;i<=4;i++){
     const h=58-abs(i)*7,u=x+i*8;
     b(u-4,y-h,9,h,ink);b(u-3,y-h+1,7,h-3,'#626b80');b(u-2,y-h+1,4,h-3,'#bfb7a3');b(u-2,y-h+1,1,h-3,cream);
     b(u-2,y-h+5,5,6,ink);b(u-3,y-h+13,7,2,brass);b(u-3,y-14,7,2,rust)
   }
   beam(x-42,y-7,85);reserve(x,y-19,41)
 }
 function rack(x,y){
   for(let u=x-28;u<=x+28;u+=56)post(u,y,68);
   for(let j=0;j<5;j++){
     const v=y-9-j*13;
     b(x-25,v-13,50,13,ink);
     for(let u=x-23;u<x+21;u+=5){
       const k=7+roll(4);b(u,v-k,4,k,['#b97641','#5d8c85','#863f42','#bca96e'][roll(4)]);b(u+1,v-k+1,1,k-1,'#ffe59166');b(u,v-3,4,1,gold)
     }
     beam(x-31,v,63)
   }
 }
 switch(n){
   case 1:
     for(let x of [286,460]){
       pipe(x,255,100,true);gears(x,295,33);lamp(x,341,'#ff7839',46)
     }
     pipe(317,286,113);beam(314,303,118);
     for(let i=-6;i<=6;i++){b(370+i*7,308,5,36,ink);b(371+i*7,309,3,33,'#f45c21');b(371+i*7,321,2,21,'#ffe265')}
     lamp(373,335,'#ff7618',54);hooks(318,420);hooks(682,98);
     stamp('crane',235,193,103);stamp('bellows',520,279,81);
     break;
   case 2:
     canal();grove(363,437);
     stamp('arrow',326,470,51,'green');
     for(let [x,y] of [[151,280],[136,396],[650,223],[430,148],[232,191]])grove(x,y);
     break;
   case 3:
     for(const d of [-1,1]){
       const x=376+d*50;
       fixture(x,473,'gauge',82,d<0?'red':'blue');
       const left=d<0?x-81:x-1;
       beam(left,375,78);beam(left,382,78);beam(left,387,78);
       for(let j=0;j<3;j++){
         const p=x+d*(8+30*j);
         b(p-6,392,12,39,ink);b(p-5,392,10,37,'#837785');b(p-4,396,2,30,'#c9c3b4');beam(p-10,386,20);ripple(p,430,10);
         if(j){
           for(let i=0;i<=30;i++){
             const yy=R(15-sqrt(225-(15-i)**2));
             b(p-d*i,391,1,yy,'#a48674');b(p-d*i,392+yy,1,3,ink);b(p-d*i,392+yy,1,1,cream)
           }
         }
       }
     }
     fixture(517,334,'lightTower',95,'teal');stamp('skiff',220,270,70,'teal');break;
   case 4:
     for(let a of [[125,429],[222,406],[433,260],[513,237],[694,240]])organ(...a);
     stamp('chime',57,446,89,'gold');stamp('sunbell',194,434,61,'gold');stamp('spire',393,270,126,'slate');
     bunting(59,444,237,80,false);break;
   case 5:
     fixture(327,449,'crane',115);fixture(448,435,'sorting',85,'teal');
     post(446,407,44);cable(355,365,446,365,10);fixture(480,310,'spool',58);fixture(155,275,'crane',80);
     pipe(363,244,24,true);beam(250,244,181);
     for(const x of [272,340,405]){deck(x,242,68);stamp('sorting',x,240,73,'teal')}
     stamp('skiff',553,420,89,'teal');break;
   case 6:
     city();stamp('postbox',34,455,60,'red');stamp('sorting',146,452,92,'red');stamp('spire',202,446,104,'red');
     for(let x of [114,302,428,607]){stamp('signal',x,313,48,'red');lamp(x,286,'#ff9154')}
     cable(101,364,242,356,14,true);post(101,400,39);post(242,400,45);break;
   case 7:
     pipe(260,249,248);gears(341,222,70);gears(453,264,48);
     for(let [x,y,r] of [[581,268,36],[677,290,43],[732,351,24],[722,147,33],[73,281,42],[214,197,29]]){
       pipe(x,y-r-25,2*r+50,true);gears(x,y,r)
     }
     break;
   case 8:
     stamp('hall',286,469,116,'red');stamp('postbox',343,465,74,'red');stamp('postbox',436,457,58,'slate');
     for(const [x,y] of [[246,437],[342,436],[524,420],[652,435]])post(x,y,65);
     cable(246,374,342,373,13);cable(342,373,524,356,18);cable(524,356,652,371,11);
     stamp('sorting',508,277,64,'red');stamp('signal',272,143,68,'red');stamp('postbox',119,255,68,'red');break;
   case 9:
     // The submerged ribs rise in pairs along the original axial span.
     for(const [x,y,w,h] of [[370,422,43,39],[370,468,67,52],[376,340,53,52],[386,218,44,50]])ribs(x,y,w,h);
     for(let s of [-1,1])for(let j=0;j<4;j++){
       const x=370+s*(89+j*17),y=465-j*7+roll(6);
       for(let k=0;k<19-j*4;k++){
          const v=x+s*R(k*k*.025),r=5-R(k*.22);
          b(v-r,y-k,2*r+1,1,ink);b(v-r+1,y-k,r*2-1,1,'#b98574');b(v-r+1,y-k,r,1,'#ffecbe')
       }
       ripple(x,y,9)
     }
     stamp('skiff',174,335,57,'violet');fixture(386,143,'quaybell',54,'violet');
     break;
   case 10:
     grove(376,446,true);stamp('arrow',415,471,50,'gold');
     for(const [x,y] of [[318,238],[370,271],[442,290],[554,104],[235,321],[647,205]])grove(x,y,true);
     stamp('hall',326,467,78,'violet');stamp('hall',263,471,99,'violet');stamp('hall',305,476,60,'red');
     bunting(244,456,345,52,false);break;
   case 11:
     // Double return pipes run below the jetty to the pressure chamber.
     for(const d of [-1,1]){
       const x=330+d*26;
       pipe(x,352,96,true);pipe(x+9*d,352,95,true);
       fixture(x+46*d,463,d===-1?'diver':'gauge',91,d===-1?'gold':'teal');
       const u=x+d*39;pipe(min(x,u),407,41);gears(x,408,20);
       for(let j=0;j<4;j++)ripple(x+d*16,454+roll(31),9)
     }
     pipe(289,315,102);fixture(415,327,'horn',65,'teal');fixture(328,209,'diver',71);fixture(596,302,'gauge',70,'teal');
     break;
   case 12:
     // Narrow gauge track, clipped at the planked bridge edges.
     for(let i=0;i<488;i++){
       const x=133+i;
       for(const d of [-1,1]){
         const y=281+d*5;
         if(!road(x,y)||!road(x,y+2))continue;
         b(x,y-2,1,5,ink);b(x,y-1,1,2,'#a79185');b(x,y-1,1,1,'#fbd0a3');if(i%8===0)b(x,y-2,1,4,brass)
       }
     }
     for(let j=0;j<72;j++){
       let x=87+R(j*.36),y=480-j;
       for(let d of [-1,1]){
         b(x+d*6,y,5,1,ink);b(x+d*6+1,y,2,1,'#d5aaa2');if(j%7===0)b(x+d*6+1,y,2,1,gold)
       }
     }
     beam(102,457,280);beam(102,464,280);
     for(const x of [186,267,349]){deck(x,460,85);stamp('train',x,458,87,'slate')}
     fixture(53,432,'signal',72,'red');fixture(169,341,'signal',64,'red');fixture(539,276,'signal',48,'red');break;
   case 13:
     city();
     stamp('scales',407,310,121,'gold');
     for(let x of [327,460]){
       for(let j=0;j<3;j++){
         const u=x+j*18;
         b(u-8,364,16,89,ink);b(u-6,365,13,86,'#a28e8b');b(u-5,369,5,81,'#ead1a8');b(u+2,369,3,81,'#735c78');
         beam(u-10,361,20);beam(u-10,448,20)
       }
       beam(x-13,357,62);beam(x-14,455,65)
     }
     for(let y=358;y<492;y++){
       for(let d=-9;d<=9;d++)if(road(395+d,y))b(395+d,y,1,1,abs(d)===8?gold:abs(d)>6?'#ac653e':y%13?'#7b3144':'#99404d')
     }
     break;
   case 14:
     for(let j=0;j<140;j++){
       const x=roll(755)+5,y=70+roll(430);
       if(!clear(x,y+5,7,12))continue;
       b(x-3,y,7,1,'#81d2f3');b(x,y-3,1,7,'#81d2f3');b(x-1,y-1,3,3,cream);
       if(j%3===0)lamp(x,y,teal,12)
     }
     for(let j=-24;j<24;j++){
       const v=411+j,r=R(sqrt(24*24-j*j)),x=193+R(4*sin(j*2.1));
       if(j%4!==0)b(x-r,v,r*2,1,'#b2f6ffb0')
     }
     fixture(126,450,'moonbell',75,'teal');fixture(618,363,'moonbell',83,'teal');
     face(395,205,48,6,0);break;
   case 15:
     beam(225,407,100);beam(445,407,105);
     for(const x of [239,303,466,529]){
       deck(x,469,65);rack(x,468);
       if(x===303||x===466){face(x,395,28,5,53);lamp(x,396,gold,19)}
     }
     for(let i=-3;i<=3;i++){
       const x=385+i*3;
       for(let y=257;y<488;y++)if(road(x,y))b(x,y,1,1,i===0?'#98ffe0':i%2?'#d0903a':'#fad28d')
     }
     face(384,177,58,6,0);break;
   case 16:
     hooks(343,445);stamp('hall',281,463,91,'red');stamp('pear',450,469,87,'green');
     bunting(306,424,448,66);bunting(421,307,518,38);
     stamp('spire',471,222,125,'red');stamp('hall',527,217,95,'blue');stamp('mill',272,309,84,'red');stamp('postbox',577,404,55,'red');break
 }
 const tone=['','copper','green','teal','gold','copper','red','gold','snow','violet','copper','teal','red','violet','blue','gold','red'][n];
 const kinds=['','','beacon','survey','organ','crane','sorting','valve','postbox','capstan','sunbell','gauge','signal','scales','moonbell','clockface'];
 for(const k of ['start','exit','lever','landing','device']){
   if(!base[k])continue;
   const [x,y]=point(k);reserve(x,y,19);
   if(k==='exit'){passage(x,y,tone);continue}
   if(k==='start'||n===2&&k==='landing')continue;
   const kind=k==='device'?kinds[n]:k==='landing'?'beacon':water?'capstan':'lever';
   const a=k==='device'?48:36,u=x+(k==='device'?0:7);
   if(water)deck(u,y-3,R(a*.58));
   stamp(kind,u,y-4,a,tone)
 }
 return {glow,motion,foreground}
};
// The atlas and the field share their orientation and native coordinates.
window.FieldView=function(api,p,map,n,s){
 const {im,c}=api,{sin,cos,abs,hypot,round:R,min,max,PI}=Math;
 const id='path'+n,native=window.StillTiles?.frame(im,id)??im[id],{nodes}=map;
 const pic=LocalSurvey.build(api,id,{field:map,name:map.name,unit:2},native.width,native.height);
 const {box,diamond}=TideUI;
 const {gradient,type,hint,ink,gold,paper,mint}=MenuInk(c,im);
 const props=CopperProps(),G=TrailGrowth;
 const rooms={[id]:{art:id,survey:pic,name:map.name,scale:.63,stops:[]}};
 let frame,cam;
 const terrain=['','forge','wood','water','wood','water','city','forge','snow','water','wood','water','water','city','water','city','wood'][n];
 function camera(room,h){
   const z=[.98,1.42,1.85][api.zoom],look=frame.hidden?305:285;
   cam={z,x:R(min(max(h.x*z-480,0),pic.width*z-960)),y:R(min(max(h.y*z-look,0),pic.height*z-540))};
   return cam
 }
 function shimmer(t,x,y,w,h){
   for(let j=0;j<21;j++){
     const a=(j*.724+t*.32)%1;
     c.globalAlpha=.33*sin(a*PI);
     const u=x+w*(j*17%29)/29,v=y+a*h;
     box(c,R(u+sin(t*2+j)*2),R(v),j%3===1?3:1,4+j%5,'#efffff')
   }
   c.globalAlpha=1
 }
 function light(room,t,shine,lamp){
   const art=pic.breeze?.fieldArt;
   function visible(x,y,r){return abs(x*cam.z-cam.x-480)<480+r*cam.z&&abs(y*cam.z-cam.y-270)<270+r*cam.z}
   for(const [x,y,r,hue] of art?.glow||[])if(visible(x,y,r))shine(x,y,r*(.84+.16*sin(t*2+x)),hue);
   for(const [kind,x,y,r] of art?.motion||[]){
     if(!visible(x*2,y*2,r*2+10))continue;
     if(kind==='wheel'){
       // Spokes move behind a fixed brass hub. Draw in the plate's pixel grid.
       const angle=R(t*12)*(x%2?1:-1)*PI/96;
       for(let i=0;i<6;i++){
         const a=angle+i*PI/3,dx=cos(a),dy=sin(a);
         for(const [d,col] of [[4,'#652f39'],[2,'#cd7746'],[0,'#ffd796']])for(let j=6;j<=r;j++){
           const u=2*R(x+j*dx),v=2*R(y+j*dy);
           box(c,u-d,v-d,2*d+2,2*d+2,col)
         }
       }
     }else if(sin(t*1.6+x)>.95){
       box(c,2*x-7,2*y,16,2,'#ffeda6');box(c,2*x,2*y-7,2,16,'#fff8dc')
     }
   }
   if(n===2){
     shimmer(t,1080,810,139,104);
     for(let i=0;i<4;i++){const a=i*PI*.5+t*.17;lamp(1140+78*cos(a),877+34*sin(a),t+i,.75)}
     if(frame.ride||s.link){
       const {x,y}=frame.ride?frame.hero:s.moored?{x:1039,y:754}:{x:1204,y:752};
       GroveFerry.draw(c,x,y,t)
     }
   }
   for(const q of frame.pts){
     const {x,y}=q;
     if(q.id==='chest'||q.id==='coins'){
       if(!q.used)shine(x,y-9,28+4*sin(t*3),'#ffae39');
       props.chest(c,x,y,35,q.used)
     }
     if(q.slot||q.used||q.id==='start'||n===2&&q.id==='find'&&!frame.hero.under)continue;
     const lit=q.id==='lever'||q.id==='landing'?s.link:q.id==='exit'?s.solved||n===1||n===16:q.id==='device';
     const hue=lit?'#84ffde':'#ffd67b';
     const yy=y-31+sin(t*2+x)*3;
     shine(x,yy,19+2*cos(t*4),hue);
     diamond(c,x,yy,6,'#12091f');diamond(c,x,yy,4,hue);diamond(c,x,yy,2,'#fffbcd')
   }
   const snow=terrain==='snow',hot=terrain==='forge',wet=terrain==='water';
   c.save();
   for(let i=0;i<(snow?285:144);i++){
     const w=pic.width,h=pic.height,dt=snow?-34:hot?33:7;
     const x=(i*271.741+sin(t+i)*7+(snow?t*12:0))%w,y=(i*384.117+h-t*dt%h)%h;
     c.globalAlpha=.42+.36*sin(t*1.9+i*1.31);
     box(c,R(x),R(y),i%5?2:3,hot?4:2,snow?'#fbffff':wet?'#8cffff':hot?'#ff9e38':'#ffec76')
   }
   c.restore()
 }
 function overlay(){
   if(n===9){
     for(const {x,y,w,h,rim} of pic.breeze?.fieldArt?.foreground||[]){
       if(!frame.party.some(v=>abs(v.x-x)<=w&&v.y>y-h&&v.y<=y))continue;
       c.save();c.translate(-cam.x,-cam.y);c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;
       c.clip(rim);c.globalAlpha=.8;c.drawImage(pic,0,0);c.restore()
     }
     return
   }
   if(n!==2)return;
   // Only re-cover the actual deck. Old painted-room rectangles used to
   // erase the actors on the rebuilt Sounding Glass and Saltmead paths.
   c.save();c.translate(-cam.x,-cam.y);c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;
   if(frame.party.some(v=>v.under&&v.y<560)){
     c.globalAlpha=.68;
     c.drawImage(pic,536,456,288,52,536,456,288,52)
   }else if(frame.party.some(v=>v.y>=458&&v.y<=502)){
     c.drawImage(pic,360,494,874,14,360,494,874,14)
   }
   c.restore()
 }
 const scene=GroveScene(api,p,s,{rooms,light,overlay,camera,people(){},intro:()=>false,drawPet:ReturnView(api,p,s,n,rooms).drawPet});
 function render(data){
   frame=data;let {hero,party,ride,near,hidden,age,pts,time:t}=data;
   const mob=pts.find(q=>q.slot);
   if(ride){
     const u=ride.t/ride.duration,d=(1-cos(PI*u))/2;
     if(n===2){
       const x=ride.a[0]*(1-d)+ride.b[0]*d,y=ride.a[1]*(1-d)+ride.b[1]*d;
       frame.hero=hero={...hero,x,y};party=party.map((a,i)=>({...a,x:x+[-10,-30,31,11][i],y:y+[-6,7,0,11][i],dir:ride.b[0]>x?'E':'W'}))
     }else if(d>.5){hero={...hero,x:ride.b[0],y:ride.b[1]};party=party.map((a,i)=>({...a,x:hero.x-15*i,y:hero.y}))}
   }
   scene.render({room:id,hero,party,near:near?.slot&&!hidden?near:null,targets:[],monsters:mob?[mob]:[],
     time:t,age:10,hidden:hidden||!!ride});
   if(hidden)return;
   if(ride){
     if(n!==2)box(c,0,0,960,540,'rgba(5,4,18,'+sin(PI*ride.t/ride.duration)+')');
     return
   }
   if(!near?.slot&&age<5){
     gradient(0,0,960,72,[[0,'#0a0817ec'],[1,'#0a081700']]);
     type(map.name,25,23,gold,0,564,2);hint(hint(702,21,'Y','Map'),21,'J','Journal')
   }
   if(near&&!near.slot&&(near.id!=='start'||age>2||hero.distance>10)){
     const y=hero.y*cam.z-cam.y>411?93:465;
     TideUI.banner(c,near.label,480,y)
   }
   if(data.fade)box(c,0,0,960,540,'rgba(6,4,16,'+min(1,data.fade*3)+')')
 }
 function atlas(hero,pts,goal){
   const points=[];
   for(const key of ['start','exit','device','lever','landing','find','chest','coins','monster']){
     const q=pts.find(v=>key==='monster'?v.slot:v.id===key);
     if(!q||!['start','exit','device'].includes(key)&&!s.seen?.[q.id])continue;
     const label={start:FieldPassages[n][2],exit:FieldPassages[n][3],device:DeepMechanism.titles[n],lever:map.shortcut,landing:'Near landing',
       find:s.found?DeepLetters[n].name:'Discovery',chest:'Strongbox',coins:'Purse',monster:'Patrol'}[key];
     points.push({...q,label})
   }
   api.chart({plan:rooms[id],hero,points,link:s.link?[nodes.lever,nodes.landing]:null},goal)
 }
 return {render,atlas}
};

