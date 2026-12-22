function makeHorizon(scene){
const U={tm:{value:0},dusk:{value:0},sun:{value:new THREE.Vector3(-.34,.21,-1).normalize()},night:{value:0}};
const noise=`
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float f(vec2 x){float y=0.,a=.52;for(int i=0;i<6;i++){y+=a*noise(x);x=mat2(1.61,1.27,-1.27,1.61)*x+13.3;a*=.5;}return y;}`;
const sky=new THREE.Mesh(new THREE.SphereGeometry(780,56,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 v;uniform float tm,night,dusk;uniform vec3 sun;`+noise+`
void main(){
vec3 d=normalize(v);float y=max(d.y,0.);float r=length(d-sun);
vec3 c=mix(vec3(1.,.43,.17),vec3(.32,.145,.36),smoothstep(.02,.34,y));
c=mix(c,vec3(.022,.034,.163),smoothstep(.18,.68,y));
c+=vec3(.32,.18,.12)*exp(-abs(y-.04)*22.);
c=mix(c,vec3(.013,.016,.075)+vec3(.09,.035,.15)*exp(-y*4.),night*.82);
vec2 p=d.xz/(y+.13)*vec2(.92,1.82)+tm*.008;
float n=f(p*1.76+f(p*1.1));float edge=smoothstep(.44,.57,n);
vec3 cloud=mix(vec3(1.1,.52,.21),vec3(.31,.12,.28),smoothstep(.49,.62,n));
cloud=mix(cloud,vec3(.034,.029,.165),smoothstep(.52,.81,n)*.9+night*.1);
cloud+=vec3(.7,.36,.24)*exp(-r*4.)*(1.-smoothstep(.52,.62,n));
c=mix(c,cloud,edge*.84*(1.-night*.52)*smoothstep(.0,.095,y));
vec2 u=d.xy/(.2+abs(d.z));float k=f(u*3.+vec2(.2,tm*.015));
c+=vec3(.07,.29,.48)*night*pow(max(0.,1.-abs(u.y-.4+.25*sin(3.*u.x)+.28*k)),8.)*k;
vec2 s=u*176.;float a=hash(floor(s));
c+=smoothstep(.95,1.,a)*(1.-smoothstep(.015,.155,length(fract(s)-.5)))*(.4+.4*sin(tm*2.+a*200.))*smoothstep(.18,.65,y+night);
float rad=.096+.036*dusk,ang=atan(d.y-sun.y,d.x-sun.x);
float flare=pow(max(0.,sin(ang*19.+tm*.25+sin(ang*9.)*3.)*.5+.5),4.);
c+=vec3(1.,.43,.14)*(.32+.08*flare)*exp(-abs(r-rad)*5.);
c+=vec3(1.,.5,.12)*(.95+.25*sin(ang*33.-tm)+.4*flare)*exp(-abs(r-rad)*64.);
c=mix(c,mix(vec3(1.9,1.48,.7),vec3(.012,.006,.038),smoothstep(.12,.84,dusk)),1.-smoothstep(rad-.003,rad,r));
c+=vec3(1.45,.92,.46)*exp(-abs(r-rad)*370.);
if(d.y<0.)c=mix(c,vec3(.09,.13,.32),smoothstep(0.,.14,-d.y));
gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-100;scene.add(sky);
let islands=[],rseed=156;
const rand=()=>((rseed=Math.imul(rseed,1664525)+1013904223>>>0)/4294967296);
for(let i=0;i<104;i++){
 const a=i*2.4,z=110+rand()*130,x=Math.cos(a)*z,b=Math.sin(a)*z;
 if(b>68&&Math.abs(x)<58)continue;
 const h=(8+rand()**2*56)*(.35+.65*Math.min(1,Math.abs(x)/74));
 const g=new THREE.CylinderGeometry(rand()*4,14+rand()*29,h,9,5);
 const pos=g.attributes.position;
 for(let j=0;j<pos.count;j++){let y=pos.getY(j)/h+.5;pos.setXYZ(j,pos.getX(j)*(1+.14*Math.sin(j*6.7))+h*.12*y,pos.getY(j),pos.getZ(j)*(1+.1*Math.sin(j*4.1)))}
 g.computeVertexNormals();
 let m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.63+rand()*.09,.38,.21+rand()*.13),flatShading:true}));m.position.set(x,h*.46,b);scene.add(m)
}
const rt=new THREE.WebGLRenderTarget(1280,720),mirror=new THREE.PerspectiveCamera();
const sea=new THREE.Mesh(new THREE.PlaneGeometry(980,980),new THREE.ShaderMaterial({uniforms:{...U,refl:{value:rt.texture}},vertexShader:`varying vec3 v;varying vec4 q;void main(){v=(modelMatrix*vec4(position,1.)).xyz;q=projectionMatrix*viewMatrix*vec4(v,1.);gl_Position=q;}`,
fragmentShader:`varying vec3 v;varying vec4 q;uniform sampler2D refl;uniform vec3 sun;uniform float tm,night;`+noise+`
void main(){vec2 p=v.xz;vec3 e=normalize(cameraPosition-v);
float w=noise(p*vec2(1.6,6.)+tm*.94)+noise(p*vec2(.75,2.6)-tm*.79)-1.;
float wave=sin(2.3*p.y+noise(p*.8)*7.-tm*2.)*.35;
vec2 uv=q.xy/q.w*.5+.5;
vec3 r=texture2D(refl,vec2(uv.x,1.-uv.y)+vec2(.008*w,.022*(w+wave))).rgb;
vec3 c=mix(vec3(.004,.13,.185),vec3(.015,.42,.48),noise(p*.19));
c=mix(c,r,.32+.52*pow(1.-max(e.y,0.),3.));
float glint=pow(max(0.,dot(sun,reflect(-e,normalize(vec3(w*.22,1.,wave*.42))))),94.);
c+=vec3(1.7,.88,.32)*glint;
float dist=length(cameraPosition-v);
float ripples=f(p*vec2(.8,3.5)+vec2(tm*.53,-tm*.74));
float bz=max(14.,2.*tm-5.6);
vec2 launch=p-vec2(2.9,bz);
float wake=abs(launch.x)-1.06+.31*(launch.y-1.)+ripples*.55;
float foam=(1.-smoothstep(.0,.42,abs(wake)))*smoothstep(-16.,-.5,launch.y)*(1.-smoothstep(.85,2.83,launch.y));
foam+=exp(-abs(launch.x)*1.1)*smoothstep(-11.,-3.,launch.y)*(1.-smoothstep(-3.,-1.,launch.y));
float shore=1.-smoothstep(.05,1.04,abs(abs(p.x)-8.6));
foam+=shore*(1.-smoothstep(32.,38.,p.y))*clamp(ripples*2.-.44,0.,1.);
c+=vec3(.72,.99,1.)*foam*smoothstep(.24,.7,ripples+w*.29);
c+=vec3(.31,.85,.97)*pow(ripples,6.)*1.6;
c+=vec3(1.,.75,.31)*smoothstep(.70,.82,ripples+wave*.26)*(1.-smoothstep(7.,29.,dist));
c*=1.-.48*(1.-smoothstep(.5,2.,abs(launch.x)))*(1.-smoothstep(2.3,4.,abs(launch.y)));
c+=vec3(.52,.86,.99)*smoothstep(.68,.91,w+wave*.52);
c=mix(c,vec3(.69,.43,.47),smoothstep(65.,245.,distance(cameraPosition,v))*.54);
gl_FragColor=vec4(c,1.);}`}));
sea.rotation.x=-Math.PI/2;scene.add(sea);
return function(renderer,cam,t,night,eclipse,light){
 U.tm.value=t;U.night.value=night;U.dusk.value=eclipse;U.sun.value.copy(light).normalize();
 sky.position.copy(cam.position);
 if(t<5||cam.position.y>13&&cam.getWorldDirection(new THREE.Vector3()).y>.55)return;
 mirror.copy(cam);mirror.position.y*=-1;
 let d=cam.getWorldDirection(new THREE.Vector3());d.y*=-1;
 mirror.up.copy(cam.up).applyQuaternion(cam.quaternion);mirror.up.x*=-1;mirror.up.z*=-1;
 mirror.lookAt(d.add(mirror.position));sky.position.copy(mirror.position);
 sea.visible=false;renderer.setRenderTarget(rt);renderer.render(scene,mirror);sea.visible=true;sky.position.copy(cam.position);renderer.setRenderTarget(null)
}
}
