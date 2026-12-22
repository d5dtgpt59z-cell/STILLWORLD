// One 1024x512 cylindrical albedo map per expression. UV seam behind the ears.
const townsfolk=[
 ['florist',0xf8b580,0x68202c,0xe06636,0x922848,0xffcc62,'#095964',1,1.07],
 ['sailor',0xb96843,0x291a2b,0x67403e,0x164477,0xf24b2b,'#4f241b',1.08,.82],
 ['herbalist',0xd79269,0xd8d1c7,0xfff7e4,0x136453,0xecd688,'#33504a',.96,.76],
 ['smith',0x87422e,0x211729,0x574056,0x683127,0xffad43,'#8e4621',1.13,.87],
 ['courier',0xffc599,0xe49536,0xffdf8e,0x386895,0xffcc47,'#15629c',.93,1.19],
 ['navigator',0x9c533d,0x191737,0x463f76,0x493579,0x41cec7,'#376883',1,.95]
].map(([name,skin,hair,shine,coat,trim,iris,jaw,eyes])=>({name,skin,hair,shine,coat,trim,iris,jaw,eyes}))
function townMap(id,closed){
 const a=townsfolk[id],v=document.createElement('canvas');v.width=1024;v.height=512
 const g=v.getContext('2d'),ink='#1c1022',h='#'+a.hair.toString(16).padStart(6,'0')
 const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))}
 const line=(d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
 const dot=(x,y,r,c,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,6.284);g.fill()}
 const tone=(k)=>'rgb('+[16,8,0].map(n=>Math.min(255,Math.round(((a.skin>>n)&255)*k))).join(',')+')'
 let base=g.createLinearGradient(0,0,0,512)
 for(const [y,k] of [[0,.4],[.3,.76],[.47,1],[.65,1.11],[.82,1],[1,.64]])base.addColorStop(y,tone(k))
 g.fillStyle=base;g.fillRect(0,0,1024,512);g.translate(512,0)
 for(const j of [-1,1]){
  g.save();g.scale(j,1)
  let blush=g.createRadialGradient(106,318,0,106,318,77)
  blush.addColorStop(0,'#dd403345');blush.addColorStop(1,'#d22b2700');dot(106,318,77,blush)
  path('M6 217Q64 186 162 206L113 259L48 256Z','#5f19232d')
  path(['M21 230Q95 184 146 221Q108 207 21 239','M16 244L31 221L138 200L153 219L98 224Z','M19 229Q44 201 134 216L122 226Q66 217 19 239','M14 236L40 211L159 201L124 225L28 249Z','M23 226Q85 177 145 220Q79 197 23 240','M21 242L99 199L157 217L108 216Z'][id],id===2?'#725962':h)
  g.save();g.translate(0,270);g.scale(1,a.eyes);g.translate(0,-270)
  line('M34 259Q79 222 134 246',tone(.69),3)
  if(!closed){
   let edge='M29 282Q63 232 134 255Q103 312 29 282'
   path(edge,'#fff3dc');g.save();g.clip(new Path2D(edge))
   const x=78+j*(id-2)*1.5
   dot(x,268,24,ink,27);dot(x,269,20,a.iris,23);dot(x,283,14,'#ffdb7c77',8);dot(x,265,11,ink,16)
   dot(x-j*8,258,6,'white');dot(x+j*11,278,2.8,'#ffeac5');g.restore()
   path('M25 286Q59 230 145 247L130 260Q79 236 25 286',ink)
   line('M58 289Q100 296 121 271',tone(.49),3)
   if(id===0||id===5)path('M106 247L136 229L127 245L159 230L126 261Z',ink)
  }else path('M26 281Q85 307 145 268Q98 311 26 290',ink)
  g.restore()
  path('M0 334L20 327L9 337',tone(.61))
  if(id===0||id===4)for(let k=0;k<17;k++)dot(35+k*6,314+11*Math.sin(k*19.76+j),1.5+k%3,tone(.72))
  if(id===2){
   line('M129 283l28 7M122 294l22 12M73 311q35 0 49 -12M61 350l30 36',tone(.69),2.6)
   path('M0 405Q25 407 46 393L0 398Z','#8c4145')
  }
  if(id===3){
   path('M0 429L57 409L92 375L117 385L173 302L203 196L260 238L229 512H0Z',h)
   path('M0 362Q81 342 113 426L54 391L0 383','#381c27')
   for(let k=0;k<21;k++)line('M'+(3+k*7)+' '+(441-2*k+9*Math.sin(k))+'l-5 27','#b9795044',3)
  }
  if(id===1)for(let k=0;k<48;k++)line('M'+(k*3.35)+' '+(443-.71*k+17*Math.sin(k*13.7))+'l-2 6','#39151c99',2)
  g.restore()
 }
 if(id===5)dot(-118,318,5,ink)
 if(id===1)line('M91 186L77 235',tone(1.2),6)
 path(['M-66 366Q-5 389 67 362Q16 410 -36 395Z','M-58 385Q-9 372 62 364Q20 387 -58 385','M-58 375Q0 398 58 375Q4 407 -58 375','M-46 403Q0 382 46 403Q0 395 -46 403','M-65 369Q-16 381 53 365Q15 410 -32 397Z','M-54 387Q-16 370 0 376L52 379L13 388Z'][id],ink)
 if(id===0||id===4)path('M-50 375Q0 385 48 372Q14 392 -35 386Z','#fff0d9')
 return v
}
