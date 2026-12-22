const {createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp'),out='../../outputs/STILLWORLD-Box'
;(async()=>{
let W=3200,H=2400,c=createCanvas(W,H),g=c.getContext('2d');g.scale(2,2)
let bg=g.createRadialGradient(850,850,0,840,725,1010);bg.addColorStop(0,'#bbb4ad');bg.addColorStop(.65,'#888799');bg.addColorStop(1,'#414259');g.fillStyle=bg;g.fillRect(0,0,1600,1200)
let a=.405,b=.195,D=4260,cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
function point(x,y,z){let d=x*sn+z*cs;return [x*cs-z*sn,y*cb-d*sb,D+d*cb+y*sb]}
function project(p){return [815+p[0]*3720/p[2],596+p[1]*3720/p[2]]}
let A=point(-700,-500,-90),B=point(700,-500,-90),C=point(-700,500,-90),E=point(-700,-500,90),F=point(700,-500,90)
for(let [blur,alpha,off] of [[42,.65,39],[11,.65,8],[3,.85,1]]){
g.save();g.filter='blur('+blur+'px)';g.fillStyle='rgba(14,9,24,'+alpha+')';g.translate(off,off*.22);g.beginPath();for(let p of [C,point(700,500,-90),point(700,500,90+off*4),point(-700,500,90+off*3)])g.lineTo(...project(p));g.closePath();g.fill();g.restore()}
let buf=g.getImageData(0,0,W,H).data
let front=await sharp(out+'-Front.png').removeAlpha().raw().toBuffer(),side=await sharp(out+'-Spine.png').removeAlpha().raw().toBuffer(),top=await sharp(out+'-Spine.png').resize(2800,360,{fit:'contain',background:'#101013'}).removeAlpha().raw().toBuffer()
function face(P,Q,R,texture,w,h,mode){
let [x,y,z]=P,[i,j,k]=Q.map((v,n)=>v-P[n]),[l,m,n]=R.map((v,n)=>v-P[n])
for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){
let p=(X/2-815)/3720,q=(Y/2-596)/3720,L=i-k*p,M=l-n*p,N=j-k*q,O=m-n*q,T=p*z-x,U=q*z-y,det=L*O-M*N
let u=(T*O-M*U)/det,v=(L*U-N*T)/det;if(u<0||v<0||u>=1||v>=1)continue
let f=3*(Math.floor(v*h)*w+Math.floor(u*w)),r=4*(Y*W+X),edge=Math.min(u*w,(1-u)*w,v*h,(1-v)*h)
let light=mode===0?1-.065*u:mode===1?.65:.82,glow=mode===0?19*Math.exp(-6*u-3*v):mode===1?6:30
glow+=edge<2?36:edge<4?9:0
if(mode===1&&v>.96) glow-=6
glow+=(Math.random()-.5)*7
for(let d=0;d<3;d++)buf[r+d]=texture[f+d]*light+glow
}}
face(E,F,A,top,2800,360,2);face(A,C,E,side,2000,360,1);face(A,B,C,front,2800,2000,0)
let raw={width:W,height:H,channels:4};await sharp(Buffer.from(buf),{raw}).resize(2400).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(out+'-Mockup.jpg');await sharp(out+'-Mockup.jpg').resize(920).toFile('mock.jpg')
})()
