 // Joint coordinates and silhouettes are percentages of the original sprite.
 // Each entry gives a hinge, opening angle, travel, and the outline of a part.
 const arm=(x,y,d=1,a=14)=>[x,y,d*a,d*3,3,[x,y-10,x+9*d,y-15,50+51*d,y-19,50+51*d,101,x-d*4,101,x+d*4,y+19,x-d*6,y+6]];
 const jaw=(x,y,a=19)=>[x,y,a,1,3,[x,y,x+8,y+4,101,y+6,101,94,x+16,91,x-5,y+11]];
 const fin=(x,y,d,a=14)=>[x,y,d*a,d*3,-3,[x,y,50+51*d,y+18,50+51*d,-1,x-4*d,-1,x-6*d,y-12]];
 const fist=(x,y,d)=>[x,y,-d*12,d*4,6,[x,y-8,x+12*d,y-11,x+24*d,y+8,x+22*d,101,x-13*d,101,x-12*d,y+3]];
 const rigs={
   bridge:[arm(21,42,-1),arm(76,43,1,24),[49,43,9,0,5,[37,37,58,37,65,75,57,85,40,85,30,73]]],
   mine:[fist(39,67,-1),[68,51,-10,4,1,[63,50,75,33,101,25,101,72,81,72,69,67]]],
   stoker:[arm(22,45,-1),arm(77,49,1,21)],
   warden:[arm(24,53,-1),arm(76,53),[50,70,0,0,5,[41,68,58,68,59,85,51,100,40,85]]],
   tidebell:[jaw(69,43),[49,44,14,-3,-6,[-1,20,34,28,49,44,18,88,-1,88]],arm(72,63,1,9)],
   chorus:[fin(35,34,-1),fin(76,32,1),fist(38,60,-1)],
   winch:[[52,20,-21,4,-2,[49,11,71,-1,101,-1,101,54,73,48,69,31,57,31]],arm(25,62,-1)],
   clerk:[[56,61,16,4,2,[50,63,60,61,101,82,101,101,71,101]],arm(25,44,-1,10)],
   governor:[fist(39,64,-1),arm(81,54)],
   postmaster:[jaw(55,45,14),arm(26,63,-1,10)],
   leviathan:[jaw(70,29,22),[22,39,11,-3,-4,[-1,7,19,7,27,39,16,53,-1,62]]],
   briar:[fin(35,29,-1,12),arm(75,59)],
   diver:[arm(22,47,-1,12),arm(75,55,1,18)],
   conductor:[jaw(69,57,24),fist(42,70,-1),[49,32,-5,0,-4,[28,-1,71,-1,63,29,51,35,34,29]]],
   bailiff:[arm(75,31,1,17),[36,24,12,-3,1,[-1,11,36,19,39,31,20,52,-1,56]]],
   sentinel:[arm(22,55,-1),arm(75,55)],
   vow0:[jaw(64,48,21),fist(25,64,-1)],
   vow1:[jaw(68,45),fin(36,35,-1,19)],
   vow2:[arm(18,47,-1),arm(82,48)],
   vow3:[fin(39,41,-1,21),jaw(75,61,12)],
   vow4:[fist(33,65,-1),arm(78,55),[30,44,19,3,-1,[-1,-1,84,-1,84,28,60,24,37,46,16,44,-1,32]]],
   vow5:[arm(22,56,-1),arm(83,37,1,9)],
   vow6:[arm(22,55,-1),arm(79,55,1,22)],
   vow7:[fist(32,62,-1),arm(77,51),fin(37,33,-1,11)],
   starIron:[arm(22,56,-1),arm(75,37,1,19)],
   ring_veil:[arm(23,56,-1),jaw(72,44,15)],
   ring_pall:[arm(21,51,-1),arm(78,51)],
   ring_glass:[jaw(67,43,25),fin(43,39,-1,15)],
   crownDeep:[fist(26,62,-1),arm(79,44,1,21)],
   tidePet:[arm(24,52,-1,19),arm(76,52,1,22)],
   emberPet:[fin(57,42,-1,22),fin(78,37,1,12),fist(34,68,-1)],
   watchLight:[arm(27,53,-1),arm(75,56)]
 };
 for(const id of ['archive','archive2','archive3']){
   const parts=rigs[id]=[];
   for(const d of [-1,1]){
     const x=d<0?42:75,edge=d<0?-1:101;
     for(let j=0;j<3;j++){
       const y=30+j*9;
       parts.push([x,y,d*(j-1)*24,d*(6-j),j*3-4,[x,y-6,edge,j*21-1,edge,j*21+19,x,y+4]])
     }
     parts.push(arm(d<0?30:79,64,d,12))
   }
 }
 // Slice once per loaded texture. Each hinge owns its pixels exclusively.
 const cache=new WeakMap();
 function separate(pic,id){
   if(cache.has(pic))return cache.get(pic);
   const w=pic.width,h=pic.height;
   function layer(){
     const el=document.createElement('canvas');el.width=w;el.height=h;
     return el.getContext('2d')
   }
   const hull=layer();hull.drawImage(pic,0,0);
   const parts=rigs[id].map(([x,y,angle,dx,dy,poly])=>{
     const m=layer();m.beginPath();
     for(let i=0;i<poly.length;i+=2)m.lineTo(poly[i]*w/100,poly[i+1]*h/100);
     m.closePath();m.fill();
     m.globalCompositeOperation='source-in';m.drawImage(hull.canvas,0,0);
     hull.globalCompositeOperation='destination-out';hull.fill(new Path2D('M'+poly.map((v,i)=>v*(i%2?h:w)/100).join(' ')+'Z'));
     return {image:m.canvas,x,y,angle,dx,dy}
   });
   const rig={body:hull.canvas,parts};cache.set(pic,rig);return rig
 }
 function animate(c,pic,id,X,Y,W,H,t,load,hit,hurt,col){
   const {body,parts}=separate(pic,id);
   // A recessed iron chassis backs the open plates. Independent brass rams
   // bridge the pivot and the moving plate through its entire stroke.
   c.save();c.translate(X,Y);
   c.save();c.globalAlpha*=.84;c.drawImage(pic,W*.038,H*.045,W*.924,H*.91);
   c.restore();c.drawImage(body,0,0,W,H);
   parts.forEach(({image,x,y,angle,dx,dy},i)=>{
     const swing=.1*sin(t*3.2+i*1.8)+load*.79-hit*.44+hurt*.48;
     const a=angle*swing*PI/180,px=R(W*x/100),py=R(H*y/100);
     const u=R(dx*W*swing/100),v=R(dy*H*swing/100);
     if(Math.abs(swing)>.16){
       c.save();c.translate(px,py);c.rotate(Math.atan2(v,u));
       const len=Math.hypot(u,v);
       for(const [ink,r] of [['#180e1c',9],['#945638',6],['#ffca78',3],[col,1]]){
         c.fillStyle=ink;c.fillRect(-6,-r,len+13,2*r)
       }
       c.restore()
     }
     c.save();c.translate(px+u,py+v);c.rotate(a);
     c.drawImage(image,-px,-py,W,H);c.restore()
   });
   c.restore()
 }
 function discharge(c,id,x,y,X,Y,W,H,t,load,hit,col){
   const celestial=id.startsWith('archive'),steam=['conductor','stoker','mine','vow0','postmaster'].includes(id);
   c.save();
   if(steam){
     for(let j=0;j<12;j++){
       const u=(t*1.36+j*.233)%1;
       const px=X+W*(.35+.19*(j%2))-u*62,py=Y+H*(.19-.46*u);
       c.globalAlpha=(1-u)*(.18+load*.48);c.fillStyle=j%2?'#ffe6c0':'#c5bfd5';
       c.beginPath();c.arc(px,py,5+16*u+load*6,0,tau);c.fill()
     }
   }
   c.globalCompositeOperation='lighter';
   if(load>.04){
     c.globalAlpha=.8*load;
     const r=H*(.46-.31*load);
     for(let i=0;i<(celestial?12:5);i++){
       const a=t*2+i*tau/(celestial?12:5);
       c.save();c.translate(x,y);c.rotate(a);
       c.strokeStyle=col;c.lineWidth=celestial?3:2;c.beginPath();c.arc(0,0,r,0,celestial?.33:.76);c.stroke();
       c.fillStyle='#fff4c7';c.fillRect(r-3,-3,6,6);
       if(celestial)c.fillRect(r,0,r*1.25,2);
       else if(!steam){
         c.beginPath();c.moveTo(r,0);
         for(let j=1;j<=6;j++)c.lineTo(r*(1-j/6),j===6?0:13*sin(j*17+i+Math.floor(t*24)));
         c.stroke()
       }
       c.restore()
     }
   }
   if(hit>.02){
     c.translate(x,y);
     for(let j=0;j<26;j++){
       const a=(j*2.4),r=(1-hit)*H*.49+12+j%5*6;
       c.save();c.rotate(a);c.globalAlpha=hit*.88;
       c.fillStyle=j%3?col:'#fff2be';c.fillRect(r,0,9+j%6*7,2+j%2);c.restore()
     }
   }
   c.restore()
 }
