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

  // Chase tapered raised lines into flat panels or onto a turned surface.
  function chasing(strokes,project=(x,y,z)=>[x,y,z]){
    const vertices=[],faces=[]
    for(const [path,width] of strokes){
      const curve=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x,y,0)))
      const count=path.length*3
      for(let i=0;i<=count;i++){
        const u=i/count,p=curve.getPoint(u),t=curve.getTangent(u)
        const r=width*(.17+.83*Math.sin(pi*u)**.45)
        let base=vertices.length/3
        for(let j=-1;j<=1;j++){
          vertices.push(...project(p.x-j*t.y*r,p.y+j*t.x*r,j?0:r*1.15))
          if(i&&j<1){
            const k=base+j+1
            faces.push(k-3,k,k+1,k-3,k+1,k-2)
          }
        }
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setIndex(faces)
    geometry.computeVertexNormals()
    return geometry
  }
  const ornament=[]
  for(let h of [-1,1]){
    function line(path,r){ornament.push([path.map(([x,y])=>[h*x,y]),r])}
    line([[0,-.55],[.09,-.39],[.32,-.22],[.39,.01],[.32,.16],[.19,.18],[.13,.07],[.21,.015],[.24,.09]],.029)
    line([[0,-.36],[.14,-.24],[.19,-.095],[.09,-.16],[0,-.36]],.022)
    line([[0,-.25],[.065,.02],[.044,.22],[.155,.32],[.05,.45],[0,.6]],.024)
    line([[.36,-.2],[.47,.02],[.385,.24],[.206,.31],[.24,.43]],.017)
  }
  const flourish=chasing(ornament)
  const jewel=new T.OctahedronGeometry(1)
  function gem(c,x,y,z,w,h,a=0,d=.08){add(jewel,c,x,y,z,w,h,d,a,0,0,1)}
  function filigree(c,x,y,z,w,h,a=0){add(flourish,c,x,y,z,w,h,.9,a,0,0,1)}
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

    // A continuous dentil course, carved pilasters and fluted lancet surrounds.
    for(let y of [8.9,14.36,23.65])for(let i=-9;i<=9;i++){
      box(i%2?sandstone:cream,i*.425,y-.24,4.03,.26,.32,.39)
      trim(gold,i*.425,y-.16,4.25,.19,.085,.07)
    }
    for(let x of [-3.63,3.63]){
      for(let j of [-1,1])box(ivory,x+j*.205,12.7,4.23,.072,19.6,.087)
      for(let y of [4.55,7,11.95,16.55,21.35]){
        box(red,x,y,4.235,.326,1.86,.032)
        filigree(gold,x,y,4.26,.34,1.45)
        gem(gold,x,y+.93,4.29,.16,.21)
      }
    }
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

        for(let j=-4;j<=4;j++){
          let a=j*pi/10
          box(j===0?ivory:cream,x+.745*Math.sin(a),y+.745*Math.cos(a),4.073,.178,j===0?.41:.22,.126,-a)
        }
        for(let sign of [-1,1]){
          let u=x+.73*sign
          cyl(sandstone,y-h*.5,.089,h,.089,u,4.125,0,10)
          for(let k of [y-.09,y-h+.1])box(ivory,u,k,4.113,.345,.182,.285)
          arch(x+.234*sign,y-.35,4.043,.196,.048,brass,1,.098)
        }
        filigree(gold,x,y+.96,4.01,1.09,.65)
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

    // The regulator's openwork sunburst and enamel chapter ring.
    for(let i=0;i<12;i++){
      let a=(i+.5)*tau/12,S=Math.sin(a),C=Math.cos(a)
      filigree(gold,1.375*S,19+1.375*C,4.674,.715,1.39,-a)
      gem(light,1.89*S,19+1.89*C,4.692,.062,.14,-a)
      gem(brass,3.00*S,19+3.00*C,4.63,.135,.249,-a)
      gem(jade,3.00*S,19+3.00*C,4.68,.087,.192,-a)
      for(let j of [-1,1]){
        const b=a+j*.101
        gem(gold,2.31*Math.sin(b),19+2.31*Math.cos(b),4.624,.054,.104,-b)
      }
    }
    for(let i=0;i<120;i++){
      let a=i*tau/120
      trim(i%2?gold:brass,3.4*Math.sin(a),19+3.4*Math.cos(a),4.609,.066,.113,.069,-a)
      trim(cream,2.027*Math.sin(a),19+2.027*Math.cos(a),4.649,.033,i%5?.067:.146,.045,-a)
    }
    for(let j of [-1,1])for(let k of [-1,1]){
      const a=Math.atan2(j,k)
      filigree(gold,j*2.92,19+k*2.935,4.38,1.97,.97,-a)
      gem(jade,j*2.94,19+k*3.44,4.38,.151,.22,-a)
    }
    ring(gold,19,4.72,.625,.038)
    ring(brass,19,4.785,.492,.028)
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

    // Scalloped soffit and pendant bosses below the belfry arch.
    for(let j=-8;j<=8;j++){
      const a=j*pi/17,S=Math.sin(a),C=Math.cos(a)
      gem(j%2?gold:brass,3.546*S,30.13+3.546*C,4.26,.211,.19,-a)
      gem(j%2?red:jade,3.546*S,30.13+3.546*C,4.314,.115,.117,-a)
      filigree(gold,3.026*S,30.13+3.026*C,4.168,.636,.52,pi-a)
      if(j%2===0)gem(gold,2.76*S,30.13+2.76*C,4.165,.059,.108,-a)
    }
    for(let k of [-1,1]){
      for(let i=0;i<3;i++){
        const y=30.94+i*.8
        box(red,k*3.84,y,4.391,.67,.765,.1)
        filigree(gold,k*3.84,y,4.46,.71,.67)
      }
      for(let y of [25.78,29.56,29.72])cyl(brass,y,.583,.075,.583,k*x,z,1,12)
      filigree(gold,2.99*k,32.84,4.263,.99,1.16,-k*.72)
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

  // Wrap the relief around the actual revolved profile so the chaser's lines
  // hug the shoulder, waist and flared sound bow throughout the swing.
  function shell(u,y,z){
    let r=1
    for(let i=profile.length-1;i>6;i--){
      const [r0,y0]=profile[i], [r1,y1]=profile[i-1]
      if(y<=y0&&y>=y1){
        r=r0+(r1-r0)*(y-y0)/(y1-y0)
        break
      }
    }
    return [(r+z+.009)*Math.sin(u),y,(r+z+.009)*Math.cos(u)]
  }
  const vines=chasing(ornament,(x,y,z)=>shell(x*.367,-2.10+y*1.24,z))
  const skirt=chasing(ornament,(x,y,z)=>shell(-x*.24,-3.96-y*.382,z))
  const border=[]
  for(const sign of [-1,1]){
    let path=[]
    for(let i=0;i<=10;i++)path.push([i/10,-2.685+sign*.09*Math.sin(i*pi/5)])
    border.push([path,.023])
  }
  const braid=chasing(border,(x,y,z)=>shell(x*pi/8,y,z))
  radial(16,i=>{
    if(i%2){
      add(vines,0x854019,0,0,0,1,1,1,0,0,0,1)
      gem(ivory,0,-1.71,1.813,.048,.101,0,.04)
    }
    add(braid,brass,0,0,0,1,1,1,0,0,0,1)
    gem(brass,0,-.922,1.618,.212,.17,0,.09)
    gem(jade,0,-.922,1.67,.109,.085,0,.067)
  })
  for(let [y,r] of [[-1.44,1.765],[-2.545,1.903],[-2.806,1.97],[-3.12,2.045],[-3.541,2.199],[-4.13,2.732]]){
    ring(0x823d19,y,0,r,.03,1,true)
    ring(ivory,y-.036,0,r+.021,.017,1,true)
  }
  radial(24,i=>{
    add(skirt,0x863e15,0,0,0,1,1,1,0,0,0,1)
    orb(gold,0,-4.317,2.901,.046)
    gem(gold,0,-3.36,2.222,.062,.067,0,.063)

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
