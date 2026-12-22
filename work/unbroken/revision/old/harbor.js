// The lamp district
window.buildHarbor=function(scene){
 const T=THREE, pi=Math.PI, tau=pi*2;
 let seed=78371, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), pick=a=>a[Math.floor(rand()*a.length)];
 const stone=0xb7a0a1, cap=0xffddb0, ink=0x382e52, wood=0x754052, gilt=0xffb746, teal=0x10647a;
 const lit=-0xffd672, hot=-0xfff9b3, pools=[[[],[]],[[],[]]], colors=new Map();
 let X=0,Y=0,Z=0,c=1,s=0;
 function place(x=0,y=0,z=0,a=0){X=x;Y=y;Z=z;c=Math.cos(a);s=Math.sin(a)}
 function face(col,pts,shade=1,ao=1){
   const [v,r]=pools[+(col<0)];
   if(!colors.has(col))colors.set(col,new T.Color(Math.abs(col)));
   const k=colors.get(col);
   for(let i=2;i<pts.length;i++)for(let j of [0,i-1,i]){
     let [x,y,z]=pts[j],f=shade*(j<2?ao:1);
     v.push(X+c*x+s*z,Y+y,Z+c*z-s*x);r.push(f*k.r,f*k.g,f*k.b)
   }
 }
 function box(x,y,z,w,h,d,col,ao=.84){
   let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,n=z-d/2;
   let A=[l,b,f],B=[r,b,f],C=[r,t,f],D=[l,t,f],E=[l,b,n],F=[r,b,n],G=[r,t,n],H=[l,t,n];
   face(col,[A,B,C,D],1,ao);face(col,[F,E,H,G],1,ao);face(col,[B,F,G,C],.91,ao);face(col,[E,A,D,H],.91,ao);
   face(col,[D,C,G,H]);face(col,[E,F,B,A],.58)
 }
 function cone(x,y,z,r,u,h,col,N=8,ao=.75){
  let pt=(i,r,y)=>[x+Math.sin(tau*i/N)*r,y,z+Math.cos(tau*i/N)*r];
  for(let i=0;i<N;i++){
   let a=pt(i,r,y),b=pt(i+1,r,y),m=pt(i+1,u,y+h),n=pt(i,u,y+h);
   face(col,u?[a,b,m,n]:[a,b,m],1,ao);if(u)face(col,[n,m,[x,y+h,z]])
  }
 }
 function arch(x,y,z,w,h,col){
   let a=[[x-w/2,y,z],[x+w/2,y,z]];
   for(let i=0;i<=8;i++)a.push([x+w/2*Math.cos(i*pi/8),y+h-w*.5+w*.5*Math.sin(i*pi/8),z]);
   face(col,a,1,.66)
 }
 function pane(x,y,z,w,h,shutters){
   arch(x,y-.09,z+.02,w+.34,h+.3,cap);
   arch(x,y,z+.04,w+.12,h+.1,ink);
   arch(x,y+.06,z+.055,w-.11,h-.08,rand()<.74?lit:0x34628a);
   box(x,y+h*.5,z+.075,.072,h,.06,wood);
   box(x,y+h*.64,z+.086,w,.08,.06,wood);
   box(x,y-.05,z+.1,w+.46,.16,.33,cap);
   if(shutters)for(let i of [-1,1])box(x+i*(w*.5+.25),y+h*.4,z+.07,.32,h*.81,.12,teal)
 }
 function spire(x,y,z,r,col){
   cone(x,y,z,r,r*1.18,.32*r,gilt);
   cone(x,y+.32*r,z,r*1.19,r*.48,r*.85,col);
   cone(x,y+1.17*r,z,r*.5,0,r*1.35,col);
   cone(x,y+2.28*r,z,.14*r,0,r*.84,gilt);
   face(0xea494a,[[x,y+2.94*r,z],[x+1.4*r,y+3.21*r,z],[x,y+3.27*r,z]])
 }
 function house(x,y,z,a,w,d,floors,detail){
   let wall=pick([0xfad8ab,0xe69c76,0xc4d8da,0xffbb76,0x94c8cc,0xdca4ab,0xffe0b4]),roof=pick([0x167e96,0x24498d,0xbb4147,0xe0643f,0x644489]);
   let h=floors*3.1+.35,b=d/2,R=w*.56,H=w*(.26+rand()*.31);
   place(x,y,z,a);
   box(0,h/2,0,w,h,d,wall,.48);
   box(0,.27,0,w+.18,.54,d+.18,wood);
   for(let i=1;i<floors;i++)box(0,i*3.1,0,w+.2,.18,d+.2,cap);
   for(let side of [-1,1]){
    let k=b*side;
    face(wall,[[-w/2,h,k],[w/2,h,k],[0,h+H,k]]);
    box(side*(w/2-.1),h/2,k,.25,h,.24,wood);
    if(detail)arch(0,h+.29,k+side*.04,.89,1.14,lit)
   }
   box(0,h,0,w+.58,.35,d+.73,ink);
   for(let i=0;i<(detail?7:2);i++){
     let m=detail?7:2,l=R*(1-i/m),r=l-R/m,t=h+i*H/m,u=t+H/m,v=b+.46;
     for(let j of [-1,1]){
       let pts=[[j*l,t,-v],[j*l,t,v],[j*r,u,v],[j*r,u,-v]];
       face(roof,j===1?pts:pts.reverse(),1,.69);
       face(gilt,[[j*l,t-.14,v],[j*r,u-.14,v],[j*r,u,v],[j*l,t,v]])
     }
   }
   box(0,h+H,0,.22,.22,d+1,gilt);
   if(rand()<.65){
     box(-R*.59,h+.38*H,-b*.55,.86,H*1.03,.8,wall);
     box(-R*.59,h+.89*H,-b*.55,1.08,.3,1,wood)
   }else spire(R*.66,h-.4,-b*.55,w*.19,roof);
   for(let i=0;i<floors;i++){
     let yy=i*3.1+.68;
     for(let j of [-1,1])pane(j*w*.235,yy,b,1.1,1.82,detail&&i>0);
     if(i===0){arch(0,.02,b+.03,1.42,2.51,cap);arch(0,.02,b+.07,1.16,2.34,ink)}
     if(i===1&&detail){
       box(0,yy-.32,b+.55,w*.88,.24,1.38,wood);
       box(0,yy+.62,b+1.2,w*.88,.11,.11,gilt);
       for(let k=-6;k<=6;k++)box(k*w*.07,yy+.14,b+1.2,.07,.96,.07,ink)
     }
   }
   if(detail&&rand()<.75){
     let aw=pick([0xdf3d42,0x116580,0xff9d2c]);
     for(let i=0;i<11;i++){
      let L=(i-5.5)*w/12,U=L+w/12,col=i%2?cap:aw;
      face(col,[[L,2.42,b+1.49],[U,2.42,b+1.49],[U,2.97,b],[L,2.97,b]]);
      box((L+U)/2,2.32,b+1.49,w/12,.23,.055,col)
     }
   }
   for(let j of [-1,1]){
     place(x+j*w*.5*Math.cos(a),y,z-j*w*.5*Math.sin(a),a+j*pi/2);
     for(let i=0;i<floors;i++)for(let k of [-1,1]){
       if(detail)pane(k*d*.23,i*3.1+.63,0,1.03,1.7,false);
       else arch(k*d*.23,i*3.1+.63,.04,1,1.66,rand()<.68?lit:ink)
     }
   }
 }
 function lamp(x,y,z){
   cone(x,y,z,.26,.16,.48,ink,6);cone(x,y+.42,z,.1,.066,1.85,ink,6);
   cone(x,y+2.2,z,.1,.34,.17,gilt,6);cone(x,y+2.37,z,.27,.35,.62,hot,6);cone(x,y+2.99,z,.42,0,.48,teal,6)
 }
 function terrace(x,z,w,d,y){
   place();box(x,y*.5-.5,z,w,y+1,d,0x806988,.21);box(x,y-.18,z,w+.27,.36,d+.27,stone);
   box(x,y-.03,z,w+.35,.12,d+.35,cap)
 }
 function dock(x,z,w,d){
   place();box(x,.53,z,w,.3,d,wood);
   for(let j=0;j<d*2;j++)box(x,.7,z-d/2+j*.5+.25,w,.14,.46,j%2?0xad674e:0xbc7951);
   for(let i of [-1,1])for(let j of [-1,1]){
    cone(x+i*w*.47,-.4,z+j*d*.46,.19,.17,1.72,wood);
    cone(x+i*w*.47,1.12,z+j*d*.46,.2,.2,.12,gilt)
   }
 }
 function boat(x,z,a,r){
   place(x,0,z,a);
   for(let i=0;i<8;i++){
     let p=(k,h,w)=>[r*w*Math.sin(k*pi/4),h*r,2.75*r*w*Math.cos(k*pi/4)];
     face(wood,[p(i,-.17,.66),p(i+1,-.17,.66),p(i+1,.79,1),p(i,.79,1)]);
     face(gilt,[p(i,.79,1),p(i+1,.79,1),p(i+1,.92,1),p(i,.92,1)]);
     face(ink,[p(i,.92,1),p(i+1,.92,1),[0,.92*r,0]])
   }
   cone(0,.9*r,0,.09*r,.045*r,5.1*r,wood);
   for(let i=0;i<7;i++){
     let p=(j,k)=>[r*(Math.sin(j*pi/7)*.51+k*.32),r*(1.37+j*.59),r*k*(1-j*.137)*2.07];
     face(i===2||i===3?0xdc394e:cap,[p(i,-1),p(i,1),p(i+1,1),p(i+1,-1)])
   }
   face(0xff7844,[[0,5.64*r,0],[0,6*r,0],[r,5.9*r,r]])
 }
 for(let side of [-1,1]){
   let a=-side*pi/2;
   for(let row=0;row<4;row++){
     let inner=[8.8,21.8,34.8,47.8][row],end=[35,42,33,27][row]+side*2,y=[1.44,4.12,7.2,10][row];
     terrace(side*(inner+6), (end-36)/2,12,end+36,y);
     for(let z=end-4.6;z>-33;z-=9){
       house(side*(inner+6.75+rand()),y,z,a,6.4+rand()*1.72,6+rand()*1.8,2+Math.floor(rand()*3),row===0);
       place(side*inner,0,z,a);
       lamp(0,y,-.7);
       for(let j of [-2,2]){
         box(j,y*.45,.19,.76,y*1.1,.57,stone);
         box(j,y,.19,.89,.31,.68,cap)
       }
       if(row>0){arch(0,.01,.03,3.12,y-.25,stone);arch(0,.01,.07,2.64,y-.52,ink)}
     }
     place(side*(inner+6),0,end);
     for(let i=-4;i<=4;i+=4){
       arch(i,0,.03,3.39,y-.12,stone);arch(i,0,.05,2.98,y-.35,ink);
       lamp(i,y,-.49)
     }
   }
   for(let z of [24,4,-19]){
     place();box(side*21.3,4,z,3,.41,3.9,cap);
     for(let i of [-1,1])box(side*21.3,4.56,z+i*1.92,3,.87,.24,stone)
   }
   dock(side*10,43,3.6,16);dock(side*15,49,9,3);
   lamp(side*9, .77,49);
   boat(side*7.1,45,side*.17,.91);
   boat(side*17,54,-side*.68,1.38);
   boat(side*7.25,19+side*5,side*.11,.7);
   let x=side*(side===1?24:14),z=side===1?49:60,h=side===1?17:11;
   place();cone(x,-1,z,5,4,2.65,stone,12);
   cone(x,1.65,z,3,1.68,h,cap,12);
   for(let i of [.05,.36,.67]){
     let r=3-1.32*i;
     cone(x,1.65+h*i,z,r+.06,r-.13,h*.14,side===1?teal:0xbe3b47,12)
   }
   cone(x,h+1.65,z,1.7,2.65,.76,ink,12);
   cone(x,h+2.41,z,2.65,2.65,.24,gilt,12);
   cone(x,h+2.65,z,1.72,1.72,2.5,hot,12);
   for(let i=0;i<8;i++)box(x+1.82*Math.cos(i*pi/4),h+3.9,z+1.82*Math.sin(i*pi/4),.17,2.6,.17,ink);
   spire(x,h+5.15,z,2.06,teal);
 }
 terrace(0,-24,14,23,2);
 for(let i of [-1,1])house(i*3.5,2,-21,0,6.7,7,3,true);
 for(let [v,r] of pools){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(r,3));g.computeVertexNormals();
   let M=v===pools[1][0]?T.MeshBasicMaterial:T.MeshLambertMaterial;
   let m=new T.Mesh(g,new M({vertexColors:true,side:T.DoubleSide}));m.name='Lamp District';scene.add(m)
 }
 return function(t){}
}
