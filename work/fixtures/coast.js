   // Shoreward half of a district. The same city stamp and mooring vector
   // are used by the world survey. Paint only outside the collision mask.
   if(portChapter){
     const port=TideWorld.region(portChapter,id);
     const toward=port.dock?Math.sign(port.dock[0]-port.x):port.id==='city'?-1:0;
     const flood=['saltmead','siding','lock','wreck','path9','path12','path14'].includes(id);
     const rail=id==='siding'||id==='platform'||id==='path12';
     const ferry=id==='bellwalk'||id==='path15';
     const winter=id==='platform';
     const side=toward<0?-1:1;
     const coast=canvas(W,H),a=coast.getContext('2d');a.imageSmoothingEnabled=false;
     const block=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(R(x),R(y),w,h)};
     const stamp=(key,x,y,n)=>a.drawImage(mark(key),R(x-n/2),R(y-n*.94),n,n);
     const dockTint=dark?'#665067':'#957158',rim=dark?'#d2906d':'#f7cd88';
     // Trace the high-water line along the actual outline of this room.
     const north=new Int32Array(W);
     for(let x=0;x<W;x++){
       let y=0;while(y<H&&!road(x,y))y++;
       north[x]=y
     }
     const limit=field?R(H*.16):min(R(H*.42),max(56,Math.min(...north)));
     const quay=x=>{
       const t=(side>0?x:W-x)/W,step=R(x/18);
       const curve=R(4*Math.sin(step*.64)+2*Math.sin(step*.27));
       const shelf=limit-(flood?42:ferry?48:17);
       return max(14,min(north[x]-7,R(shelf+curve+(toward?(t<.16?26:t>.74?-14:0):0))))
     };
     const roofTone=({bay:'blue',rill:'teal',quay:'copper',pilgrim:'violet',lane:'snow',city:'red',ferry:'slate',line:'copper'})[port.id]||'blue';
     // A layered skyline replaces the flat strip above the embankment.
     const dusk=winter?['#646ea0','#bdaacd','#e6c6ad','#807e9f','#48496d']:dark?
       ['#252547','#855576','#e99266','#734868','#413450']:
       ['#295789','#74b8bf','#ffdb9a','#678495','#355568'];
     const sky=a.createLinearGradient(0,0,0,max(30,limit-28));
     sky.addColorStop(0,dusk[0]);sky.addColorStop(.62,dusk[1]);sky.addColorStop(1,dusk[2]);
     block(0,0,W,limit,sky);
     for(let j=0;j<26;j++)block(roll(W),roll(max(10,limit-35)),roll(33)+8,1+roll(2),'#ffe6ca55');
     for(let layer=0;layer<2;layer++){
       let r=0;
       for(let x=0;x<W;x++){
         r=max(-3,min(3,r+roll(3)-1));
         const u=R(.26*limit+layer*14+10*Math.sin(x*.025+layer*4)+6*Math.sin(x*.052)+r);
         block(x,u,1,max(1,limit-u),dusk[3+layer]);
         if(!layer&&winter&&u<limit*.23)block(x,u,1,5,'#dee3ee')
       }
     }
     for(let x=0;x<W;x++){
       const y=quay(x);
       a.clearRect(x,y,1,H-y);
       block(x,max(0,y-33),1,33,dark?'#574054':'#77755b');
       block(x,y-14,1,15,'#271d36');block(x,y-13,1,9,dockTint);
       block(x,y-15,1,2,rim);block(x,y-10,1,1,'#533847');
       block(x,y-5,1,2,'#493044');block(x,y,1,2,'#91bad4');
       if(x%12===0){block(x,y-17,3,17,'#312138');block(x,y-17,2,12,'#aa7050');block(x,y-17,3,2,rim)}
       if(x%8===0)for(let j=0;j<4;j++)block(x+j%2,y+3+j*2,6-j,1,j%2?'#8bbac85c':'#3b273f98')
     }
     // Rows of waterfront buildings. The farther street is cooler and
     // smaller. Clear a gap for the local landmark and keep windows lit.
     const landmark=R(W*(ferry?.82:toward<0?.72:toward>0?.28:.5));
     for(let x=0;x<W;x+=22)stamp('local-'+(roll(4)?'hall-slate':'fir-green'),x,quay(x)-32-roll(7),33+roll(12));
     block(0,0,W,max(1,limit-48),'#2b294859');
     for(let x=12;x<W;x+=42){
       const y=quay(x)-17;
       if(abs(x-landmark)<52)continue;
       if(ferry||flood){
         const key=x%5===0?'local-spire-slate':'local-hall-'+(x%3?'slate':roofTone);
         stamp(key,x,y,52);
       }else stamp(x%4?'local-hall-'+roofTone:winter?'local-fir-snow':'local-tree-green',x,y,55)
     }
     const markId=ferry?'archive':port.id;
     stamp(markId,landmark,quay(landmark)-11,min(83,max(26,quay(landmark)-12)));
     if(rail){
       const y=limit-34;
       for(let x=0;x<W;x+=7)block(x,y-3,4,16,'#533341');
       for(const v of [y,y+9]){block(0,v,W,3,'#271f33');block(0,v,W,1,'#cab29a')}
     }
     if(flood||ferry){
       for(let x=26;x<W;x+=88){
         const y=quay(x)+7;
         if(north[x]<y+17)continue;
         block(x,y-14,6,18,'#322237');block(x+1,y-13,2,14,'#b0765b');
         block(x,y-15,6,2,rim);block(x-4,y+4,13,1,'#8bc6d0');
         if(flood&&x%3===0){
           for(let j=0;j<14;j++){block(x-j,y+j,2*j+1,1,j%3?'#7f4850':'#b36450');block(x-j,y+j,j,1,j%3?'#ad6c50':'#d39e74')}
           block(x-17,y+14,34,1,'#9bced4');block(x-9,y+17,15,1,'#6681a9')
         }
       }
     }
     // A fixed line of fenders ties the apron to shore. Put the launch
     // on the seaward flank. No decorative craft on the playable surface.
     if(!field){
       const tie=R(W*(id==="dock"?.35:toward<0?.77:.22));
       const spanY=min(north[tie],north[tie+22]);
       if(spanY<H*.65)for(let j=quay(tie)-4;j<spanY-7;j++){
         block(tie,j,23,1,['#281b36','#ad7852','#836047','#735044'][j&3])
       }
       for(const x of [tie,tie+22]){
         const end=north[x];
         if(end>H*.65)continue;
         for(let j=quay(x)-4;j<end;j++){
           block(x,j,4,1,'#221931');block(x+1,j,2,1,j%7?'#a26a45':rim)
         }
       }
       if(spanY<H*.65){
         block(tie-1,spanY-9,27,5,'#22182f');block(tie,spanY-8,25,1,rim);
         for(let j=0;j<4;j++)block(tie+j*6,spanY-7,3,2,'#dc995c')
       }
       const west=ferry||toward<0,baseX=west?8:W-9;
       let edge=baseX,y=R(H*.63);
       while(edge>0&&edge<W-1&&!road(edge,y))edge+=west?1:-1;
       if(!winter&&abs(edge-baseX)>41&&abs(edge-baseX)<W*.35){
         stamp('local-skiff-'+roofTone,edge+(west?-24:24),y+14,54)
       }
     }
     a.globalCompositeOperation='destination-out';a.drawImage(mask,0,0);
     c.drawImage(coast,0,0);
     // Recessed rails, mooring plates and an old compass in the timber.
     if(winter){
       for(let x=0;x<W;x++){
         let v=H-1;while(v>0&&!road(x,v))v--;
         if(!v)v=R(H*.8);
         if(v>=H-11)continue;
         box(x,v+11,1,H,'#667293');box(x,v+13,1,H,'#b1c3d8');
         box(x,v+15+R(4*Math.sin(x*.08)),1,H,'#d2dfea');
         if(x%8===0)box(x,v+17+roll(13),4,1,'#e7f4ff')
       }
       for(let x=10;x<W-10;x+=21){
         if(road(x,H-23)||road(x,H-55))continue;
         const size=32+roll(19);
         c.drawImage(mark('local-fir-snow'),x-size/2,H-size+roll(12),size,size)
       }
     }
     if(!field){
       const deckArt=canvas(W,H),b=deckArt.getContext('2d');
       const plank=(x,y,w,h,k)=>{b.fillStyle=k;b.fillRect(R(x),R(y),w,h)};
       const ox=R(W*.5),oy=R(H*.62);
       for(let x=0;x<W;x++)for(let y=0;y<H;y++){
         if(!road(x,y))continue;
         if(!road(x-5,y)||!road(x+5,y))plank(x,y,1,1,'#3a1b326e');
         if(road(x,y-8)&&!road(x,y-9)||road(x,y+7)&&!road(x,y+8))plank(x,y,1,1,'#ffe29e97')
       }
       if(rail){
         for(let i=0;i<2;i++){
           const v=R(H*(id==='platform'?.455:.865))+i*12;
           plank(0,v-1,W,6,'#27172aa1');plank(0,v,W,3,'#6b5b61');plank(0,v,W,1,'#e3c69a');
           for(let x=0;x<W;x+=12){plank(x,v-2,3,7,'#593841');plank(x+1,v,1,3,'#dcbd81')}
         }
       }else if(port.dock&&road(ox,oy)&&!flood){
         b.save();b.globalAlpha=.48;
         for(let y=-32;y<=32;y++)for(let x=-32;x<=32;x++){
           const r=Math.hypot(x,y);
           if(abs(r-30)<.7||abs(r-26)<.7)plank(ox+x,oy+y,1,1,'#ffe191');
           if(abs(r-28)<1.2)plank(ox+x,oy+y,1,1,'#461d35')
         }
         for(let n=0;n<8;n++){
           const a=n*Math.PI/4,span=n%2?17:28;
           for(let j=0;j<span;j++)for(let k=-4+j*4/span;k<4-j*4/span;k++)
             plank(ox+j*Math.cos(a)-k*Math.sin(a),oy+j*Math.sin(a)+k*Math.cos(a),1,1,k<0?'#ffe191':'#411934')
         }
         b.restore()
       }
       b.globalCompositeOperation='destination-in';b.drawImage(mask,0,0);c.drawImage(deckArt,0,0);
     }
     // Tie the framing to the deck rather than scattering crates in the sea.
     if(!field)for(let x=18;x<W-12;x+=34){
       const y=north[x];
       if(y>H*.62||y<26||abs(north[x-8]-y)>6||abs(north[x+8]-y)>6)continue;
       box(x-2,y-7,6,10,'#251a33');box(x-1,y-6,3,8,'#ae6642');box(x-2,y-7,6,2,'#edb56b')
     }
   }
