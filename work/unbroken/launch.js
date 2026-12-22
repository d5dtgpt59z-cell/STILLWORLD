window.buildLaunch=function(scene){
 const T=THREE,pi=Math.PI,V=(...a)=>new T.Vector3(...a),boat=new T.Group(),wheel=new T.Group()
 scene.add(boat);boat.add(wheel);wheel.position.set(0,.33,-3.01)
 const teak=0x91472a,wood=0xd59255,dark=0x46262a,red=0xb12c28,gold=0xffbd57,brass=0xb5682a,green=0x126364,navy=0x102a39,white=0xffedbc,skin=0xdc895d
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,16),hoop=new T.TorusGeometry(1,.088,8,36),batches=new Map(),dummy=new T.Object3D()
 let parent=boat
 function put(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(!batches.has(parent))batches.set(parent,new Map())
   const b=batches.get(parent)
   if(!b.has(g))b.set(g,[])
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   if(rx.isQuaternion)dummy.quaternion.copy(rx)
   else dummy.rotation.set(rx,ry,rz)
   dummy.updateMatrix()
   b.get(g).push([dummy.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>put(cube,...a),oval=(...a)=>put(ball,...a),cyl=(c,x,y,z,r,h)=>put(tube,c,x,y,z,r,h,r)
 function rod(c,r,a,b){
   const u=V(...a),v=V(...b),dir=v.clone().sub(u),mid=u.lerp(v,.5)
   put(tube,c,mid.x,mid.y,mid.z,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
 }
 // Loft each strake between measured stations. The sheer rises near the stem.
 const profile=[[-2.68,.8],[-2.21,1.13],[-1.55,1.28],[.6,1.32],[1.57,1.2],[2.24,.97],[2.85,.58],[3.39,.06]]
 const sheer=z=>.065*Math.max(z-1,0)**2
 function course(c,y,h,r,s){
   const pts=[],quad=(a,b,d,e)=>pts.push(...a,...b,...d,...a,...d,...e)
   let last
   for(const [z,w] of profile){
     const Y=y+sheer(z)*Math.max(0,y)
     const row=[[-w*r,Y,z],[w*r,Y,z],[w*s,Y+h,z],[-w*s,Y+h,z]]
     if(last)for(let i=0;i<4;i++)quad(last[i],last[(i+1)%4],row[(i+1)%4],row[i])
     else quad(...row)
     last=row
   }
   quad(...last)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals()
   put(g,c,0,0,0,1,1,1)
 }
 course(red,-.49,.61,.53,.87)
 course(gold,.09,.06,.89,.9)
 course(green,.14,.55,.88,1)
 course(wood,.68,.07,1.03,1.03)
 for(let j=0;j<5;j++)course(j===0?navy:teak,.19+.11*j,.016,.908+j*.024,.908+j*.024)
 for(let j=-10;j<=10;j++)box(teak,j*.108,.754,-.13,.008,.01,4.04)
 for(let k of [-1,1]){
  let prev
  for(let [z,w] of profile){
    const x=k*w,y=.75+sheer(z)*.68
    cyl(brass,x,y+.176,z,.033,.36);oval(gold,x,y+.36,z,.057,.057,.057)
    for(let h of [.19,.36])if(prev)rod(h>.2?teak:gold,h>.2?.038:.014,[prev.x,prev.y+h,prev.z],[x,y+h,z])
    prev={x,y,z}
  }
  for(let j=0;j<5;j++){
   const z=-1.36+j*.49
   oval(navy,k*1.252,.454,z,.052,.13,.13)
   put(hoop,gold,k*1.29,.454,z,.132,.132,.132,0,pi/2)
  }
  for(let z of [-1.83,1.58]){
    rod(white,.022,[k*1.22,1.09,z],[k*1.385,.63,z])
    oval(white,k*1.385,.53,z,.098,.26,.098)
    cyl(red,k*1.385,.59,z,.1,.065)
  }
  // Paddle support beams and bearings
  rod(teak,.072,[k*.84,.71,-2.28],[k*.84,.33,-3.01])
  rod(gold,.088,[k*.84,.33,-3.01],[k*.95,.33,-3.01])
 }
 parent=wheel
 for(let j=0;j<12;j++){
   const a=j*pi/6,s=Math.sin(a),c=Math.cos(a)
   box(j%2?red:teak,0,c*.503,s*.503,1.45,.16,.072,a)
   for(let k of [-1,1])rod(brass,.024,[k*.59,0,0],[k*.59,c*.51,s*.51])
 }
 for(let k of [-1,1])put(hoop,gold,k*.59,0,0,.42,.42,.42,0,pi/2)
 parent=boat
 // Wheelhouse, shutters, bronze pipes and side lamps
 box(teak,0,1.085,.18,1.81,.68,1.55)
 for(let j=0;j<5;j++)box(j%2?green:0x185455,0,.84+j*.127,.18,1.85,.119,1.58)
 for(let y of [.79,1.43,2.47])box(wood,0,y,.18,1.93,.085,1.69)
 for(let k of [-1,1]){
   for(let z of [-.55,.04,.91]){
    box(teak,k*.868,1.97,z,.095,1.1,.093)
    for(let y of [1.53,2.39])box(gold,k*.868,y,z,.12,.07,.118)
   }
   for(let j=0;j<6;j++)box(wood,k*.876,1.62+j*.134,-.27,.083,.105,.51,.22)
   cyl(brass,k*.81,2.64,.91,.1,.28)
   oval(k<0?red:green,k*.81,2.8,.91,.105,.115,.105)
   put(hoop,red,k*.988,1.19,.41,.26,.26,.26,0,pi/2)
   put(hoop,white,k*.988,1.19,.41,.213,.213,.213,0,pi/2)
 }
 for(let i=-8;i<=8;i++){
  const x=i*.13
  box(i%2?green:0x236971,x,2.693-.12*x*x,.18,.136,.125,2.02,0,0,-.24*x)
  box(brass,x,2.764-.12*x*x,.18,.012,.02,2.036)
  box(gold,x,2.693-.12*x*x,1.2,.135,.134,.028,0,0,-.24*x)
 }
 cyl(brass,.32,2.01,-1.08,.251,2.55)
 for(let [y,c,r,h] of [[1.1,navy,.36,.7],[1.53,gold,.29,.11],[2.65,red,.263,.35],[2.88,gold,.275,.06],[3.27,navy,.296,.19],[3.39,gold,.31,.057],[3.42,dark,.241,.012]])cyl(c,.32,y,-1.08,r,h)
 cyl(gold,-.04,3.43,.49,.034,1.43)
 oval(gold,-.04,4.17,.49,.07,.07,.07)
 for(let k of [-1,1]){
  rod(dark,.012,[-.04,3.88,.49],[k*.9,1.13,-2.21])
  rod(teak,.012,[-.04,3.9,.49],[k*.81,2.72,.91])
 }
 rod(dark,.014,[-.04,3.94,.49],[0,1.42,3.39])
 // Mail in waxed canvas parcels
 function parcel(x,y,z,w,h,d,c){
   box(c,x,y+h/2,z,w,h,d)
   for(let k of [-1,1])box(white,x+k*w*.32,y+h/2,z,.031,h+.012,d+.015)
   box(teak,x,y+h/2,z,w+.012,h+.017,.032)
   box(white,x,y+h*.6,z+d*.5+.01,w*.29,h*.42,.014)
   oval(red,x,y+h*.54,z+d*.5+.024,.041,.04,.011)
 }
 for(let k of [-1,1]){
  parcel(k*.45,.76,1.53,.82,.42,.8,wood)
  parcel(k*.41,1.19,1.48,.64,.22,.54,k<0?red:green)
  parcel(k*.37,.84,2.18,.62,.32,.38,teak)
  parcel(k*.51,.76,-1.99,.88,.6,.75,wood)
 }
 parcel(-.46,.76,-1.095,.65,.95,.6,red)
 // Helmsman and brass wheel
 const cx=-.29
 oval(navy,cx,1.568,.24,.245,.46,.19)
 oval(red,cx,1.844,.24,.178,.063,.173)
 oval(skin,cx,2.03,.25,.17,.194,.166)
 oval(white,cx,1.969,.313,.177,.148,.142)
 oval(skin,cx,2.023,.415,.057,.053,.051)
 oval(navy,cx,2.184,.31,.218,.041,.238)
 oval(white,cx,2.249,.24,.2,.087,.192)
 oval(gold,cx,2.231,.43,.04,.043,.018)
 put(hoop,brass,cx,1.592,.73,.23,.23,.23)
 for(let i=0;i<6;i++){
   const a=i*pi/3
   rod(teak,.018,[cx,1.592,.73],[cx+.27*Math.cos(a),1.592+.27*Math.sin(a),.73])
 }
 for(let k of [-1,1]){
  oval(navy,cx+k*.077,2.076,.397,.017,.021,.015)
  oval(skin,cx+k*.17,2.04,.245,.038,.058,.032)
  rod(navy,.08,[cx+k*.17,1.746,.23],[cx+k*.295,1.54,.398])
  rod(navy,.074,[cx+k*.295,1.54,.398],[cx+k*.205,1.68,.66])
  oval(skin,cx+k*.205,1.68,.69,.072,.078,.076)
 }
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6,metalness:.16})
 for(const [group,set] of batches)for(const [g,items] of set){
  const mesh=new T.InstancedMesh(g,material,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
 }
 const flags=[]
 for(let i=0;i<11;i++){
   let mesh=new T.Mesh(new T.BoxGeometry(.017,.288-i*.021,.083),new T.MeshStandardMaterial({color:i===2?gold:red}))
   mesh.castShadow=mesh.receiveShadow=true
   boat.add(mesh);flags.push(mesh)
 }
 return function(t){
  const travel=Math.max(0,(t-5.5)*2)
  boat.position.set(2.9,.038*Math.sin(t*2.42),14+travel)
  boat.rotation.set(.019*Math.sin(t*1.72),0,.039*Math.sin(t*1.8))
  wheel.rotation.x=travel/.52
  flags.forEach((mesh,i)=>{
    const a=t*8-i*.65
    mesh.position.set(-.04+.009*i*Math.sin(a),3.936+.019*Math.cos(a),.45-i*.072)
    mesh.rotation.y=.071*i*Math.cos(a)
  })
 }
}
