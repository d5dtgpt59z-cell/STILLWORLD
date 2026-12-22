   // Give the ground a larger pattern than the individual stamps.
   // Draw in survey pixels on the cached layer, before masking the paths.
   let grain=seed^0x732ab9;
   const roll=n=>floor(((grain=(imul(grain,1664525)+1013904223)>>>0)/4294967296)*n);
   const slab=industrial&&!inside&&!water,deck=inside||water;
   const wild=!deck&&!slab&&(field||forest),arena=id.startsWith('arena-');
   const stone=slab?(dark?['#3d3451','#766883','#82778b','#8c8292','#b8abb0']:['#433854','#837887','#928691','#a19699','#d2c1ae']):
     snow?['#617497','#a0b1c7','#b9cbd5','#c7dce1','#e2f5f5']:['#75494a','#ae7559','#bf8863','#ce956a','#f4c48b'];
   const fill=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
   if(deck){
     const boards=inside?['#783f37','#854034','#914535','#994e39','#a75b3d']:['#85503c','#985139','#a05b3d','#a76041','#ae6949'];
     fill(0,0,W,H,'#442437');
     for(let y=0;y<H;y+=7)for(let x=-roll(29);x<W;){
       const n=24+roll(26);
       fill(x,y,n-1,6,boards[roll(5)]);fill(x+1,y,n-3,1,'#f4ae6691');
       fill(x,y+5,n-1,1,'#53253b58');
       for(let j=0;j<5;j++)fill(x+1+roll(n-14),y+1+roll(4),2+roll(10),1,j%2?'#f7b56938':'#421e342f');
       if(!roll(4)){
         const a=x+9+roll(n-18);
         fill(a-2,y+2,7,2,'#6c3437a6');fill(a,y+2,3,1,'#462337');fill(a-1,y+4,5,1,'#f0a55d85')
       }
       for(const u of [x+2,x+n-4]){fill(u,y+2,1,2,'#4f2932');fill(u,y+2,1,1,'#e3a460')}
       x+=n
     }
   }else if(!wild){
     fill(0,0,W,H,stone[0]);
     for(let y=0;y<H;){
       const height=slab?12:7+roll(4);
       for(let x=-roll(16);x<W;){
         const width=slab?22:10+roll(11),a=width-1,b=height-1;
         fill(x,y,a,b,stone[1+roll(3)]);
         fill(x+1,y,a-2,1,stone[4]);fill(x,y+1,1,b-2,'#ffe6af50');
         fill(x,y+b-1,a,1,'#39203955');fill(x+a-1,y,1,b,'#31244144');
         for(let j=0;j<5;j++)fill(x+1+roll(a-4),y+1+roll(b-2),1+roll(3),1,j%2?'#fff1bf26':'#37213a23');
         if(slab){
           fill(x+2,y+2,a-4,1,'#43345150');fill(x+2,y+b-3,a-4,1,'#ffe8c030');
           for(const u of [x+2,x+a-3])for(const v of [y+2,y+b-3]){
             fill(u,v,1,2,'#41354f');fill(u,v,1,1,'#dfbb88')
           }
           if(!roll(14))for(let j=0;j<6;j++){
             fill(x+5+j*2,y+3,1,5,'#30294199');fill(x+5+j*2,y+8,1,1,'#ffe49e')
           }
         }else if(!roll(5)){
           const u=x+3+roll(a-7);
           for(let j=0;j<4;j++)fill(u+floor(j/2),y+j,1,1,'#5a344286')
         }
         x+=width
       }
       y+=height
     }
   }
   // Pool shade against banks and walls. Occasional broken paving,
   // leaf litter and mineral flecks cluster at the walkable boundary.
   for(let y=1;y<H;y++)for(let x=1;x<W;x++){
     if(!road(x,y))continue;
     if(!road(x,y-1))fill(x,y,1,1,'#ffe2a3');
     else if(!road(x,y-4)||!road(x-3,y))fill(x,y,1,1,'#28142d51');
     else if(!road(x,y-9)||!road(x-7,y)||!road(x+5,y))fill(x,y,1,1,'#2316342e');
     else if(!road(x,y+2))fill(x,y,1,1,'#ffd89084');
     if(wild&&(!road(x,y-7)||!road(x,y+6)||!road(x-6,y)||!road(x+6,y))&&!roll(13)){
       fill(x,y,4,2,dark?'#995443':'#858333');fill(x+1,y-1,2,2,dark?'#ed9556':'#b8bb56');
       fill(x-1,y-2,1,2,'#fce185')
     }
   }
