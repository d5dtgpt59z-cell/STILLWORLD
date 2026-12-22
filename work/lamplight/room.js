   if(id==='city'){
     const a=ax(left+(right-left)*612/844),b=ay(back);
     for(let j=0;j<3;j++)box(a-11+j*9,b-17+R(sin(t*3+j)*2),4,9,color);
     lamp(a,b-14,17+5*sin(t*3),color);
     if(abs(x-670)<80&&y>338&&!hidden&&!film)type('W   Inspect',a,b-62,paper,.5,183)
   }
   if(id==='loft'||id==='relay'){
     const wired=id==='relay',lit=flag(wired?'echoRoute':'lostMail'),base=ay(back);
     const brass=wired?'#4786ac':'#bc6b38',rim=wired?'#afffff':'#ffdc91';
     box(ox,ay(.1),w,base-ay(.1),'#110f21');
     for(let i=0;i<17;i++){
       const px=ax(.02+i*.057);
       box(px,ay(.12),6,base-ay(.12),brass);
       for(let j=0;j<5;j++){
         const py=base-44-j*41;
         box(px+6,py,54,38,wired?'#172a47':'#432238');
         box(px+6,py+35,54,3,brass);
         if(wired){
           box(px+25,py,5,40,'#417097');
           if(lit||((i+j+floor(t*3))%5===0)){box(px+19,py+14,16,5,rim);lamp(px+26,py+15,20,color)}
         }else{
           const n=(i*13+j*17)%6;
           for(let l=0;l<n;l++)box(px+11+l%2*4,py+29-l*5,39,4,['#e6ab77','#936268','#c78650'][l%3])
         }
       }
     }
     for(const f of [.31,.5,.69]){
       const a=ax(f),b=base-90;
       for(const [radius,col] of [[70,'#100e22'],[65,brass],[60,'#261933'],[52,'#100e21']]){
         c.fillStyle=col;c.beginPath();c.arc(a,b,radius,0,7);c.fill()
       }
       for(let i=0;i<12;i++){
         const angle=i*Math.PI/6+(lit?0:t*(f===.5?-1:1));
         for(let r=14;r<=53;r+=4)box(a+cos(angle)*r-3,b+sin(angle)*r-3,6,6,r%8===2?brass:rim)
       }
       box(a-12,b-12,24,24,lit?mint:rim);lamp(a,b,41,lit?'#68fce8':color)
     }
     box(ox,base-14,w,12,brass);box(ox,base-14,w,3,rim)
   }
   if(id==='camp'&&flag('leaveLamp')){
     const a=ax(.48),b=ay(.53);
     box(a,b-86,6,90,'#402024');box(a,b-86,31,5,'#402024');box(a+17,b-79,12,23,'#ffdf9d');lamp(a+24,b-68,48+sin(t*4)*4,'#ff932e')
   }
