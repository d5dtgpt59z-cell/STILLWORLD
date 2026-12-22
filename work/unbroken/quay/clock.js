function makeClock(scene){
const T=THREE,tau=Math.PI*2,{sin,cos}=Math;
const grp=new T.Group();scene.add(grp);grp.position.set(0,6,0);
const mat=(c,e=0,metalness=.35)=>new T.MeshStandardMaterial({color:c,emissive:e,metalness,roughness:.37,side:T.DoubleSide});
const gold=mat(0xf3a553,0x451407),dark=mat(0x281832,0x070516),aqua=mat(0x138c95,0x073946),rim=mat(0xffdb79,0xe26514),copper=mat(0xc86430,0x2f0905);
const add=(p,g,m,x=0,y=0,z=0)=>{let a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a};
const ring=(p,r,w,m,z)=>add(p,new T.TorusGeometry(r,w,7,96),m,0,0,z);
const group=(p,x,y,z)=>{let a=new T.Group();a.position.set(x,y,z);p.add(a);return a};
function rays(p,n,r,w,h,d,z,m,start=0){
 let o=new T.InstancedMesh(new T.BoxGeometry(w,h,d),m,n);
 for(let j=0;j<n;j++){let a=tau*j/n+start;o.setMatrixAt(j,new T.Matrix4().makeRotationZ(a).setPosition(-sin(a)*r,cos(a)*r,z))}
 p.add(o)
}
let wheels=[];
function gear(x,y,z,r,n,hole,speed){
 let p=group(grp,x,y,z),shape=new T.Shape();
 for(let j=0;j<n;j++)for(let [u,k] of [[0,.9],[.14,1],[.58,1],[.72,.9]]){
  let a=tau*(j+u)/n;shape[j||u?'lineTo':'moveTo'](cos(a)*r*k,sin(a)*r*k)
 }
 let holepath=new T.Path();holepath.absarc(0,0,hole,0,tau,true);shape.holes.push(holepath);
 let g=new T.ExtrudeGeometry(shape,{depth:.35,bevelSize:.04,bevelThickness:.035,bevelSegments:1,curveSegments:48});
 add(p,g,copper);ring(p,r*.87,.068,gold,.38);ring(p,hole+.04,.06,gold,.37);
 rays(p,n,hole+(r*.86-hole)*.57,.058,(r*.86-hole)*.63,.08,.39,gold);
 if(x||y){
  rays(p,8,hole*.49,.32,hole,.28,.13,gold);ring(p,r*.2,.12,gold,.32);
  add(p,new T.CylinderGeometry(r*.16,r*.21,.72,12),aqua,0,0,.18).rotation.x=tau/4;
  ring(p,.2,.05,rim,.57)
 }
 gearInlay(p,r,n,hole,ring,rays,gold,aqua,dark,rim);
 wheels.push([p,speed]);return p
}
const wall=add(grp,new T.CylinderGeometry(10.5,10.5,43,48,1,true),dark,0,0,123);wall.rotation.x=tau/4;
for(let i=0;i<9;i++){
 const z=138-4*i,p=group(grp,0,0,z);
 ring(p,9,.32,copper,0);ring(p,8.64,.066,rim,.2);ring(p,9.51,.11,aqua,.9);
 rays(p,24,9.25,.18,1.9,1.5,.4,gold,i*.2)
 if(i%2===0){
  const r=5+i*.34,inner=i===8?5.28:3.7;
  let a=gear(0,0,z,r,56,inner,(i%4?1:-1)*.26);
  ring(a,inner+.33,.047,rim,.43);rays(a,12,inner+.44,.12,.42,.08,.48,rim);
  for(let j=0;j<4;j++){
   let angle=j*tau/4+i*.4;
   gear(cos(angle)*(r+2.15),sin(angle)*(r+2.15),z+.42,2.65,21,1.32,(i%4?-1:1)*.69)
  }
 }else{
  for(let j=0;j<3;j++){
   let u=tau*j/3+i;
   gear(cos(u)*7.12,sin(u)*7.12,z,4.4,32,2.1,(j===1?1:-1)*.54)
  }
 }
}
const gates=group(grp,0,0,104),iris=[];
for(let i=0;i<16;i++){
 let a=i*tau/16,p=group(gates,0,0,0);p.rotation.z=a;
 let q=group(p,0,0,.013*i);
 let shape=new T.Shape();shape.moveTo(-.2,-.1);shape.lineTo(2.65,-.35);shape.lineTo(7,8);shape.lineTo(-.15,8);shape.closePath();
 add(q,new T.ShapeGeometry(shape),i%2?dark:aqua);add(q,new T.BoxGeometry(.052,8,.08),gold,-.14,4,.04);iris.push(q)
}
ring(gates,5.9,.14,rim,.8);ring(gates,5.45,.083,gold,.66);
const light=new T.PointLight(0xff782b,31,26,1.6),blue=new T.PointLight(0x18bafe,30,25,1.7);grp.add(light,blue);
return (t,z)=>{
 grp.visible=z>100;if(!grp.visible)return;
 const u=Math.min(1,Math.max(0,(t-3.5)/2));gates.rotation.z=u*u;
 iris.forEach(p=>p.position.y=8*u*u*(3-2*u));
 for(let [m,k] of wheels)m.rotation.z=k*(t+.1*t*t);
 light.position.set(3*cos(t),3*sin(t),z-1);blue.position.set(-4,-2,z-5)
}
}
function makeMail(scene){
 const T=THREE,letter=new T.Group();scene.add(letter);
 const material=(color,e=0)=>new T.MeshStandardMaterial({color,emissive:e,side:T.DoubleSide,roughness:.56});
 const ink=material(0x693124),gold=material(0xffcb55,0x7f3d09),red=material(0xdc1336,0x450410),paper=material(0xffffd5,0x2a1307),ivory=material(0xffedaf,0x221004);
 function add(g,m,x,y,z,p=letter){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 const box=(x,y,w,h,z,m)=>add(new T.BoxGeometry(w,h,.016),m,x,y,z);
 box(0,0,1.68,1.03,0,ivory);
 function tri(points,m,z){let s=new T.Shape(points.map(p=>new T.Vector2(...p)));add(new T.ShapeGeometry(s),m,0,0,z)}
 tri([[-.84,-.51],[0,.17],[.84,-.51]],paper,.014);
 tri([[-.84,.49],[0,-.22],[.84,.49]],ink,.023);
 tri([[-.84,.51],[0,-.185],[.84,.51]],paper,.028);
 for(let s of [-1,1]){
   box(0,s*.46,1.56,.019,.04,gold);box(s*.78,0,.016,.92,.04,gold);
   for(let i=0;i<3;i++)box(s*(.245+.034*i),-.09+.037*i,.123+.068*i,.024,.05,ink).rotation.z=s*.2;
 }
 engravedMail(letter,add,ivory,paper,gold,ink,red);
 const wings=[];
 for(let s of [-1,1]){
  const p=new T.Group();letter.add(p);p.position.set(s*.83,.05,0);
  for(let i=0;i<4;i++){
   let h=new T.Shape(),w=1.08-i*.157;
   h.moveTo(0,.09);h.quadraticCurveTo(s*w*.55,.08,s*w,.3);
   h.quadraticCurveTo(s*w*.84,-.07,0,-.086);
   const feather=add(new T.ExtrudeGeometry(h,{depth:.034,bevelSize:.008,bevelThickness:.01,bevelSegments:1}),i%2?ivory:gold,0,.195-.114*i,0,p);
   feather.rotation.z=-s*i*.205;
   for(let k=0;k<2;k++){
     const pts=[];
     for(let j=0;j<10;j++){let v=j/9;pts.push(new T.Vector3(s*w*v*.90,.018+.198*v*v+(k?-.055:.042)*(1-v),.049))}
     feather.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.008,5,false),k?ink:gold))
   }
   let cap=add(new T.SphereGeometry(.044,10,8),gold,s*.07,.037,.052,feather);
   cap.scale.z=.6
  }
  wings.push([p,s])
 }
 return {letter,wings}
}
