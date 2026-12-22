const {sin,cos,PI,exp,pow}=Math,clamp=x=>Math.max(0,Math.min(1,x)),s=(x,a,b)=>{let v=clamp((x-a)/(b-a));return v*v*(3-2*v)},peak=(x,m,r)=>exp(-(((x-m)/r)**2));
const pivot=(x,y,degrees,fn)=>{c.save();c.translate(x,y);c.rotate(degrees*PI/180);c.translate(-x,-y);fn();c.restore()};
function layer(name,x,y,px,py,d){pivot(px,py,d,()=>stamp(name,x,y))}
const key=(n,...keys)=>{let v=0;for(let i=0;i<keys.length;i+=2)if(n>=keys[i])v=keys[i+1];return v};
const wash=(col,a)=>{c.save();c.globalAlpha=clamp(a);c.fillStyle=col;c.fillRect(0,0,1600,800);c.restore()}
// Perspective ratios at four depths. The optical centre follows the sun.
window.frame=t=>{
const f=Math.floor(t*24+.001),gust=u=>.45*sin(u*5.6)+.21*sin(u*10.1)+.95*peak(u,1.15,.36)+1.08*peak(u,3.35,.22)+.54*peak(u,4.26,.39);
const eclipse=s(t,1.7,4.65),flash=peak(t,3.42,.13),sweep=s(t,4.05,5.97),travel=.067*s(t,0,4.2)+.91*sweep;
const aim=159+218*sweep**2.2,drift=-14*sin(1.12*t)*(1-sweep);
function plane(depth,dx,fn){
 const z=1/(1-depth*travel);if(z>7||z<0)return;
 c.save();c.translate(800+drift*depth,aim);c.scale(z,z);c.translate(-800+dx,-159);fn();c.restore()
}
c.save();c.fillStyle='#18122f';c.fillRect(0,0,1600,800);
plane(.63,0,()=>{
 c.save();c.filter='blur('+(3.6-3.1*sweep)+'px)';stamp('town',-942,-7,2580,1451);c.restore()
 const mist=c.createLinearGradient(0,185,0,681);mist.addColorStop(0,'#0a143000');mist.addColorStop(.66,'#111136a3');mist.addColorStop(1,'#131633dd');c.fillStyle=mist;c.fillRect(-200,-80,2000,980)
 c.save();c.fillStyle='#050926';c.globalAlpha=.48*eclipse;c.fillRect(-200,-80,2000,980);c.restore()
 light(797,159,331,'#ff8833',.32+.25*flash-.16*eclipse);
 const r=52+6*eclipse;
 c.save();c.translate(797,158);c.globalCompositeOperation='screen';
 for(let i=0;i<84;i++){
  c.rotate(PI*2/84);c.globalAlpha=(.18+.09*sin(i*57+t*3))*eclipse;
  c.beginPath();c.moveTo(-2,r);c.lineTo(.4,r+7+pow(.5+.5*sin(i*71+2*t),5)*41);c.lineTo(2,r);c.fillStyle='#ffd894';c.fill()
 }
 c.shadowColor='#ff7b21';c.shadowBlur=18;c.globalAlpha=eclipse;c.strokeStyle='#ffb34d';c.lineWidth=4;c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke();c.strokeStyle="#fff9e0";c.lineWidth=2.3;c.stroke();
 c.globalCompositeOperation='source-over';c.fillStyle='#110c20';c.beginPath();c.arc(0,0,r-1,0,PI*2);c.fill();c.restore()
 const a=-2.3+t*.97;light(797+cos(a)*r,158+sin(a)*r,84+70*flash+71*sweep,'#ffad3a',eclipse*.94)
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=(.23+.31*flash)*(1-sweep);stamp('sun',665,18,366,230);c.restore()
})
// Venn, separate neck pivot and wind-delayed locks.
plane(.98,-185*sweep,()=>actor(-204,-62,1.90,()=>{
 const look=s(t,1.04,1.43),shock=s(t,3.24,3.55),lift=3*sin(t*3)-6*shock;
 layer('cowl',315,346,339,420,-3.2*gust(t-.1))
 pivot(188,318,1.4-2.5*look-2.2*shock+.58*sin(t*3),()=>{
 c.translate(4*sin(t*2.1)-2, lift);stamp('venn');
 cel('look',244,126,188,120,key(f,0,4,7,0,19,4,20,2,23,4,24,1,70,4,74,0,81,3))
 cel('speech',292,288,100,60,key(f,0,0,82,1,86,2,92,1))
 for(const [n,x,y,px,py,k,l] of [['back',0,220,98,284,7,.23],['comb',0,106,153,187,6,.16],['flight',0,41,245,104,4,.08],['curl',175,124,196,158,5,.14],['temple',222,88,251,130,3,.07],['ember',403,136,439,173,6,.17],['glint',400,92,421,117,4,.11],['fringe',281,42,364,75,5,0]])layer(n,x,y,px,py,k*gust(t-l))
 light(309,187,19,'#ffcb6a',.7*flash)
 })
 layer('mantle',0,316,149,437,6+7*gust(t-.21))
 // A trailing fold with a travelling wave pinned at the neck.
 const fold=(x)=>{let u=(361-x)/404;return 430+u*(22+44*sin(t*6.1-u*5)+9*sin(t*10-u*9)-69*peak(t,1.17+.33*u,.28)-92*peak(t,3.32+.23*u,.31))};
 const ribbon=(offset,width,col)=>{c.beginPath();for(let x=360;x>=-48;x-=4)c.lineTo(x,fold(x)+offset);for(let x=-48;x<=360;x+=4)c.lineTo(x,fold(x)+offset+width*(1.25-x/420)+3*sin(x*.08+t*6));c.fillStyle=col;c.fill()}
 const silk=c.createLinearGradient(20,0,356,0);silk.addColorStop(0,'#410d31');silk.addColorStop(.7,'#ac1931');silk.addColorStop(1,'#ff7830');
 ribbon(0,85,'#390c2b');ribbon(1,24,silk);ribbon(2,2,'#ff7245');ribbon(35,18,silk)
}))
plane(.88,160*sweep,()=>actor(795,-31,2.03,()=>{
 const startle=s(t,2.88,3.3);
 c.translate(2*sin(2*t),4*sin(t*2.8+.23)-6*startle);
 pivot(273,240,-1.3+3.7*startle+.67*sin(3.1*t),()=>{
 stamp('sable');cel('sableEyes',176,128,133,65,key(f,0,5,13,0,38,4,41,3,44,1,69,0,75,2));cel('sableMouth',183,216,57,47,key(f,0,0,75,4,80,1,85,4))
 for(const [n,x,y,px,py,k,l] of [['low',50,203,143,228,7,.2],['high',53,90,143,116,5,0],['light',37,124,147,173,6,.11],['wisp',259,145,317,174,3,.05]])layer('sable-'+n,x,y,px,py,k*gust(t-l))
 const swing=8*sin(t*6.5-.6)+11*peak(t,3.47,.6)*sin((t-3.1)*8);
 pivot(340,242,swing,()=>{stamp('pendant',330,236);light(340,268,20,'#ffd983',.83*peak(t,3.64,.11))})
 light(242,160,22,'#ffca5f',.63*flash)
 })
}))
wash('#0a0c2b',.19*eclipse)
plane(1.2,0,()=>actor(575+9*sin(t*3.2),390+8*sin(t*5)-36*s(t,2,2.67)+12*s(t,3.2,3.62),1.46,()=>{
 const power=s(t,2.18,2.44),tilt=4*sin(t*3)-6*power+5*s(t,3.6,4.1);
 pivot(145,240,tilt,()=>{
 layer('wing',0,162,64,217,7+sin(t*25+3*power)*(10+16*power))
 c.save();c.shadowColor='#100619cc';c.shadowBlur=23;c.shadowOffsetY=13;stamp('pip');c.restore()
 layer('escapement',83,133,111,162,18*Math.floor(t*3)+s(t,2,3.4)*151+5*sin(t*18))
 cel('pipEyes',155,98,120,79,key(f,0,0,33,3,48,1,52,4,56,2))
 cel('pipMouth',210,169,51,34,key(f,0,0,57,3,64,2,72,0))
 for(let x of [191,254])light(x,x===191?136:133,44,'#ffc33c',power*(.63+.32*peak(t,2.49,.15)+.05*sin(t*7)))
 })
}))
light(761,170,314,'#ff973c',(.18+.45*flash)*(1-sweep))
light(20,120,550,'#1964bd',.29);light(1560,32,485,'#412d9f',.23)
let seed=4315;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function spark(x,y,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);light(0,0,32,'#ff6723',.71);c.fillStyle='#ff923c'
 c.beginPath();c.moveTo(-12,2);c.lineTo(6,-3);c.lineTo(11,-2);c.lineTo(-3,3);c.fill()
 c.fillStyle='#ffec9e';c.fillRect(-5,-1,12,1.7);c.restore()
}
for(let i=0;i<158;i++){
 const depth=rand(),k=.26+depth**3,phase=rand()*12;
 const x=((rand()*2200+3100+k*(94*t+391*sweep)+32*sin(phase+t*2))%2200)-300,y=1000-((1200*rand()+t*(61+117*k)+228*sweep*k)%1200);
 c.save();c.globalAlpha=(.29+.26*sin(t*4+phase))*(.66+.34*k)
 if(i%6===0)spark(x,y,-.64+.4*sin(t*2+phase),k*(1+2*sweep))
 else light(x,y,7*k,'#ffd489',.44+.39*sin(phase+t*5))
 c.restore()
}
const shade=c.createRadialGradient(807,371,255,807,371,933)
shade.addColorStop(0,'#120e2800');shade.addColorStop(.66,'#0510361a');shade.addColorStop(1,'#050821ad')
c.fillStyle=shade;c.fillRect(0,0,1600,800)
wash('#ffe9ba',flash*.09)
c.restore()
}
