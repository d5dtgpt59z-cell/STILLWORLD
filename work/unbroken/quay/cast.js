// Cross-sections of the skull, in head-local coordinates. Cylindrical UVs keep
// the eyelids attached to the cheekbones through turns and foreshortening.
function buildCast(root){
 const T=THREE,{sin,cos,PI}=Math,V=(...a)=>new T.Vector3(...a);
 function portrait(type,closed){
  if(type>=2){
   const map=new T.CanvasTexture(townMap(type-2,closed));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }
  let v=document.createElement('canvas');v.width=1024;v.height=512;
  const g=v.getContext('2d'),ink='#1b1024',shade='#b75146',hair=type===1?'#6d211b':ink;
  function shape(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
  let flesh=g.createLinearGradient(0,120,0,510);
  for(let [a,c] of [[0,'#9f5245'],[.27,'#f69d73'],[.51,'#ffcf98'],[.8,'#ffbc86'],[1,'#d77452']])flesh.addColorStop(a,c)
  g.fillStyle=flesh;g.fillRect(0,0,1024,512);
  for(let j of [-1,1]){
   g.save();g.translate(512,0);g.scale(j,1)
   shape('M4 219 Q52 186 168 191 L124 223 L108 252 L48 252Z','#d97b56')
   shape(type===0?'M19 248 Q53 220 153 206 L120 224 Q67 236 19 248':'M23 229 Q102 190 144 213 Q100 206 23 236',hair)
   shape('M32 260 Q68 226 139 251 Q89 237 32 260',shade)
   if(!closed){
    shape('M31 283 Q66 240 135 257 Q103 306 31 283','#fff6d9')
    g.save();g.clip(new Path2D('M31 283 Q66 240 135 257 Q103 306 31 283'))
    let x=76+(type===0?4:-2)*j
    for(let [r,c,y] of [[24,ink,265],[20,type===1?'#925332':'#384973',267],[12,ink,263],[6,'#fffef2',259]]){
     g.fillStyle=c;g.beginPath();g.ellipse(x+(r===6?-9:0),y,r,r*1.24,0,0,2*PI);g.fill()
    }
    g.restore()
    shape('M28 285 Q56 244 118 245 L148 235 L131 257 Q73 248 28 285',ink)
    shape('M44 287 Q92 298 117 279 Q91 301 44 287','#78353b')
    if(type===1)shape('M107 248 L137 228 L128 247Z',ink)
   }else shape('M29 284 Q81 308 141 273 Q103 310 29 291',ink)
   shape('M0 334L19 327L8 336',shade)
   shape('M0 379 Q18 375 53 389 L0 384Z',ink)
   shape('M0 403 L24 402 L0 409Z','#dc704e')
   if(type===1)for(let i=0;i<10;i++){g.fillStyle='#b55743';g.fillRect(79+i*8,318+8*sin(i*13),3,3)}
   if(type===0)for(let i=0;i<51;i++){g.fillStyle='#905043';g.fillRect(i*3,423+23*sin(i*84)-i*.56,2,6)}
   g.restore()
  }
  if(type===0){shape('M322 370L454 288L385 342Z','#a33439');shape('M330 371L417 321L369 353Z','#ffdfa1')}
  let map=new T.CanvasTexture(v);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 function skull(id){
  const a=[],uv=[],indices=[],rows=[[.237,.005,.01,-.01],[.218,.096,.107,-.01],[.17,.153,.166,-.012],[.105,.18,.192,-.007],[.053,.186,.193,0],[.019,.185,.188,0],[-.02,.182,.18,.002],[-.058,.177,.183,.002],[-.082,.17,.182,.002],[-.10,.16,.175,.006],[-.135,.15,.166,.012],[-.159,.14,.153,.021],[-.188,.112,.117,.05],[-.218,.068,.063,.094],[-.232,.024,.026,.117],[-.235,.001,.002,.121]];
  for(let [q,[y,w,d,z]] of rows.entries())for(let m=0;m<=80;m++){
   const h=(m/80-.5)*2*PI,x=w*sin(h),nose=([0,0,0,0,.006,.012,.02,.038,.052,.017][q]||0)*Math.exp(-((h/.138)**2))
   a.push(x*(q>10?(id===0?1.08:id>=2?townsfolk[id-2].jaw:1):1),y,z+d*cos(h)+nose+.014*sin(2*h)**2*Math.max(cos(h),0));uv.push(m/80,.5+y/.475)
   const k=q*81+m;if(q*m)indices.push(k-82,k-1,k,k-82,k,k-81)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g
 }
 const heads=[0,1,...townsfolk.map((_,i)=>i+2)].map(id=>{
  const g=skull(id);return [false,true].map(blink=>{
   const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({map:portrait(id,blink),roughness:.91}),80);mesh.frustumCulled=false;mesh.castShadow=true;root.add(mesh);return mesh
  })
 })
 function hairMesh(id){
  const red=id===1,verts=[],colors=[],idx=[],tint=red?[0x430f26,0x9e2219,0xe95417,0xff942e]:[0x100d20,0x24183e,0x493673,0x7858a3]
  function lock(points,width,ribbon=false){
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p))),N=16,K=10;
   let u=V(0,0,1);
   for(let i=0;i<=N;i++){
    const f=i/N,mid=curve.getPoint(f),dir=curve.getTangent(f),side=V().crossVectors(dir,u).normalize();u=V().crossVectors(side,dir).normalize()
    const w=width*(.59+.69*sin(f*PI))*(1-f**1.3)+.0003;
    for(let j=0;j<K;j++){
     let angle=j*2*PI/K;
     let pos=mid.clone().addScaledVector(side,w*cos(angle)).addScaledVector(u,w*.59*sin(angle));
     let color=new T.Color(tint[j===2?3:j===3||j===1?2:j>5?0:1]).multiplyScalar(.78+.32*sin(f*PI));
     const k=verts.length/3,n=j===K-1?k-K+1:k+1;
     verts.push(...pos.toArray());colors.push(...color.toArray());if(i)idx.push(k-K,k,n,n,n-K,k-K)
    }
   }
  }
  for(let j of [-1,1]){
   for(let k=0;k<11;k++){
    let y=.206-k*.021,side=.147+.031*sin(k*.6)
    lock([[j*.035,y,-.044],[j*side,y+.024,-.055],[j*(side+.033),y-.032,-.202],[j*(.13+.122*sin(k*2)),y-.048+.087*sin(2*k),-.296-.065*cos(k)]],.078)
   }
   for(let k=0;k<6;k++){
    let x=.163+k*.01;
    lock([[j*.081,.203,.051],[j*x,.138,.048-k*.028],[j*(.19+k*.007),-.057,-.019-k*.035],[j*(.174+.054*sin(k)),red?-.26-.032*k:-.15-.019*k,-.095-.043*k],[j*(.228+.06*sin(k)),red?-.43-.038*k:-.132-.015*k,-.15-.049*k]],red?.057:.043)
   }
  }
  for(let j of [-1,1])for(let k=0;k<6;k++){
   let h=k/5;
   lock([[.05*j,.198,.016],[.15*j,.205-.145*h,.102-h*.13],[.245*j,.143-.193*h,.05-h*.125],[j*(.254+.038*cos(k)),.173-.261*h,-.092-h*.12]],.059)
  }
  lock([[.073,.24,.03],[.074,.304,.077],[-.08,.231,.147],[-.209,.111,.151]],.061);
  lock([[.089,.239,.055],[.015,.239,.167],[-.065,.128,.205],[-.13,.031,.174]],.04);
  for(let i=0;i<10;i++){
   let k=i/9,x=-.201+.396*k;
   lock([[.04,.193,.036],[x*.5+.029,.237+.032*sin(i*2),.141],[x,.116+.048*cos(i),.201-.07*x*x*20],[x-.087+.065*k,.069+.075*cos(i*1.5),.193-.064*Math.abs(k-.5)]],.045+.017*sin(i))
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68}));m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=true;root.add(m);return m
 }
 function drape(red){
  const W=42,H=19,geo=new T.BufferGeometry(),colors=[],idx=[];
  const verts=new T.BufferAttribute(new Float32Array((W+1)*(H+1)*3),3);
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
   const k=j*(W+1)+i;
   let c=new T.Color(i===1||i===W-1||j===H-1?(red?0xe44623:0xffb954):(red?0x941028:0x00536a));
   colors.push(...c.multiplyScalar(.76+.23*cos(12*PI*i/W)).toArray());
   if(i*j)idx.push(k-W-2,k-W-1,k,k-W-2,k,k-1)
  }
  geo.setIndex(idx);geo.setAttribute('position',verts);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}));root.add(m);m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=true;
  return (A,t)=>{
   m.matrix.copy(A);m.matrixWorldNeedsUpdate=true;
   for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
    const u=i/W*2-1,v=j/H,f=u*6*PI+v*.82*sin(t*4-4*v);
    const x=(.328+.255*v)*u+v*v*.12*sin(t*3-v*4);
    const y=1.248-v*(1.066-.16*u*u+.042*sin(3*PI*u))+.05*v*v*cos(t*4+u*3);
    const z=-.23-.61*v+.18*u*u+.066*sin(f)+v*.14*sin(t*3.8-v*3+2*u);
    verts.setXYZ(j*(W+1)+i,x,y,z)
   }
   verts.needsUpdate=true;geo.computeVertexNormals()
  }
 }
 const cloaks=[drape(true),drape(false)];
 const hair=[hairMesh(0),hairMesh(1)],tmp=new T.Matrix4(),mat=new T.Matrix4();
 return {
 geometry(id){return heads[id][0].geometry},cloak(A,id,t){cloaks[id](A,t)},reset(){for(let pair of heads)for(let m of pair)m.count=0},
 add(A,id,blink,t,skin){
   mat.copy(A).multiply(tmp.makeTranslation(0,1.568,0));
   const m=heads[id][+blink];m.setMatrixAt(m.count,mat);m.setColorAt(m.count++,new T.Color(0xffffff));
   if(id<2){hair[id].matrix.copy(mat).multiply(tmp.makeRotationX(.038*sin(t*4)));hair[id].matrixWorldNeedsUpdate=true}
 },
 finish(){for(let pair of heads)for(let m of pair){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 }
}
