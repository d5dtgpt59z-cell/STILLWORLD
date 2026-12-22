// Tidekeeper
window.buildTower = function(scene){
  const T=THREE, pi=Math.PI, tau=2*pi, root=new T.Group()
  scene.add(root)
  let seed=268
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const cream=0xe9c196, sandstone=0xc89069, ivory=0xffe2ac, brown=0x683e37, ink=0x231f30,
        red=0x8f3438, jade=0x176569, blue=0x11384a, gold=0xffbd50, brass=0xb36a26, light=0xffe6a2
  const mats=[
    new T.MeshStandardMaterial({vertexColors:false,roughness:.84}),
    new T.MeshStandardMaterial({vertexColors:false,roughness:.31,metalness:.47}),
    new T.MeshBasicMaterial({vertexColors:false,toneMapped:false})
  ]
  const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,24,16)
  const batches=new Map()
  let target=root, frame=new T.Matrix4()
  const v=new T.Vector3(), q=new T.Quaternion(), m=new T.Matrix4(), scale=new T.Vector3()
  function add(g,c,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0,mat=0){
    let bucket=batches.get(target)
    if(!bucket)batches.set(target,bucket=new Map())
    let arr=bucket.get(g)
    if(!arr)bucket.set(g,arr=[[],[],[]])
    q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    m.compose(v.set(x,y,z),q,scale.set(w,h,d)).premultiply(frame)
    arr[mat].push([m.clone(),new T.Color(c)])
  }
  const box=(c,...p)=>add(cube,c,...p)
  const trim=(c,x,y,z,w,h,d,a=0)=>add(cube,c,x,y,z,w,h,d,a,0,0,1)
  const orb=(c,x,y,z,r,mat=1)=>add(r<.12?geo("bead",()=>new T.SphereGeometry(1,8,6)):ball,c,x,y,z,r,r,r,0,0,0,mat)
  const shapes=new Map()
  function geo(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key)}
  function cyl(c,y,r,h,top=r,x=0,z=0,mat=0,n=32){
    const g=geo(['c',top/r,n].join(),()=>new T.CylinderGeometry(top/r,1,1,n))
    add(g,c,x,y,z,r,h,r,0,0,0,mat)
  }
  function ring(c,y,z,r,t,mat=1,flat=false,x=0){
    const g=geo('r'+t/r,()=>new T.TorusGeometry(1,t/r,8,r<.5?24:80))
    add(g,c,x,y,z,r,r,r,0,flat?pi/2:0,0,mat)
  }
  const disc=new T.CylinderGeometry(1,1,1,96)
  function dial(c,r,z,h,mat=0){add(disc,c,0,19,z,r,h,r,0,pi/2,0,mat)}
  function radial(n,fn){
    const old=frame
    for(let i=0;i<n;i++){
      frame=old.clone().multiply(new T.Matrix4().makeRotationY(i*tau/n))
      fn(i)
    }
    frame=old
  }
  function arch(x,y,z,r,t,c,mat=0,depth=.16){
    const g=geo(['a',r,t].join(),()=>{
      const s=new T.Shape()
      s.absarc(0,0,r+t,0,pi,false)
      s.absarc(0,0,r,pi,0,true)
      s.closePath()
      return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:32})
    })
    add(g,c,x,y,z,1,1,depth,0,0,0,mat)
  }
  // Quays and stairs
  cyl(brown,.06,8.6,2,8.1,0,0,0,16)
  cyl(sandstone,1.05,8.35,.42,8.35,0,0,0,16)
  cyl(cream,1.32,8.46,.19,8.46,0,0,0,16)
  radial(4,()=>{
    for(let i=0;i<9;i++)box(i%2?cream:sandstone,0,1.26-i*.15,7.96+i*.35,3.9,.32,.53)
    for(let j of [-1,1]){
      box(brown,j*2.5,.25,9,1,1.8,3.7)
      box(cream,j*2.5,1.2,9,1.16,.25,3.85)
      for(let z of [7.5,10.55]){
        cyl(ink,1.88,.23,1.1,.23,j*2.5,z)
        orb(gold,j*2.5,2.47,z,.25)
      }
    }
  })
  box(sandstone,0,12.55,0,7.46,22.3,7.46)
  for(const [y,w,h,c] of [[1.7,9,.61,brown],[2.14,8.85,.32,cream],[2.45,8.5,.32,sandstone],
    [8.9,8.2,.33,brown],[9.16,8.5,.22,cream],[9.43,8.05,.3,red],[14.35,8.15,.25,brown],
    [14.58,8.38,.26,cream],[14.8,8.5,.15,gold],[23.14,8.13,.35,red],[23.43,8.6,.28,gold],
    [23.72,9,.38,brown],[24.08,9.4,.35,cream],[24.3,9.6,.12,gold],[24.45,9.46,.18,blue],
    [33.5,9,.34,brown],[33.77,9.25,.23,gold],[34,9.6,.28,red],[34.2,9.85,.16,gold]])box(c,0,y,0,w,h,w)
  radial(4,side=>{
    for(let i=0;i<32;i++){
      for(let j=0;j<5;j++)box(new T.Color(cream).multiplyScalar(.71+.32*rand()),(j-2)*1.48,2.78+i*.64,3.72,1.465,.625,.13)
    }
    for(let sign of [-1,1]){
      let x=sign*3.63
      box(brown,x,13,3.8,.79,20,.56)
      box(cream,x,13,4,.58,20,.42)
      trim(gold,x,13,4.22,.07,20,.05)
      for(let y of [2.9,8.55,9.88,14,15.32,22.68])box(land(y),x,y,3.93,.93,.46,.86)
      function land(y){return y<9?sandstone:ivory}
    }
    for(let i=-1;i<=1;i++){
      for(let [y,h] of [[6.7,4.1],[12.55,2.95]]){
        const x=i*2.05
        box(blue,x,y-h/2,3.88,1.24,h,.18)
        arch(x,y,3.79,0,.62,blue)
        arch(x,y,3.88,.61,.24,ivory)
        arch(x,y,4,.58,.06,gold,1)
        for(let k of [-1,1]){
          box(ivory,x+.73*k,y-h/2,3.98,.21,h,.22)
          add(cube,light,x+.235*k,y-h/2,4,.36,h-.24,.05,0,0,0,2)
        }
        orb(light,x,y+.19,3.99,.22,2)
        for(let j=1;j<4;j++)box(brown,x,y-h*j/4,4.05,1.15,.09,.08)
      }
    }
    box(red,0,19,3.86,6.84,7.94,.16)
    for(let s of [-1,1])for(let j of [-1,1]){
      trim(gold,s*2.92,19+j*3.37,4,.61,.61,.18,pi/4)
      trim(jade,s*2.92,19+j*3.37,4.1,.44,.44,.1,pi/4)
    }
    dial(ink,3.82,4.14,.44)
    dial(brass,3.69,4.39,.19,1)
    dial(blue,3.47,4.5,.12)
    dial(jade,2.55,4.56,.08)
    dial(ink,2.15,4.61,.055)
    for(let [r,t,c] of [[3.68,.09,gold],[3.48,.05,ivory],[3.32,.035,gold],[2.67,.06,gold],[2.5,.04,light],[2.15,.07,brass],[1.87,.025,gold],[.92,.046,gold]])ring(c,19,4.63,r,t,c===light?2:1)
    for(let i=0;i<60;i++){
      const a=i*tau/60,S=Math.sin(a),C=Math.cos(a),big=i%5===0
      add(cube,big?light:gold,3.02*S,19+3.02*C,4.65,big?.145:.052,big?.53:.21,.065,-a,0,0,big?2:1)
      if(big){
        trim(gold,2.41*S,19+2.41*C,4.68,.23,.23,.07,pi/4-a)
        ring(brass,19+1.42*C,4.67,.365,.025,1,false,1.42*S)
      }
      orb(i%2?brass:gold,3.58*S,19+3.58*C,4.56,.058)
      if(i%2===0)trim(gold,.83*S,19+.83*C,4.69,.065,.92,.065,-a)
    }
    dial(gold,.62,4.72,.09,1)
    for(let [a,l,z] of [[1.04,2.21,4.86],[-.89,2.87,4.98]]){
      const S=Math.sin(a),C=Math.cos(a)
      trim(ink,S*l*.4,19+C*l*.4,z,.21,l*1.21,.11,-a)
      trim(gold,S*l*.4,19+C*l*.4,z+.065,.116,l*1.21,.05,-a)
      trim(gold,S*l,19+C*l,z,.3,.3,.13,pi/4-a)
      orb(light,S*l,19+C*l,z+.085,.082,2)
    }
    orb(brass,0,19,5.04,.32)
    orb(light,0,19,5.23,.17,2)
  })
  radial(4,()=>{
    const x=3.86,z=3.86
    cyl(cream,28.2,.55,7.6,.49,x,z,0,12)
    for(let [y,r,h,c] of [[24.8,.85,.5,sandstone],[25.18,.71,.28,gold],[25.46,.61,.24,red],[29.87,.57,.22,gold],[30.17,.69,.38,jade],[30.48,.79,.21,gold],[32.37,.62,3,brown],[33.19,.84,.39,cream]])cyl(c,y,r,h,r,x,z,1,12)
    for(let j=0;j<8;j++)cyl(gold,27.73,.049,4.31,.049,x+.52*Math.sin(j*pi/4),z+.52*Math.cos(j*pi/4),1,8)
    arch(0,30.13,3.52,3.23,.71,red,0,.64)
    arch(0,30.13,4.16,3.21,.087,gold,1)
    arch(0,30.13,4.16,3.81,.087,gold,1)
    for(let j=-8;j<=8;j++){
      const a=j*pi/17
      trim(j%2?jade:cream,3.545*Math.sin(a),30.13+3.545*Math.cos(a),4.19,.57,.47,.093,-a)
    }
    for(let i=-6;i<=6;i++){
      box(jade,i*.55,25.15,4.39,.13,1.28,.17)
      trim(gold,i*.55,25.27,4.39,.35,.35,.14,pi/4)
    }
    trim(gold,0,25.8,4.39,7.6,.12,.23)
    cyl(jade,35.57,1.18,3.24,.02,x,z,1,8)
    orb(gold,x,37.3,z,.22)
  })
  for(let i=0;i<18;i++){
    let r=5.43*Math.pow(1-i/18,1.58)+.23
    cyl(i%6===0?red:jade,34.5+i*.42,r,.51,r*.89,0,0,1,8)
    cyl(i%6===0?gold:blue,34.26+i*.42,r+.04,.084,r+.04,0,0,1,8)
  }
  cyl(gold,42.55,.37,3.02,.012,0,0,1)
  orb(gold,0,42.5,0,.46)
  box(brown,0,32.32,0,8.44,.53,.63)
  const bell=new T.Group(),clapper=new T.Group()
  root.add(bell)
  bell.position.y=32.26
  bell.add(clapper)
  target=bell
  cyl(brass,-.47,.45,.86,.34,0,0,1)
  const profile=[[.001,-.56],[.78,-.56],[1.2,-.63],[1.51,-.79],[1.7,-1.1],[1.77,-1.5],[1.86,-2.36],[2.02,-3.07],[2.24,-3.66],[2.56,-4.04],[2.87,-4.21],[2.91,-4.34],[2.84,-4.44],[2.48,-4.44],[2.22,-4.21],[1.92,-3.8],[1.65,-3.06],[1.43,-1.38],[.001,-1.05]]
  const body=new T.LatheGeometry(profile.reverse().map(p=>new T.Vector2(...p)),96)
  const colors=[]
  for(let i=0;i<body.attributes.position.count;i++){
    const n=i%profile.length
    const col=new T.Color(n<6?brown:n===6?brass:gold)
    col.multiplyScalar(.76+.24*Math.sin(i*.12)**2).toArray(colors,i*3)
  }
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.45,side:T.DoubleSide})
  bell.add(new T.Mesh(body,metal))
  for(let [y,r,t,c] of [[-.66,1.15,.075,gold],[-1.14,1.71,.085,brass],[-1.33,1.755,.045,ivory],[-2.86,1.98,.069,brass],[-3.03,2.02,.045,ivory],[-3.67,2.25,.11,brass],[-4.23,2.83,.085,gold],[-4.4,2.83,.055,ivory]])ring(c,y,0,r,t,1,true)
  radial(24,i=>{
    trim(brass,0,-3.36,2.13,.35,.35,.077,pi/4)
    trim(i%2?red:jade,0,-3.36,2.18,.23,.23,.065,pi/4)
    if(i%3===0){
      ring(brass,-2.14,1.86,.46,.042)
      for(let j=0;j<8;j++){
        let a=j*pi/4
        trim(brass,.25*Math.sin(a),-2.14+.25*Math.cos(a),1.89,.072,.32,.064,-a)
      }
      orb(jade,0,-2.14,1.91,.155)
    }
  })
  target=clapper
  cyl(brown,-2.63,.127,3.38,.127,0,0,1)
  orb(brass,0,-4.38,0,.55)
  orb(gold,0,-4.86,0,.21)
  for(const [parent,bucket] of batches)for(const [g,arr] of bucket)arr.forEach((items,k)=>{
    if(!items.length)return
    const mesh=new T.InstancedMesh(g,mats[k],items.length)
    items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)})
    parent.add(mesh)
  })
  const glow=new T.PointLight(0xffb454,0,11,2)
  glow.position.set(-1,28.8,4.5)
  root.add(glow)
  return function(t){
    const d=t-19
    const envelope=Math.exp(-Math.max(0,d)*.39)*Math.max(0,Math.min(1,1+d*.49))
    bell.rotation.z=.38*Math.cos(d*3.8)*envelope
    clapper.rotation.z=-.5*Math.cos(d*3.8)*envelope
    glow.intensity=13+95*Math.exp(-Math.abs(d)*5)
  }
}
