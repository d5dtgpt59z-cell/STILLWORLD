// A town keeps the same identity when its chapter and weather change.
window.Wayside=(()=>{
 'use strict';
 const {sin,cos,round:R,hypot,min,max}=Math;
 const towns={
 bay:['Net loft','#45cfc9','Nettie','I used to mend the nets here. See that blue thread? My sister tied the last knot.','a drying rack'],
 works:['Kiln walk','#ff9452','Ash','We built a little stove from a broken bucket. Now everybody brings a pot.','a communal oven'],
 wood:['Cap trail','#a6db79','Sedge','The white caps grew in a ring where I dropped them. I count them with my sister.','a mushroom bed'],
 lane:['Ribbon walk','#fa6471','Ada','My grandson can see the red cloth all the way from school.','a washing line'],
 rill:['Orange yard','#ffb548','Tom','Those sour oranges finally did someone a good turn. Try the marmalade.','a fruit stall'],
 abbey:['Ink stairs','#a6a7ff','Rue','My daughter printed her hand on the new sign. It points left, of course.','a printing bench'],
 pilgrim:['Whistle path','#f9ce56','Gil','My girl painted the trains in different colors. I can take the right one now.','a station shelter'],
 quay:['Kite walk','#fc8aaa','Kitty','Auntie untied my ribbon and put it on the tail. That kite flies straight now.','a kite stand'],
 sky:['Mirror ledge','#83eaff','Tern','The little mirror catches the first sun. My husband flashes it twice for breakfast.','a signal mirror'],
 city:['Paper cut','#7ca5ff','Elin','Both my fathers are learning to swim. We start at the shallow end.','a swimming jetty']
 };
 // Search only the walkable component of the main doorway. Keep the old
 // interaction radii clear, even on the narrow snow and terrace layouts.
 function trail(plan,open){
   const stops=Object.values(plan.stops),[x,y]=plan.stops.door;
   const q=[{x,y}],seen=new Set([x+','+y]);let best=null,score=0;
   for(let i=0;i<q.length;i++){
     const u=q[i],d=min(...stops.map(([a,b,r])=>hypot(a-u.x,b-u.y)-r));
     if(d>score){score=d;best=u}
     for(const [a,b] of [[16,0],[-16,0],[0,16],[0,-16]]){
       const x=u.x+a,y=u.y+b,k=x+','+y;
       if(x<10||y<24||x>=plan.width-10||y>=plan.height-8||seen.has(k)||!open(x,y)||!open(x-a/2,y-b/2))continue;
       seen.add(k);q.push({x,y,via:u})
     }
   }
   return score>40?best:null
 }
 function street(c,s,t,h,api){
   const id=s.route.id,data=towns[id],p=s.trail;
   if(!data||!p)return;
   const [,color]=data,done=api.flag('lanes_'+id+'_route'),fixed=api.flag('lanes_'+id+'_fixed');
   const {x,y}=p;c.save();
   const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   let j=0;
   for(let u=p;u&&j<6;u=u.via,j++){
     if(j%2===0)continue;
     c.globalAlpha=done?.7:.3+.21*sin(t*2-j);
     b(u.x-3,u.y-2,6,3,'#352138');b(u.x-2,u.y-4,4,3,color)
   }
   c.globalAlpha=1;c.translate(x,y-9);
   if(!done){
     b(-7,-4,14,7,'#392339');b(-5,-5,10,6,'#ffe39e');b(-1,-4,3,4,'#ba443a');
     const r=2+R(2*sin(4*t));b(7-r,-10,r*2+1,1,'#fff9c6');b(7,-10-r,1,r*2+1,'#fff9c6')
   }else{
     b(-22,5,44,5,'#140e245c');b(-4,-40,7,47,'#41223b');b(-2,-38,2,44,'#efa855');
     b(1,-38,21,13,'#41223b');b(2,-37,17,10,color);b(7,-34,8,4,'#fff6c4');
     if(fixed){
       // The waybill names the fixture. Keep its footprint beside the post.
       c.translate(x> s.plan.width/2?-34:34,0);c.scale(2,2);
       const ink='#281a38',wood='#a25231',rim='#ffca70',white='#fff4c5';
       function bar(x,y,w,h){
         b(x-1,y-1,w+2,h+2,ink);b(x,y,w,h,wood);b(x,y,w,1,rim)
       }
       b(-15,1,30,3,'#16132b66');
       if(id==='works'){
         for(let i=0;i<12;i++){
           const r=R(Math.sqrt(144-i*i));
           b(-r-1,-i,2*r+2,1,ink);b(1-r,-i+1,2*r-2,1,i%3===0?'#873437':'#e0884d')
         }
         b(-5,-6,10,8,ink);b(-3,-8,6,8,ink);bar(4,-18,3,9);
         for(let i=-3;i<=3;i++)b(i,-2-R(2*sin(t*5+i)),1,4,i%2?rim:'#ff532f')
       }else if(id==='wood'){
         for(let j=-1;j<=1;j++){
           c.save();c.translate(j*9,Math.abs(j)*4-6);bar(-1,-5,2,8);
           b(-6,-7,13,3,ink);b(-4,-10,9,4,color);b(-2,-11,5,1,white);b(-5,-7,11,2,'#51935e');b(1,-9,2,2,white);c.restore()
         }
       }else if(id==='bay'||id==='lane'){
         for(const x of [-12,11])bar(x,-15,2,17);
         for(let i=-11;i<12;i++){
           const y=-11-R(i*i/44);
           b(i,y,1,1,rim);
           if(id==='bay'){
             if(i%3===0)b(i,y+1,1,10,color);
             for(let j=0;j<3;j++)b(i,y+2+j*3,1,1,white)
           }else if(i%7!==0)b(i+R(sin(t+i*.3)),y+1,1,6+(i+14)%3,i<0?white:color)
         }
       }else if(id==='sky'||id==='quay'){
         bar(0,-15,2,17);
         for(let j=-7;j<=7;j++){
           const r=id==='sky'?R(Math.sqrt(55-j*j)):8-Math.abs(j);
           b(-r,-14+j,r*2+2,1,ink);b(1-r,-14+j,r*2,1,j<0?white:color)
         }
         if(id==='quay'){b(0,-22,1,16,wood);b(-7,-14,16,1,wood)}
         else b(-5+R(3*sin(t)),-17,2,6,white)
       }else if(id==='city'){
         for(let j=0;j<4;j++)bar(-12,-9+j*3,24,2);
         for(let i of [-10,8])bar(i,-14,2,18);
         for(let i=0;i<16;i++){const u=i*.393;b(4*R(2*cos(u))/2,-11+4*sin(u),2,2,i%4?white:'#ea5943')}
       }else{
         for(const i of [-10,9])bar(i,-14,2,16);
         bar(-12,-4,24,3);bar(-13,-15,26,2);
         if(id==='pilgrim'){b(-6,-13,12,6,ink);b(-4,-11,7,2,color);b(2,-12,1,4,white)}
         if(id==='abbey'){bar(-1,-18,2,10);bar(-6,-9,12,2);b(-5,-6,10,2,white)}
         if(id==='rill')for(let j=-2;j<3;j++){b(j*4-1,-8,3,3,color);b(j*4,-9,2,1,'#acdc63')}
       }

     }
   }
   c.restore()
 }
 const flights=new WeakMap();
 function field(c,p,h,t,front=false){
   const a=p.breeze;if(!a)return;
   const {props,unit,water,industrial,inside,dark,ripples,wheat}=a;
   c.save();c.scale(unit,unit);c.imageSmoothingEnabled=false;
   const bx=h.x/unit,by=h.y/unit;
   const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   if(!front)for(const [x,y] of wheat){
     const sway=R(1.45*sin(x*.19+y*.08-t*2.6));
     b(x+sway,y-3,1,3,'#f3bb54');b(x+sway,y-4,2,1,'#ffdf79')
   }
   if(!front)for(const [x,y,w] of ripples){
     const u=(t*.33+x*.13)%1;
     c.globalAlpha=.2+.55*sin(u*3.14);b(x+u*5,y,R(w*sin(u*3.14)),1,'#bbf8ff');b(x+4-u*4,y+2,3,1,'#68cde5')
   }
   c.globalAlpha=1;
   if(front&&!inside&&t&&(dark||!industrial)){
     const count=dark?36:13;
     for(let j=0;j<count;j++){
       const x=bx*.17+(j*137+t*(j%3+1))%(p.width/unit),y=by*.14+(j*79+t*(dark?-7:3)+p.height/unit*100)%(p.height/unit);
       const u=sin(t*1.4+j*.31);
       c.globalAlpha=.28+.18*u;
       if(dark){b(x,y,1,5,'#b2e6ff');b(x-1,y+2,3,1,'#fdffff')}
       else{b(x,y+u*3,3,1,'#f4cc77');b(x+1,y+u*3-1,2,1,'#bcd958')}
     }
   }
   c.globalAlpha=1;
   let flock=flights.get(p);if(!flock)flights.set(p,flock=new Map());
   for(const q of props){
     const {x,y,size:s,kind:k}=q,tree=['tree','fir','pear'].includes(k),d=hypot(x-bx,y-by);
     if(d>540)continue;
     if(front){
       if(tree&&by<y&&by>y-s*1.22&&Math.abs(bx-x)<s*.6){
         c.globalAlpha=.52;c.drawImage(q.img,x-R(s/2),y-R(s*45/48),s,s);c.globalAlpha=1
       }
       continue
     }
     if(tree){
       const wave=sin(t*1.8+x*.07);
       c.save();c.beginPath();c.rect(x-s/2,y-s,s,s*.63);c.clip();
       c.drawImage(q.img,x-R(s/2)+R(wave*s*.022),y-R(s*45/48),s,s);c.restore();
       for(let j=0;j<7;j++){
         const xx=x-s*.31+j*3,yy=y+(j%3);
         b(xx,yy-3,1,4,'#26444a');b(xx+R(wave),yy-4,1,2,'#a3c46e')
       }
       if(!inside&&x%3===0&&t){
         if(d<48&&!flock.has(q))flock.set(q,t);
         const u=t-(flock.get(q)??t);
         if(d>100&&u>5)flock.delete(q);
         if(u<2.6)for(let i=0;i<2;i++){
           const f=sin(19*u+i),xx=x+i*6+u*(33+i*15),yy=y-s*.73-i*3-u*55;
           b(xx,yy,3,2,'#22233b');b(xx-2,yy-f*2,3,1,'#ffedb3');b(xx+2,yy-f*2,3,1,'#ffedb3')
         }
       }
     }else if(k==='mill'){
       c.save();c.translate(x,y-s*20/48);c.scale(s/48,s/48);
       for(let j=0;j<4;j++){
         const a=t*.7+j*Math.PI/2-.56;
         for(let r=0;r<17;r++)for(let w=-1;w<(r>4?5:1);w++)
           b(cos(a)*r-sin(a)*w,sin(a)*r+cos(a)*w,1,1,w===-1||w===4?'#291b35':w<1||r%4===0?'#b75e32':'#ffe7a6')
       }
       b(-2,-2,5,5,'#542639');b(-1,-1,3,3,'#ffd173');c.restore()
     }else if(k==='hall'||k==='forge'){
       for(let j=0;j<4;j++){
         const v=(t*.29+j*.25+x)%1;
         c.globalAlpha=.33*(1-v);b(x+.18*s+v*9+3*sin(v*4+x),y-.73*s-v*28,3+R(v*5),3+R(v*4),'#ffdcbc')
       }c.globalAlpha=1
     }else if(['lightTower','beacon','chime','lamp'].includes(k)){
       c.globalAlpha=.66+.2*sin(t*6+x)+.1*cos(t*17);
       b(x-1,y-s*(k==='lightTower'?.72:k==='beacon'?.43:.17),3,2,'#fff2b1');c.globalAlpha=1
     }
   }
   c.restore()
 }
 function idle(c,q,t){
   if(q.walking||q.speed||q.hero==null||q.hero<0||!t||q.idle<1)return;
   const n=q.hero,u=sin(t*(1.45+n*.14)+n);
   c.translate(R(u*[0,1,1,2,0,1,0,2][n]),-R((1+u)*[1,.6,2,.7,.6,1,1.4,.8][n]));
   c.rotate(u*[.009,-.022,.02,-.015,.013,-.01,.024,-.023][n])
 }
 return {towns,trail,street,field,idle}
})();
