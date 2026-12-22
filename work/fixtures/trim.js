     // Recessed rails, mooring plates and an old compass in the timber.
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
           const v=oy+i*15-8;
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
