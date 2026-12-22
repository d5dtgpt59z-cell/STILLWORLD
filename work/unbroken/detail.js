function life(scene,renderer,sun,glow){
 const T=THREE,{sin,cos}=Math;
 const crowd=buildMarket(scene),boat=buildLaunch(scene);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const shadow=sun.shadow;
 sun.castShadow=true;shadow.mapSize.set(3072,3072);
 Object.assign(shadow.camera,{left:-52,right:52,bottom:-38,top:44,near:.4,far:179});
 shadow.camera.updateProjectionMatrix();shadow.bias=-.00017;shadow.normalBias=.029;
 sun.position.set(-54,61,55);sun.target.position.set(0,5,12);scene.add(sun.target);
 const targets=new Set();
 scene.traverse(q=>{
   if(!q.isMesh||q.material.isShaderMaterial||q.material.transparent||q.parent===scene&&q.name!=='Lamp District')return;
   if(q.material.isMeshBasicMaterial)return;
   if(q.name==='Lamp District'||q.isInstancedMesh||q.material.vertexColors){
     q.receiveShadow=q.castShadow=true;
     if(q.material.vertexColors)targets.add(q.material)
   }
 });
 for(let m of targets){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 positionInWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npositionInWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader='varying vec3 positionInWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p0=positionInWorld;
     float roughnessPigment=fract(sin(dot(floor(p0*45.),vec3(7.3,3.4,9.3)))*7746.18);
     diffuseColor.rgb*=.92+.14*roughnessPigment+.045*sin(p0.y*6.+sin(p0.x*12.)+cos(p0.z*3.3));
     diffuseColor.rgb*=.47+.53*smoothstep(-.3,1.2,p0.y);`)
  }
 }
 const lanterns=[];
 for(let s of [-1,1]){
  for(let i=0;i<6;i++)lanterns.push(glow(3.65,9.5*s,4.12,(s>0?32.4:28.4)-i*9));
  let x=s>0?24:-14,z=s>0?49:60,h=s>0?17:11;
  lanterns.push(glow(12,x,h+4,z+1.8))
 }
 const gulls=[],ivory=new T.MeshStandardMaterial({color:0xffedce,side:T.DoubleSide}),jet=new T.MeshStandardMaterial({color:0x292543,side:T.DoubleSide});
 for(let j=0;j<20;j++){
   let p=new T.Group();scene.add(p);
   let body=new T.Mesh(new T.SphereGeometry(1,10,7),ivory);body.scale.set(.25,.079,.085);p.add(body);
   let head=new T.Mesh(new T.SphereGeometry(.08,9,7),ivory);head.position.set(.18,.046,0);p.add(head);
   let beak=new T.Mesh(new T.ConeGeometry(.035,.13,6),new T.MeshBasicMaterial({color:0xf8931a}));beak.rotation.z=-1.57;beak.position.set(.29,.04,0);p.add(beak);
   let wing=[];
   for(let i of [-1,1]){
    let root=new T.Group();p.add(root);
    const tip=new T.Group();tip.position.set(0,.095,.442*i);root.add(tip);
    for(let [target,points,m] of [[root,[-.18,0,0,.128,0,0,.145,.095,.44,-.08,.095,.44],ivory],[tip,[-.081,0,0,.146,0,0,-.018,-.12,.33,-.17,-.124,.33],ivory],[tip,[-.17,-.124,.33,-.018,-.12,.33,-.27,-.16,.52,-.27,-.16,.52],jet]]){
      let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.map((a,k)=>k%3===2?a*i:a),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
      target.add(new T.Mesh(g,m))
    }
    wing.push([root,tip,i])
   }
   gulls.push([p,wing,j])
 }
 return s=>{
   crowd(s);boat(s-4.3);
   lanterns.forEach((l,i)=>l.material.opacity=.34+.052*sin(s*6+i));
   for(const [p,wing,i] of gulls){
     let side=i%2?1:-1,a=i<10?1:-1,phase=s*(4.2+i%4)+i*.97;
     let t=s-(i<10?10:19)-(i%10)*.29;
     p.position.set(t*3.08*a,3.94+i%5*1.11+sin(t*.94+i)+.18*t*t,(i<10?43:13)+side*(i%4)*2-t*1.2);
     p.visible=Math.abs(t)<5;
     p.rotation.set(.24*sin(t),a===1?.37:2.77,.09*cos(t*1.1));
     for(let [root,tip,k] of wing){root.rotation.x=k*sin(phase)*.59;tip.rotation.x=k*.52*cos(phase-.78)}
   }
 }
}
