const T=THREE,{sin,cos,max,min,PI,exp,pow}=Math,V=(...p)=>new T.Vector3(...p),mix=(a,b,u)=>a+(b-a)*u;
const clamp=x=>max(0,min(1,x)),ease=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const W=Number(new URLSearchParams(location.search).get('w'))||1920,H=W*9/16;
R.setSize(W,H);document.body.appendChild(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,W/H,.04,1100);
scene.fog=new T.FogExp2(0xf2a181,.007);
const sun=new T.DirectionalLight(0xffd598,2.35),amb=new T.HemisphereLight(0xffebea,0x8862c3,1.76);
sun.position.set(-38,46,17);scene.add(amb,sun);
const town=buildHarbor(scene),tower=buildTower(scene),horizon=makeHorizon(scene),clock=makeClock(scene);
const {letter,wings}=makeMail(scene);
let seed=19;function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
const puff=canvas(128,128),brush=puff.getContext('2d'),grad=brush.createRadialGradient(64,64,0,64,64,64);
for(let [x,k] of [[0,'#fff'],[.09,'#fff7bf'],[.25,'#ffc3468e'],[.61,'#ff852417'],[1,'#ff4f0000']])grad.addColorStop(x,k);
brush.fillStyle=grad;brush.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(puff);
function glow(s,x,y,z,parent=scene){
 const o=new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
 o.position.set(x,y,z);o.scale.setScalar(s);parent.add(o);return o
}
const flash=glow(33,0,30,4.38),portal=glow(14,0,6,103),gleam=glow(1,0,-.07,.14,letter);
const light=new T.PointLight(0xff9741,5,8);scene.add(light);
let stars=[];
for(let i=0;i<6900;i++)stars.push((rand()-.5)*100,rand()**2*66,rand()*152-12);
const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({map:tex,size:.18,color:0xffd263,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));scene.add(dust);
const coils=[];
for(let j=0;j<3;j++){
 let o=new T.Mesh(new T.TorusGeometry(1,.0035,5,180),new T.MeshBasicMaterial({color:0xffd889,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 o.position.set(0,30,3);o.rotation.x=.42+j*.43;scene.add(o);coils.push(o)
}
const trailGeom=new T.BufferGeometry(),pos=new Float32Array(3*540);
trailGeom.setAttribute('position',new T.BufferAttribute(pos,3));
const glitter=new T.Points(trailGeom,new T.PointsMaterial({map:tex,size:.09,color:0xffbe52,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));glitter.frustumCulled=false;scene.add(glitter);
const letterMap=canvas(128,80),g=letterMap.getContext('2d');g.fillStyle='#ffd589';g.fillRect(0,0,128,80);
g.fillStyle='#ffffcd';g.beginPath();g.moveTo(0,0);g.lineTo(64,52);g.lineTo(128,0);g.fill();g.strokeStyle='#9f4b23';g.lineWidth=3;g.stroke();g.fillStyle='#bd1839';g.beginPath();g.arc(64,48,13,0,7);g.fill();
const swarm=new T.InstancedMesh(new T.PlaneGeometry(1.6,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(letterMap),side:T.DoubleSide}),480);swarm.frustumCulled=false;scene.add(swarm);
const birds=Array.from({length:swarm.count},()=>[rand()*6.283,rand(),rand(),rand(),rand()]);
const dummy=new T.Object3D();
const marks=[
// t x y z aimX aimY aimZ roll FOV
[0,0,6,142,0,6,130,-.22,37],[1.5,-.05,6.08,141.6,0,6,126,-.16,43],
[3,-.4,6.4,138,.2,5.9,125,.15,52],[4.6,.34,5.45,125,0,6,104,.46,65],
[6.35,0,6,104,0,6.2,79,-.19,76],[7.95,-2.4,7.7,83,.6,9,31,-.1,62],
[9.65,1.92,2.2,60,0,5,26,.115,64],
[11.14,-1.42,2.86,43,-2,5,25,-.073,63],
[12.6,-3.37,3.74,35.1,-10.68,5.52,26,.015,63],
[13.9,-5.85,2.94,29.95,-11.7,3.1,26.15,.01,49],
[14.85,-5.46,2.84,28.3,-10.2,3.38,22.7,-.072,63],
[15.93,-4.04,2.39,27.78,.44,2.82,21.67,-.113,66],
[16.85,-2.51,1.99,26.4,3.68,2.31,26.5,-.043,65],
[17.7,-.51,2.11,24.27,4.9,2.75,24.28,.06,72],
[18.86,2.32,3.45,21.6,11.2,5.5,18.12,.048,68],
[20.12,5.98,3.1,18.15,11.74,3.29,15,.02,52],
[21.37,4.6,3.71,15.56,10.6,5,10.91,.06,69],
[22.47,2.83,4.6,14.46,.47,7.6,1.4,.13,73],
[24.34,1.7,8.04,14.42,-1,13.2,0,.16,68],
[26,-1.2,18.8,11,0,21,2,-.09,65],[27.2,-.92,27.5,9.8,0,30,1,-.15,63],
[28,0,30,9.45,0,30,0,0,61],[28.7,2.8,31.6,13,0,30,1,.14,66],
[30.5,12,38,48,0,26,0,.08,65],[32.4,19,46,91,0,29,0,.012,57],
[35,22,49,111,0,30,0,0,54]];
const streetTime=s=>s-9*ease(s,8.6,24.7);
const daily=life(scene,R,sun,glow);
function value(t,i){
 let j=0;while(j<marks.length-2&&marks[j+1][0]<t)j++;
 const a=marks[max(0,j-1)],b=marks[j],c=marks[j+1],d=marks[min(marks.length-1,j+2)],h=c[0]-b[0],u=clamp((t-b[0])/h);
 return mix(b[i],c[i],u*u*(3-2*u))+h*u*(1-u)*((1-u)*(c[i]-a[i])/(c[0]-a[0])-u*(d[i]-b[i])/(d[0]-b[0]))
}
function pose(t,o){
 o.position.set(value(t,1),value(t,2),value(t,3));o.lookAt(value(t,4),value(t,5),value(t,6));o.rotateZ(value(t,7));return o
}
const ghost=cam.clone();
function mailPos(s){
 let t=streetTime(s);
 let u=ease(t,1,3.9),v=ease(t,5.6,8),rise=ease(t,14.6,18.8);
 const landing=ease(s,11,13)*(1-ease(s,21,23.55));
 const distance=.539+u*3+v*3.9-rise*4.45-landing*4.66;
 const a=V((.17*sin(t*2.2)-.045)*distance*u+.018,(.067-.085*u)+distance*u*(.082*cos(t*2.05)-.06),-distance);
 a.y+=.017*(1-u);
 a.x-=.47*landing;
 const pass=(at)=>Math.exp(-(((s-at)/1.01)**2));
 a.y+=.92*pass(14.21)+.12*pass(14.75)+.918*pass(20.21);
 let p=pose(s,ghost);a.applyQuaternion(p.quaternion).add(p.position);
 const end=ease(t,17.8,19.1);
 return a.lerp(V(-.36,30,3.9),end)
}
const paperTitle=canvas(2048,1152),ctx=paperTitle.getContext('2d');
ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 207px Baskerville, Georgia, serif';ctx.letterSpacing='4px';
const ink=ctx.createLinearGradient(0,440,0,680);
for(const [v,c] of [[0,'#fff'],[.27,'#fff5c9'],[.46,'#ffd288'],[.54,'#cd7f39'],[.72,'#ffdd8a'],[1,'#fff6dd']])ink.addColorStop(v,c);
ctx.shadowColor='#030210';ctx.shadowBlur=19;ctx.shadowOffsetY=8;ctx.fillStyle=ink;
ctx.strokeStyle='#5a281c';ctx.lineWidth=9;ctx.strokeText('StillWorld',1024,578);ctx.shadowOffsetY=0;ctx.shadowBlur=0;ctx.strokeStyle='#ffda82';ctx.lineWidth=2.5;ctx.strokeText('StillWorld',1024,573);ctx.fillText('StillWorld',1024,573);
const title=new T.CanvasTexture(paperTitle);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});
const U={img:{value:rt.texture},title:{value:title},tm:{value:0},burst:{value:0}};
const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
uniform sampler2D img,title;uniform float tm,burst;varying vec2 q;
void main(){
vec2 p=q-.5;vec3 c=texture2D(img,q).rgb;vec3 halo=vec3(0.);
for(int i=0;i<18;i++){
 float j=float(i);vec2 dx=vec2(cos(j*2.4)*.5625,sin(j*2.4))*(.001+j*j*.000102);
 halo+=max(vec3(0.),texture2D(img,q+dx).rgb-.54)*.042;
}
c+=halo*.52;
float end=smoothstep(21.65,24.,tm);
c=c*(1.-dot(p,p)*1.07);
c+=vec3(.82,.39,.155)*burst*exp(-abs(p.y)*32.)*.4;
c=pow(max(vec3(0.),c*1.16),vec3(.99));
c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
c=pow(c,vec3(.4545));c+=vec3(.018,.022,.059)*(1.-c);
c=mix(c,c*vec3(.24,.23,.38),end)+vec3(.28,.135,.032)*smoothstep(.84,1.,c.r)*end;
float a=smoothstep(22.7,23.82,tm);
vec4 text=texture2D(title,p*(1.+.1*(1.-a))+.5);
c=mix(c,text.rgb+vec3(1.,.75,.41)*exp(-pow(abs(p.x-(tm-24.3)*.69)*10.,2.))*.33,text.a*a);
float noise=fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.545);
gl_FragColor=vec4(c+(noise-.5)*.022,1.);}`})));
window.frame=s=>{
 const t=streetTime(s);daily(s);pose(s,cam);cam.fov=value(s,8);cam.updateProjectionMatrix();
 let z=cam.position.z,n=ease(t,14,22.4),u=ease(t,3.8,6.7),end=ease(t,18.64,19.15);
 const burst=exp(-Math.abs(t-19.12)*4.7);
 amb.intensity=mix(.46,1.29,u)-n*.62;sun.intensity=.33+u*2.3-n*1.92;
 scene.fog.density=.0057+.004*(1-u);scene.fog.color.set(0xef937e).lerp(new T.Color(0x342660),n);
 clock(t,z);tower(t);town(t);
 letter.visible=t<19.16;letter.position.copy(mailPos(s));letter.quaternion.copy(cam.quaternion);
 letter.rotateZ(.26*sin(t*2.1)-.1+.17*cos(t*3.52));letter.rotateX(.15*cos(t*4.5));letter.rotateY(.23*sin(t*3.1));
 const q=ease(t,2.6,3.84);letter.scale.setScalar((.7+.3*q)*(1.-end)*(1-.67*ease(s,11,13)*(1-ease(s,21,23.55))));gleam.material.opacity=.065+.04*sin(t*4);
 window.flapTime=s;for(const [p,s] of wings){p.scale.setScalar(.001+q*(.89-.49*ease(s,11,13)*(1-ease(s,21,23.55))));p.rotation.z=s*(.43*sin(window.flapTime*10.2)+.19);p.rotation.y=s*sin(window.flapTime*10.2)*.42}
 light.position.copy(letter.position).add(V(0,.47,.85));light.intensity=letter.visible?0.29+.13*sin(t*3):0;
 flash.material.opacity=burst*.72;portal.material.opacity=exp(-Math.abs(t-5.73)*3.2)*.43;
 dust.position.x=sin(t*.32)*1.9;dust.position.y=sin(t*.3)*1.26;
 const trail=Array.from({length:90},(_,j)=>mailPos(max(s-j*.008,0)));
 for(let i=0;i<540;i++){let b=trail[i%90],w=(i%90)*.009;pos[i*3]=b.x+sin(i*22+t*2)*w;pos[i*3+1]=b.y+cos(i*33+t*4)*w;pos[i*3+2]=b.z-w*.9}
 glitter.material.opacity=(1-.96*exp(-((s-14.6)**2)/.095))*ease(t,2,4)*(1-ease(t,18.9,19.7));trailGeom.attributes.position.needsUpdate=true;
 coils.forEach((o,i)=>{let r=t-19-i*.09;o.visible=r>0&&r<2.7;o.scale.setScalar(max(.01,1+26*r));o.material.opacity=1-ease(r,0,2.7)});
 swarm.visible=t>19;
 if(swarm.visible)birds.forEach(([a,b,d,e,h],i)=>{
  let v=max(0,t-19-b*.69),rad=v*(5+17*e),angle=a+v*.32;
  dummy.position.set(rad*cos(angle),30+rad*sin(angle)*.76+v*4,3+v*(h*25-5));
  dummy.rotation.set(t*3+b*21,e+.65*sin(a+t*4),angle+d*7+v);
  dummy.scale.setScalar(ease(v,0,.36)*(.18+e*.56)*(1-ease(t,22,24)));
  dummy.updateMatrix();swarm.setMatrixAt(i,dummy.matrix)
 });swarm.instanceMatrix.needsUpdate=true;
 horizon(R,cam,s,n,ease(t,14,21.5),V(-.33+n*.135,.21-n*.102,-1));
 R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);
 U.tm.value=t;U.burst.value=burst;R.render(screen,eye)
}
frame(0)
