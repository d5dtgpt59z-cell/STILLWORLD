// Rolled edge, pressed wax and gilt compass rose
function engravedMail(parent,add,ivory,paper,gold,ink,red){
 const T=THREE,{PI,cos,sin}=Math,tau=2*PI;
 let seed=3827;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function grain(n,rough){
  const a=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
   const v=Math.min(255,Math.max(1,224+rough*(random()-.55)+11*sin(i/18)+9*sin(i*.53)));
   a.set([v,v*.96,v*.90,255],4*i)
  }
  const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t
 }
 let fiber=grain(768,77);
 for(let m of [paper,ivory]){m.map=fiber;m.bumpMap=fiber;m.bumpScale=.0015}
 const metal=(c,e,r=.28)=>new T.MeshStandardMaterial({color:c,emissive:e,metalness:.62,roughness:r,side:T.DoubleSide});
 const bronze=metal(0xa74315,0x350803),cream=metal(0xffe492,0x754219),cyan=metal(0x087681,0x002e35,.12),ruby=metal(0x8d081c,0x280008);
 red.roughness=.26;red.bumpMap=grain(192,35);red.bumpScale=.00085;
 gold.roughness=.23;gold.metalness=.48;
 const cy=-.067;
 const mesh=(g,m,x,y,z)=>add(g,m,x,y+cy,z);
 const edge=(r,z,w,m)=>mesh(new T.TorusGeometry(r,w,8,128),m,0,0,z);
 const line=(x,y,z,l,w,a,m)=>mesh(new T.BoxGeometry(l,w,.0016),m,x,y,z).rotation.z=a;
 function dot(x,y,z,r,m,d=.65){mesh(new T.SphereGeometry(r,12,8),m,x,y,z).scale.z=d}
 function diamond(x,y,z,r,m,a=0){
  let k=mesh(new T.OctahedronGeometry(r),m,x,y,z);
  k.scale.set(1.8,.77,.34);k.rotation.z=a
 }
 function bead(r,z,w,n,m){
  const o=new T.InstancedMesh(new T.SphereGeometry(w,9,6),m,n);
  for(let i=0;i<n;i++){const a=tau*i/n;o.setMatrixAt(i,new T.Matrix4().makeTranslation(r*cos(a),cy+r*sin(a),z))}
  parent.add(o)
 }
 for(let s of [-1,1]){
  for(let i=0;i<2;i++){
   const a=i?-.425:.425;
   line(0,a-cy,.045,1.51,.0035,0,bronze);
   for(let j=0;j<12;j++)diamond(s*(.055+j*.058),a-cy,.048,.0052,j%3?gold:bronze)
   diamond(s*.71,a-cy,.051,.022,bronze);diamond(s*.71,a-cy,.054,.014,gold);
   for(let j=0;j<3;j++)line(s*(.70-j*.024),a*(.86+j*.043)-cy,.046,.078,.006,s*(i?1:-1)*.78,gold)
  }
  line(s*.75,-cy,.045,.855,.004,PI*.5,bronze)
  for(let i=0;i<16;i++){
    let u=.25+i*.044;
    line(s*u,-.185+.826*u-cy+.02,.038,.029,.004,s*.693,bronze)
  }
  for(let i=0;i<3;i++){
   let y=.037*i-.09-cy;
   line(s*(.232+.037*i),y+.005,.061,.116+.066*i,.011,s*.2,cream)
   diamond(s*(.303+i*.069),y+.02,.061,.01,bronze,s*.2)
  }
 }
 const wax=new T.Shape();
 for(let i=0;i<160;i++){
  let a=i*tau/160,r=.19+.005*sin(5*a)+.006*cos(9*a)+.002*sin(15*a)+.014*Math.max(0,cos(3*a+.9))**8;
  wax[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)
 }
 mesh(new T.ExtrudeGeometry(wax,{depth:.036,bevelSize:.009,bevelThickness:.011,bevelSegments:4}),red,0,0,.055);
 for(let j=0;j<7;j++){let a=4+j*.95,r=.223+.023*sin(j*11);dot(cos(a)*r,sin(a)*r,.039,.006+.011*random(),red)}
 edge(.172,.093,.013,ruby);edge(.162,.104,.0036,cream);
 mesh(new T.CircleGeometry(.159,128),ruby,0,0,.104);
 bead(.151,.106,.0049,90,gold);edge(.142,.107,.0025,cream);edge(.125,.109,.004,bronze);
 for(let i=0;i<48;i++){
  const a=i*tau/48,r=.133;
  line(r*cos(a),r*sin(a),.109,i%3?.006:.014,.0026,a,gold);
  if(i%3===0)diamond(.109*cos(a),.109*sin(a),.113,.007,cream,a);
 }
 for(let i=0;i<16;i++){
  let a=i*tau/16;
  const w=.031,r=i%2?.08:i%4?.113:.139;
  for(let s of [-1,1]){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([.013,0,.157,r,0,.119,.056,w*s*.66,.116,.013,0,.157,.056,w*s*.66,.116,.018,w*s,.121],3));
   g.computeVertexNormals();mesh(g,s===1?gold:cream,0,0,0).rotation.z=a
  }
 }
 edge(.036,.149,.005,bronze);edge(.03,.155,.0037,cream);
 let jewel=mesh(new T.IcosahedronGeometry(.028,1),cyan,0,0,.155);jewel.scale.z=.52;
 dot(-.009,.009,.168,.0043,new T.MeshBasicMaterial({color:0xffffd1}));
}
function gearInlay(p,r,n,hole,ring,rays,gold,aqua,dark,rim){
 const T=THREE,tau=Math.PI*2;
 const orbit=(g,m,d,z,count,offset=0)=>{
  const inst=new T.InstancedMesh(g,m,count);
  for(let j=0;j<count;j++){
   let a=tau*j/count+offset;
   inst.setMatrixAt(j,new T.Matrix4().makeRotationZ(a).setPosition(-Math.sin(a)*d,Math.cos(a)*d,z))
  }
  p.add(inst)
 }
 const mid=(r*.88+hole)*.5,span=r*.88-hole;
 ring(p,mid,span*.17,dark,.307);
 ring(p,r*.825,.027,rim,.406);
 ring(p,hole+.14,.024,aqua,.405);
 orbit(new T.SphereGeometry(.082,8,5),gold,mid,.443,n,Math.PI/n);
 orbit(new T.BoxGeometry(.073,.018,.017),dark,mid,.523,n,Math.PI/n);
 rays(p,n*3,r*.85,.019,.106,.038,.412,gold);
 if(n===56){
  ring(p,mid+span*.12,.024,gold,.43);
  orbit(new T.OctahedronGeometry(.123),aqua,mid,.514,14);
  orbit(new T.TorusGeometry(.14,.025,5,14),gold,mid,.496,14);
  for(let i=0;i<2;i++){
   const pts=[];for(let j=0;j<=448;j++){
    const a=tau*j/448,d=mid+span*(.23+.062*Math.sin(a*28+Math.PI*i));
    pts.push(new T.Vector3(d*Math.cos(a),d*Math.sin(a),.424))
   }
   p.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),448,.016,4,false),gold))
  }
 }
}
