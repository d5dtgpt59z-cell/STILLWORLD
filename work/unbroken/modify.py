from pathlib import Path
def patch(f,pairs):
 s=Path('revision/old/'+f).read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 Path(f).write_text(s)
s=Path('revision/old/clock.js').read_text()
patch('clock.js',[(s[s.index(' const seal='):s.index(' const wings=')]," engravedMail(letter,add,ivory,paper,gold,ink,red);\n"),(' wheels.push', ' gearInlay(p,r,n,hole,ring,rays,gold,aqua,dark,rim);\n wheels.push'),('feather.rotation.z=-s*i*.205',"""feather.rotation.z=-s*i*.205;
   for(let k=0;k<2;k++){
     const pts=[];
     for(let j=0;j<10;j++){let v=j/9;pts.push(new T.Vector3(s*w*v*.90,.018+.198*v*v+(k?-.055:.042)*(1-v),.049))}
     feather.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.008,5,false),k?ink:gold))
   }
   let cap=add(new T.SphereGeometry(.044,10,8),gold,s*.07,.037,.052,feather);
   cap.scale.z=.6""")])
patch('stage.html',[('<script src="clock.js">','<script src="engraving.js"></script><script src="detail.js"></script><script src="clock.js">')])
p=Path('stage.html');p.write_text(p.read_text().replace('<script src="detail.js">','<script src="market.js"></script><script src="launch.js"></script><script src="detail.js">'))
s=Path('revision/old/shot.js').read_text()
patch('shot.js',[(s[s.index('[10.3,'):s.index('function value')],"""[9.65,1.92,2.2,60,0,5,26,.115,64],
[11.14,-1.42,2.86,43,-2,5,25,-.073,63],
[12.6,-3.37,3.74,35.1,-10.68,5.52,26,.015,63],
[13.9,-5.49,3.05,30.06,-11.7,3.48,26.15,.01,65],
[14.85,-5.46,2.84,28.3,-10.2,3.38,22.7,-.072,63],
[15.93,-4.04,2.39,27.78,.44,2.82,21.67,-.113,66],
[16.85,-2.51,1.99,26.4,3.68,2.31,26.5,-.043,65],
[17.7,-.51,2.11,24.27,4.9,2.75,24.28,.06,72],
[18.86,2.32,3.45,21.6,11.2,5.5,18.12,.048,68],
[20.12,5.76,3.18,18.15,11.74,3.61,15,.02,66],
[21.37,4.6,3.71,15.56,10.6,5,10.91,.06,69],
[22.47,2.83,4.6,14.46,.47,7.6,1.4,.13,73],
[24.34,1.7,8.04,14.42,-1,13.2,0,.16,68],
[26,-1.2,18.8,11,0,21,2,-.09,65],[27.2,-.92,27.5,9.8,0,30,1,-.15,63],
[28,0,30,9.45,0,30,0,0,61],[28.7,2.8,31.6,13,0,30,1,.14,66],
[30.5,12,38,48,0,26,0,.08,65],[32.4,19,46,91,0,29,0,.012,57],
[35,22,49,111,0,30,0,0,54]];
const streetTime=s=>s-9*ease(s,8.6,24.7);
const daily=life(scene,R,sun,glow);
"""),('function mailPos(t){','function mailPos(s){\n let t=streetTime(s);'),('const distance=.445+u*3.1+v*3.9-rise*4.45;', '''const landing=ease(s,11,13)*(1-ease(s,21,23.55));
 const distance=.539+u*3+v*3.9-rise*4.45-landing*4.66;'''),('let p=pose(t,ghost);',"""a.y+=.017*(1-u);
 a.x-=.47*landing;
 let p=pose(s,ghost);"""),('window.frame=t=>{\n pose(t,cam);cam.fov=value(t,8);','window.frame=s=>{\n const t=streetTime(s);daily(s);pose(s,cam);cam.fov=value(s,8);'),('copy(mailPos(t))','copy(mailPos(s))'),('mailPos(max(t-j','mailPos(max(s-j'),('q*.89','q*(.89-.49*ease(s,11,13)*(1-ease(s,21,23.55)))'),('letter.scale.setScalar((.7+.3*q)*(1.-end))','letter.scale.setScalar((.7+.3*q)*(1.-end)*(1-.67*ease(s,11,13)*(1-ease(s,21,23.55))))'),('sin(t*10.2)','sin(window.flapTime*10.2)'),(' for(const [p,s] of wings)', ' window.flapTime=s;for(const [p,s] of wings)'),('sin(t*10.2)','sin(window.flapTime*10.2)'),('horizon(R,cam,t,n','horizon(R,cam,s,n'),('amb.intensity=mix(.46,1.46,u)-n*.71;sun.intensity=.33+u*1.69-n*1.37;', 'amb.intensity=mix(.46,1.29,u)-n*.62;sun.intensity=.33+u*2.3-n*1.92;')])
patch('sky.js',[('WebGLRenderTarget(800,450)','WebGLRenderTarget(1280,720)'),('c+=vec3(1.7,.88,.32)*glint;',"""c+=vec3(1.7,.88,.32)*glint;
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
c*=1.-.48*(1.-smoothstep(.5,2.,abs(launch.x)))*(1.-smoothstep(2.3,4.,abs(launch.y)));""")])
