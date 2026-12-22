// All foreground cut lines were traced for this particular room. Plate coordinates.
window.TideLight=(()=>{
 const {sin,cos,PI,round,min,max,exp}=Math,cl=x=>min(1,max(0,x));
 const face=new Path2D('M691 0 L975 0 Q1056 63 1053 165 Q1052 259 973 334 L950 329 L943 326 L944 318 L940 301 L933 298 L928 279 L918 278 L912 302 L904 309 L904 327 L897 334 L892 329 L893 296 L888 286 L881 299 L877 332 L850 335 L830 329 L805 333 L776 328 L750 332 L747 341 L710 334 L688 324 Q612 254 615 160 Q616 65 691 0Z');
 const bell=new Path2D('M1175 141L1206 142L1206 146Q1227 151 1229 162L1232 193L1235 206L1235 245Q1226 252 1199 253L1199 266L1195 270L1195 283L1187 284L1187 270L1180 266L1180 252Q1144 253 1130 244L1134 231L1140 224L1145 215L1152 196L1157 161Q1160 151 1175 146Z');
 const cord=new Path2D('M1236 93L1245 88L1246 335L1252 344L1249 362L1256 387L1226 387L1233 363L1231 348L1236 341Z');
 const bellShade=new Path2D('M1173 143L1209 143L1209 145Q1231 150 1231 162L1237 200L1245 219L1257 240L1257 247L1236 252Q1225 255 1202 255L1202 269L1197 275L1197 285L1185 285L1185 271L1178 268L1178 255Q1141 255 1128 245L1132 230L1139 221L1144 212L1150 194L1155 160Q1157 151 1173 145Z');
 function halo(c,x,y,r,color,strength){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=cl(strength);
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.32,color+'70');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function line(c,x,y,X,Y,color,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function overlay(c,img,p,x,y,w,h){c.save();c.clip(p);c.drawImage(img,x,y,w,h,x,y,w,h);c.restore()}
 function hand(c,x,y,angle,len,width){
  c.save();c.translate(x,y);c.rotate(angle);
  const form=new Path2D('M -5 -10 L-2 -43 L-4 -68 L-8 -73 L-3 -79 L0 -100 L3 -79 L8 -73 L4 -68 L2 -43 L5 -10 Z');
  c.scale(width,len/100);c.lineWidth=2.8;c.strokeStyle='#211123';c.stroke(form);
  const m=c.createLinearGradient(-5,0,5,0);m.addColorStop(0,'#92502a');m.addColorStop(.38,'#ffed8d');m.addColorStop(.55,'#e5a444');m.addColorStop(1,'#86471b');c.fillStyle=m;c.fill(form);
  c.fillStyle='#5c2e26';c.beginPath();c.arc(0,-73,2.5,0,2*PI);c.fill();c.restore()
 }
 function vista(c,im,s){
  const x=835,y=165,t=s.reduced?0:s.time;
  let dx=round(-24*s.cam.px),dy=round(-6*s.cam.py);
  const a=im.sea;
  // The open horizon, sunlight and ocean have their own depth and timing.
  c.save();c.clip(face);
  c.drawImage(a,549+dx,-33+dy,560,373);
  const floor=191+dy;
  const ex=549+dx,ey=-33+dy;
  c.fillStyle='#154277';c.fillRect(548,336,580,15);
  for(let j=239;j<383;j+=2){
    const dy1=(j-239)/144,ox=round((2+dy1*4)*sin(j*.16+t*1.7)+2*sin(j*.6-t*2.6));
    c.drawImage(a,0,j*a.height/373,a.width,2.08*a.height/373,ex+ox,ey+j,560,2.18)
  }
  // Reflections narrow toward the far shore.
  for(let i=0;i<52;i++){
    const p=(i*7.41)%1,yy=floor+6+p*118;
    const xx=ex+171+sin(i*2.6+t*.52)*(8+60*p),power=cl(.38+.48*sin(i*3.81+t*2));
    c.globalAlpha=power;c.fillStyle='#ffde7d';c.fillRect(round(xx),round(yy),3+round(p*11),1.5);
  }
  c.globalAlpha=1;
  let beam=(s.on?.78:.32)*Math.pow(max(0,cos(t*.86+2)),5);
  halo(c,ex+441,ey+142,64,'#ffd97a',.22+beam);
  if(beam>.02){
   let bx=ex+441,by=ey+142;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25*beam;
   const grad=c.createLinearGradient(bx,0,621,0);grad.addColorStop(0,'#ffe68d');grad.addColorStop(1,'#ffde8100');
   c.fillStyle=grad;c.beginPath();c.moveTo(bx,by);c.lineTo(578,by-16);c.lineTo(578,by+24);c.fill();c.restore()
  }
  c.save();c.translate(x,y);
  for(let i=0;i<12;i++){
   c.rotate(PI/6);line(c,0,-8,0,-230,'#211629',4);line(c,1,-11,1,-230,'#d38b4a',1.2);
   line(c,0,-192,0,-221,'#2d1920',8);line(c,1,-194,1,-221,'#ffd47a',3)
  }
  for(let i=0;i<60;i++){c.rotate(PI/30);line(c,0,-198,0,-205,'#ffde85',1.8)}
  for(const [r,w,k] of [[216,6,'#422435'],[214,3,'#dc9136'],[212,1,'#fff1b0'],[198,2,'#c29658']]){
   c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
  }
  c.restore();
  const ticks=-s.ticks;
  hand(c,x,y,PI+ticks*PI/360,139,1.55);
  hand(c,x,y,ticks*PI/30,202,1.02);
  c.save();c.translate(x,y);c.beginPath();c.arc(0,0,21,0,PI*2);c.clip();c.drawImage(im.room,812,141,46,46,-23,-23,46,46);c.restore();
  halo(c,x,y,65,'#ffaf27',s.keyflash*.75);
  if(s.on){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.38+.16*sin(2*t);
   c.strokeStyle='#ffcb62';c.lineWidth=1.6;c.beginPath();c.arc(x,y,196,0,2*PI);c.stroke();
   c.restore();halo(c,x,y,120,'#ff9b31',.16)
  }
  c.restore();
 }
 function metal(c,im,s){
  const t=s.time,k=s.sinceBell;
  const kick=k<1.8 && !s.reduced ? sin(max(0,k)*8)*exp(-2.2*k)*.25:0;
  // Rebuild the occluded wooden backing. The full clapper is part of
  // the articulated bell, the braided pull hangs in front on its own pin.
  if(k>=0&&k<1.8&&!s.reduced){
    c.save();c.clip(bellShade);
    c.drawImage(im.room,1204,265,31,45,1125,140,64,150);
    c.drawImage(im.room,1204,265,31,45,1189,140,71,150);
    c.fillStyle='#0d071581';c.fillRect(1120,140,141,150);
    c.restore();
    c.save();c.translate(1191,138);c.rotate(kick);c.translate(-1191,-138);
    overlay(c,im.room,bell,1123,138,113,149);
    // The original painting hides the far lip behind the rope.
    c.save();c.translate(2470,0);c.scale(-1,1);
    c.beginPath();c.moveTo(1235,202);c.lineTo(1226,221);c.lineTo(1220,243);c.lineTo(1235,246);
    c.closePath();c.clip();c.drawImage(im.room,1220,202,15,46,1220,202,15,46);c.restore();
    c.restore()
  }
  const ms=s.target==='bell'&&s.action>0?s.action*515:0;
  const pull=cl((ms-225)/102)*cl((515-ms)/98);
  if(ms>0||k<1.8){
    c.save();c.translate(0,round(16*pull));
    overlay(c,im.room,cord,1220,87,40,302);c.restore()
  }
  // Fingertip offsets in field pixels, timed to the overhead reach,
  // closed grip, downward stroke and release in the Venn atlas.
  const grab=cl((ms-42)/61)*cl((510-ms)/89),anchor=370+16*pull;
  const [hx,hy]=ms<147?[24,-51]:ms<237?[22,-55]:ms<296?[24,-51]:[26,-40];
  const gripX=1237+grab*((round(s.x)+hx)*1672/1152-1237);
  const gripY=max(anchor+5,406+grab*((round(s.y)+hy)*941/648-406));
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const [off,col,w] of [[0,'#230f1c',7],[0,'#a52728',4],[-1,'#ff8253',1.4]]){
    c.beginPath();c.moveTo(1231+off,anchor);
    c.quadraticCurveTo(gripX-12+off,gripY+8,gripX+off,gripY);
    c.quadraticCurveTo(gripX+9+off,gripY+1,1245+off,anchor);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  line(c,gripX-6,gripY,gripX+6,gripY,'#fcb552',3);c.restore();
  if(!s.reduced){
   c.save();
   c.beginPath();c.rect(328,266,35,42);c.clip();
   let v=c.createLinearGradient(328,0,363,0);v.addColorStop(0,'#4b2824');v.addColorStop(.6,'#673827');v.addColorStop(1,'#472023');
   c.fillStyle=v;c.fillRect(328,266,35,42);
   c.translate(345,262);c.rotate(.24*sin(t*PI));line(c,0,0,0,32,'#e39b4e',3);
   c.beginPath();c.arc(0,29,11.4,0,PI*2);c.clip();c.drawImage(im.room,333,279,24,24,-12,17,24,24);c.restore()
  }
  if(k<2.8){halo(c,1190,203,182,'#ffc648',.85*exp(-1.5*k));halo(c,1044,110,225,'#ffd480',.37*exp(-k))}
  if(s.on){
    halo(c,1460,451,163,'#00ceb6',.28+.09*cos(t*2));
    halo(c,818,345,137,'#ffbf53',.22)
  }
 }
 const motes=Array.from({length:49},(_,i)=>[48+(i*173.81)%1566,60+(i*299.792)%664,i%5]);
 function front(c,s){
  const t=s.reduced?0:s.time;
  c.save();c.globalCompositeOperation='lighter';
  for(const [base,py,z] of motes){
   const d=1+z*.3,f=t*.52+base;
   const y=py-26*sin(f*.63)-s.cam.py*d*4,x=base+d*(13*sin(f*.31)-s.cam.px*9);
   c.globalAlpha=.13+.26*(.5+.5*cos(f*2.3));c.fillStyle=x>1240?'#9bffff':'#ffe4a0';
   c.fillRect(round(x),round(y),z===1?3:2,z===1?3:2);
  }
  c.restore()
 }
 function finish(c,s){
  let shade=c.createRadialGradient(480,252,202,480,272,596);shade.addColorStop(0,'rgba(10,5,24,0)');shade.addColorStop(.68,'rgba(10,5,24,.1)');shade.addColorStop(1,'rgba(2,5,20,.48)');
  c.fillStyle=shade;c.fillRect(0,0,960,540);
  if(s.flash>.001)halo(c,481,197,603,'#ffbb6b',s.flash*(s.reduced?.12:.47))
 }
 return {vista,front,metal,finish}
})();
