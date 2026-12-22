// Venn. Original 160x144 drawings are the model sheet. Hands and shins
// rotate on their own pins. Foot positions are independent of the chest.
// All angles below are in degrees and all distances are source art pixels.
'use strict';
module.exports=function buildVenn({sheet,createCanvas}){

 const D=Math.PI/180, {round:R,sin,cos}=Math;
 const ink='#110c20',twill='#292036',boot='#432737';
 const art=Array.from({length:8},(_,i)=>{
   const pic=createCanvas(160,144);
   pic.getContext('2d').drawImage(sheet,i%4*160,(i>>2)*144,160,144,0,0,160,144);
   return pic
 });
 function path(c,p){
   c.beginPath();c.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
   c.closePath()
 }
 function piece(id,poly,remove=[]){
   const pic=createCanvas(160,144),c=pic.getContext('2d');
   c.save();path(c,poly);c.clip();c.drawImage(art[id],0,0);c.restore();
   c.globalCompositeOperation='destination-out';
   for(const cut of remove){path(c,cut);c.fill()}
   return pic
 }
 // Register the neck at the knot. Keep the original hairline, face,
 // shoulder clasp and the fold of red cloth over the back shoulder.
 const h=[42,8,101,8,100,47,91,50,89,56,87,60,81,64,76,62,73,61,69,62,64,61,59,56,48,53];
 const far=[36,71,59,71,63,76,67,77,68,85,63,88,35,91];
 const near=[100,78,105,75,110,76,111,84,114,88,113,96,109,99,103,97,99,94,99,88,102,85];
 const head=piece(0,h),frontFist=piece(0,far),rearFist=piece(0,near);
 const chest=piece(0,[54,59,80,45,96,55,98,61,110,73,109,82,100,88,103,97,98,101,90,102,85,100,83,96,78,100,70,97,60,92,58,89,60,86,58,79,55,74],[h,far,near]);
 const mantle=piece(0,[87,50,98,43,159,45,159,134,121,126,118,114,115,102,110,97,112,88,108,78,97,69,94,60]);
 const tail=piece(0,[71,104,83,102,93,109,104,134,67,136,68,117]);
 const lowBoot=piece(0,[26,111,45,111,47,104,56,104,61,107,63,110,61,115,54,123,54,142,26,143]);
 const highBoot=piece(0,[99,114,104,111,110,107,114,107,117,110,117,117,132,131,132,141,101,141,103,123]);
 const legL=piece(0,[43,96,56,88,67,90,76,95,78,101,63,111,58,110,48,106,43,104]);
 const legR=piece(0,[82,97,100,92,111,93,116,103,114,108,105,115,95,110,86,105]);
 const strikeCape=[97,23,159,22,160,140,144,130,128,99,116,93,110,87,110,80,106,74,98,67];
 const punch=piece(5,[35,14,108,15,135,113,146,142,31,143,28,85,35,74,35,57,39,47,45,47,42,14],[strikeCape]);
 const unfurled=piece(5,strikeCape);
 const guarding=piece(1,[20,25,94,34,113,110,120,140,34,140,23,121]);
 const guardCape=piece(1,[92,54,148,46,148,139,119,139,113,116,109,100,98,86,86,80,91,72]);
 const knelt=piece(6,[7,50,64,50,83,66,104,76,159,132,151,143,3,144]);
 const billow=piece(6,[61,62,74,36,154,26,157,109,100,97,95,93,100,89,103,82,93,78,86,82,80,87,74,84]);
 const saluting=[85,8,109,8,106,43,100,61,94,61,89,54,89,43,90,38,90,27,85,22];
 const victoryLeft=[60,80,62,87,53,104,16,129,16,87];
 const victoryRight=[96,52,143,49,141,120,102,119,98,99,96,90];
 const won=piece(7,[10,6,146,6,146,144,10,144],[saluting,victoryRight,victoryLeft]);
 const salute=piece(7,saluting),coatL=piece(7,victoryLeft),coatR=piece(7,victoryRight);
 const hit=piece(2,[12,46,78,47,84,15,146,15,146,141,12,141]);
 const down=art[3];
 let c;
 function pin(pic,px,py,x=px,y=py,angle=0){
   c.save();c.translate(R(x),R(y));c.rotate(angle*D);
   c.drawImage(pic,-px,-py);c.restore()
 }
 function joint(x,y,X,Y,w,col,line=ink){
   c.lineCap='round';
   for(const [r,k] of [[w+3,line],[w,col]]){
     c.strokeStyle=k;c.lineWidth=r;c.beginPath();c.moveTo(R(x),R(y));c.lineTo(R(X),R(Y));c.stroke()
   }
 }
 function pixel(x,y,w,h,k){c.fillStyle=k;c.fillRect(R(x),R(y),w,h)}
 function stance(o={}){
   const {x=0,y=0,s=0,headTilt=0,hx=0,hy=0,eye=false,cloth=0,tailAngle=0,
    knee=0,toe=0,lead=0,back=0,frontX=0,frontY=0,backX=0,backY=0,
    elbow=0,hand=0,dx=0,dy=0,rx=0,ry=0,trail=false,foot=0}=o;
   // Stance, weight transfer, then free flight. The angles of the
   // swinging legs change only when the corresponding sole has lifted.
   const PX=80+x,PY=95+y;
   pin(tail,83,106,83+x,104+y,tailAngle);
   const K=54+knee+frontX,J=109+toe+backX,U=110+frontY,V=112+backY;
   const ax=PX-10,ay=PY+1,bx=PX+11,by=PY+2;
   joint(PX-12,PY,PX+13,PY+1,17,twill);
   joint(ax,ay,K,U-4,15,twill);joint(bx,by,J,V-4,16,twill);
   const a=Math.atan2(U-4-ay,K-ax)/D-146,b=Math.atan2(V-4-by,J-bx)/D-36;
   pin(legL,54,106,K,U-4,a);pin(legR,109,109,J,V-3,b);
   pin(lowBoot,53,110,K,U,lead);pin(highBoot,109,112,J,V,back+foot);
   c.save();c.translate(PX,PY);c.rotate(s*D);c.translate(-80,-95);
   if(trail)pin(unfurled,101,61,96,63,cloth);
   else pin(mantle,93,62,93,62,cloth);
   joint(69,74,66+dx,82+dy,9,'#392435');
   pin(frontFist,65,82,65+dx,82+dy,elbow);
   joint(94,70,105+rx,80+ry,10,twill);
   joint(75,56,77,71,11,boot);
   joint(71,72,90,72,18,twill);
   joint(70,86,93,86,17,twill);
   pin(chest,80,95);
   pin(rearFist,105,79,105+rx,79+ry,hand);
   c.save();c.translate(76+hx,60+hy);c.rotate(headTilt*D);c.translate(-76,-60);
   c.drawImage(head,0,0);
   if(eye){
     pixel(66,51,5,2,'#d47853');pixel(67,52,4,1,'#56233b');pixel(69,53,2,1,'#faa263')
   }
   c.restore();c.restore()
 }
 function defend(y,theta,cloth){
   c.save();c.translate(79,131);c.rotate(theta*D);c.translate(-79,-131);
   pin(guardCape,91,74,91,74+Math.min(y,0),cloth);
   // Support the knees even as the shoulders dip.
   c.drawImage(art[1],46,111,74,26,46,111,74,26);
   c.save();c.beginPath();c.rect(0,0,160,116);c.clip();
   pin(guarding,80,80,80,80+y);
   c.restore();c.restore()
 }
 function salutePose(lift,wind){
   pin(coatL,59,86,59,86,wind);
   pin(coatR,94,64,94,64,-wind);
   joint(87,52,94,52,9,twill);
   pin(won,80,134);
   pin(salute,92,52,92,52,lift)
 }
 function plant(angle){
   pin(billow,75,83,75,83,angle);
   pin(knelt,80,134)
 }
 function rush(i,returning){
   // Load, coil, drive off the rear foot, extend the palm, check the
   // advance, spring back and catch the landing on one hand.
   switch(i){
     case 0: if(returning)defend(2,0,-7);else stance();break;
     case 1: if(returning){defend(-2,0,-14);break}stance({x:3,y:2,s:3,elbow:29,rx:1,hand:15,headTilt:-3,cloth:3});break;
     case 2: if(returning){stance({y:4,s:-8,headTilt:5,elbow:56,dx:-4,hand:72,cloth:-20,trail:true});break}stance({x:5,y:5,s:4,headTilt:3,elbow:45,dy:-1,rx:3,hand:36,cloth:7});break;
     case 3: if(returning)plant(4);else pin(art[4],80,134,72,134);break;
     case 4: stance({x:0,y:6,s:-13,headTilt:10,dx:1,dy:4,elbow:8,hand:-52,ry:-3,cloth:-19,trail:true,frontY:-7,knee:-1});break;
     case 5: stance({x:-3,y:2,s:-19,headTilt:12,elbow:11,dy:-2,hand:-63,ry:-1,lead:11,frontY:-14,frontX:1,back:-26,backY:-4,cloth:-7,trail:true});break;
     case 6: stance({x:-4,y:1,s:-15,headTilt:9,elbow:32,dx:-4,dy:-3,hand:17,lead:22,frontX:1,frontY:-15,back:-40,backY:-8,cloth:1,trail:true});break;
     case 7: pin(unfurled,98,64,98,63,-8);pin(punch,80,96,80,96,-4);break;
     case 8: pin(art[5],80,134);break;
     case 9: pin(unfurled,98,64,98,64,8);pin(punch,80,96);break;
     case 10: stance({x:-5,y:5,s:-16,headTilt:7,dx:-6,dy:1,elbow:20,hand:-34,ry:0,cloth:4,trail:true});break;
     case 11: stance({x:-1,y:5,s:-8,headTilt:6,elbow:21,dy:4,hand:-40,ry:1,cloth:-17,trail:true});break;
     case 12: stance({s:8,headTilt:-4,dx:-5,dy:-5,elbow:18,hand:32,lead:23,frontX:-3,frontY:-5,back:-35,backY:-14,backX:-5,cloth:12});break;
     case 13: stance({s:4,headTilt:-4,dx:0,dy:-5,elbow:39,hand:45,lead:5,frontX:6,frontY:-10,back:-7,backY:-5,backX:1,cloth:6});break;
     case 14: plant(-3);break;
     case 15: pin(art[4],80,134,72,134);break
   }
 }
 // A blow catches him across the shoulders, then his knees buckle.
 // The front hand catches his weight just before his body follows.
 function tumble(i){
   if(i===0)pin(hit,83,133,86,131,-6);
   if(i===1)pin(hit,83,133,89,133,4);
   if(i===2)stance({x:6,y:2,s:14,headTilt:8,hand:-8,elbow:-31,cloth:-22,trail:true,frontY:-5});
   if(i===3)stance({x:3,y:9,s:-8,headTilt:-7,hand:-41,elbow:-44,cloth:-22,trail:true,dy:5});
   if(i===4){c.save();c.translate(6,0);plant(-10);c.restore()}
   if(i===5)plant(2);
   if(i>=6)pin(down,80,134,80,i===6?132:134)
 }
 function hurt(i){
   if(i<4){
     const a=[-6,0,4,0][i];pin(hit,83,133,87,i===0?131:133,a)
   }else if(i===4)stance({x:4,y:2,s:10,headTilt:9,hand:-12,elbow:-24,cloth:-23,trail:true,frontY:-7});
   else if(i===5)pin(art[4],80,134,72,134);
   else stance({y:[5,3,1][i-6],s:[-6,-4,-2][i-6],headTilt:-2,elbow:7,hand:15,cloth:(i-8)*4,eye:i===6})
 }
 return function draw(ctx,clip,i,n){
   c=ctx;
   const p=i*2*Math.PI/n;
   switch(clip){
    case 'idle':{
      const k=R(1.4*sin(p));
      stance({y:k,hy:R(.88*sin(p-.9)),hx:R(.82*sin(p+.3)),headTilt:R(1.5*sin(p-.8)),
        elbow:R(5*sin(p+.1)),dy:-k,hand:R(4*cos(p+.8)),ry:-k,
        cloth:R(4*sin(p*2-.82)+3*cos(p)),tailAngle:R(7*sin(p*2)),eye:i===16});break
    }
    case 'attack':case 'skill':rush(i,clip==='skill');break;
    case 'brace':
      if(i<3)stance({y:2*i,elbow:i*21,dy:-2*i,hand:32*i,rx:-3*i,ry:2*i,cloth:2*i});
      else defend([-2,0,3,1][i-3],0,[1,4,6,3][i-3]);break;
    case 'guard':defend(R(sin(p)),0,R(5*cos(p+.2)));break;
    case 'block':defend([2,3,4,3,1,0][i],0,[-6,-13,-10,-5,1,3][i]);break;
    case 'tonic':{
      const d=sin(i*Math.PI/(n-1)),raise=sin(i*2*Math.PI/(n-1));
      stance({s:R(-6*d),y:R(d*2),headTilt:R(8*d),dx:R(-6*d),dy:R(-10*d),elbow:R(52*d+15*raise),rx:R(-3*d),hand:R(46*d+10*raise),cloth:R(-4*d-5*raise)});break
    }
    case 'hurt':hurt(i);break;
    case 'fall':
      tumble(i);
      break;
    case 'rise':
      if(i<2)pin(down,80,134,80,134-2*i);
      else if(i<=4)plant(8-i*3);
      else if(i===5)pin(art[4],80,134,72,134);
      else hurt(i);break;
    case 'win':
      if(i<3)stance({y:i*2,elbow:i*19,hand:i*22,cloth:-i*4});
      else salutePose([98,68,30,2,-6,-3,1][i-3],[11,8,3,0,6,5,4][i-3]);break;
    case 'cheer':salutePose(R(3*sin(p)),R(5*cos(p)));break
   }
 }
};
