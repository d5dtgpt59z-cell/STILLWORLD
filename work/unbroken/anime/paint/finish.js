// Warm bounce from the eclipse and cool light in the shade
light(760,186,151,'#ff973c',.38)
light(968,322,180,'#ffa542',.24)
light(840,435,113,'#ffc35e',.22)
light(20,120,550,'#1964bd',.29)
light(1560,32,485,'#412d9f',.23)
light(879,610,80,'#ff9c20',.24)
light(960,600,50,'#ffb72f',.22)
c.save();c.globalCompositeOperation='screen';c.globalAlpha=.49;stamp('sun',674,15,366,230);c.restore()
let seed=4315;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function spark(x,y,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);light(0,0,32,'#ff6723',.71);c.fillStyle='#ff923c'
 c.beginPath();c.moveTo(-12,2);c.lineTo(6,-3);c.lineTo(11,-2);c.lineTo(-3,3);c.fill()
 c.fillStyle='#ffec9e';c.fillRect(-5,-1,12,1.7);c.restore()
}
for(let i=0;i<199;i++){
 const x=rand()*1600,y=rand()*800
 if(y>198&&y<646&&(x>205&&x<611||x>1080&&x<1520)||y>421&&x>686&&x<1004||Math.hypot(x-800,y-155)<95)continue
 c.save();c.globalAlpha=.2+rand()*.76;
 if(i%6===0)spark(x,y,-.43+rand()*.42,.27+rand()**3*.96)
 else{const size=.35+rand()**3*2.6; light(x,y,size*4,'#ffa13e',.51);c.fillStyle='#ffecac';c.beginPath();c.arc(x,y,size*.62,0,Math.PI*2);c.fill()}
 c.restore()
}
const shade=c.createRadialGradient(807,371,255,807,371,933)
shade.addColorStop(0,'#120e2800');shade.addColorStop(.66,'#0510361a');shade.addColorStop(1,'#050821ad')
c.fillStyle=shade;c.fillRect(0,0,1600,800)
c.save();c.filter='blur(6px)';spark(83,706,-.38,3.2);spark(1465,593,-.46,2.7);spark(1328,762,-.34,1.84);c.restore()
