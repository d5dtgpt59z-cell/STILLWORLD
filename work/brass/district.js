   // Road district, in native survey pixels. Keep all ten authored stops.
   if(id==='district'){
     const bend=y=>R(438+11*Math.sin((y-185)*.036)+Math.max(0,y-198)*.6);
     const edge=(x,y)=>x<102+R(23*Math.sin(y*.031)+.11*(y-144))||abs(x-bend(y))<20;
     const stream=canvas(W,H),sc=stream.getContext('2d');
     for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16)sc.drawImage(sheet,roll(16)*16,80,16,16,x,y,16,16);
     const sw=sc.getImageData(0,0,W,H),background=c.getImageData(0,0,W,H);
     const dest=new Uint32Array(background.data.buffer),src=new Uint32Array(sw.data.buffer);
     for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(edge(x,y)&&!road(x,y)&&!road(x,y-8))dest[x+y*W]=src[x+y*W];
     c.putImageData(background,0,0);
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       if(!edge(x,y)||road(x,y)||road(x,y-8))continue;
       for(const s of [-1,1]){
         if(edge(x+s,y))continue;
         for(let j=0;j<8;j++)if(!road(x-s*j,y))box(x-s*j,y,1,1,['#45334b','#8f674d','#e3ba81','#f9e4af','#68c7c6','#4cb1ba','#3592ac','#26759c'][j])
       }
       if(!roll(162))box(x,y,roll(6)+2,1,'#72c2d7')
     }
     function beam(x,y,w){
       box(x,y,w,6,'#402739');box(x+1,y+1,w-2,3,'#9b5e3e');box(x+1,y+1,w-2,1,'#f4bb6e');
       for(let i=x;i<x+w;i+=15){box(i-1,y-4,4,11,'#352037');box(i,y-3,2,8,'#ad7350');box(i,y-4,3,2,'#ffe8ab')}
     }
     // The bell stands above the river crossing.
     for(let x=413;x<455;x+=4){
       box(x,174,4,23,'#523341');box(x,174,3,22,'#b86d44');box(x,174,1,22,'#e8ac69');
       box(x+1,177,1,1,'#3a2538');box(x+1,193,1,1,'#3a2538')
     }
     beam(413,169,44);beam(413,194,44);prop(438,171,'quaybell',38,'gold');reserve(440,163,27);
     // Four roofless houses clustered around a weed-grown lane.
     for(let j=0;j<4;j++){
       const a=340+(j%2)*43,b=91+floor(j/2)*42+(j%2)*4;
       reserve(a+16,b+15,22);
       box(a,b,35,25,'#39323880');box(a+2,b+3,31,19,'#827054');
       for(let i=0;i<44;i++)box(a+3+roll(27),b+4+roll(16),3,2,['#746046','#604944','#959346','#ae965e'][roll(4)]);
       function block(u,v,h){
         box(u+2,v+1,6,3,'#3026406e');box(u,v-h,6,h+2,'#34283a');
         box(u,v-h,5,h+1,'#79584b');box(u,v-h,5,2,'#cfaa79');box(u,v-h,3,1,'#f4d7a4');
         if(!roll(3))box(u,v-h,3,2,'#749744')
       }
       for(let i=0;i<6;i++){
         if(i!==j+1)block(a+6*i,b,2+roll(5));
         if(i!==2&&i!==3)block(a+6*i,b+22,2+roll(3));
         if(i<5){block(a,b+4*i,3+roll(4));block(a+30,b+4*i,2+roll(4))}
       }
       // Each threshold has one shallow front step, with a cracked corner.
       box(a+11,b+22,14,6,'#543d47');box(a+11,b+22,13,4,'#b79a7d');box(a+11,b+22,13,1,'#ffe6b5');
       box(a+20,b+22,1,2,'#695262');box(a+19,b+24,1,2,'#695262');
       if(j===0||j===3){block(a+4,b+6,12);block(a+5,b+5,14);box(a+4,b-10,8,2,'#633e43')}
       for(let i=0;i<14;i++){
         const u=a+roll(35),v=b+24+roll(9);
         box(u,v,4,1,'#48394183');box(u,v-1,2,1,'#4a713a');dotLeaf(u+1,v-2)
       }
     }
     function dotLeaf(x,y){box(x,y,2,1,'#d8d75c')}
     // The pear wall, mine and telegraph follow the upper spur.
     for(let j=0;j<5;j++)prop(181+j*18,131+j%2*11,'pear',32+roll(6),'green');
     for(let j=0;j<16;j++){
       const u=181+j*5,v=150-j%2;
       box(u,v,5,6,'#453544');box(u,v,4,5,'#a17e66');box(u,v,4,2,'#e7bf81');box(u,v,2,1,'#809839')
     }
     reserve(216,136,39);prop(315,119,'wire',43);reserve(315,116,20);
     for(let j=0;j<11;j++){
       const xx=193+j*12;
       prop(xx,32+roll(15),'stone',36+roll(30),'slate');
       if(j%2===0)prop(xx+4,50+roll(9),'fir',29+roll(15),'green')
     }
     for(let i=0;i<48;i++){
       const xx=254+i,yy=59+i*.865+6*Math.sin(i*.065);
       box(xx,yy,1,1,'#211934');box(xx,yy+2,1,1,'#915135')
     }
     prop(256,73,'mill',72,'copper');reserve(256,55,35);
     prop(159,171,'lightTower',72,'blue');reserve(159,151,27);
     prop(53,191,'skiff',65,'blue');prop(112,235,'stone',39,'slate');
     prop(294,166,'arrow',38,'green');reserve(294,167,15);
     // A small postal lodge at the sorting gate, with its own letter slot.
     prop(245,273,'hall',68,'red');prop(273,279,'postbox',30,'red');reserve(247,255,33);prop(315,284,'sorting',74,'red');reserve(315,262,30);
     for(let x=364;x<438;x+=2)for(let y=224;y<262;y+=5){
       if(edge(x,y)||road(x,y+6)||x<371+roll(6)&&y<237||x>428+roll(9)&&y>246)continue;
       const b=y+roll(5);if(roll(9)===0)continue;
       box(x,b,2,6,'#815235');box(x,b-2,1,7,'#e8a331');box(x,b-3,2,3,roll(3)?'#e5a145':'#ffe290')
     }
     beam(372,263,61);prop(416,265,'rail',34,'gold');reserve(401,244,40)
   }
