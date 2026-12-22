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
 // The guild streets. Preserve the district seed when enriching a shop.
 function shop(w,b,h,H,R,roof,chimney,style,awning){
   let trim=[0x0d6262,0x2b4179,0xa53e34,0x215979,0x733855,0x41773c][style];
   let light=[0x79d1bb,0x9dcfed,0xffac62,0x74d6e2,0xe9a2b1,0xe3c068][style];
   let masonry=[0xd2a275,0xe2bc98,0xd7ac89,0xffdfae,0xdfb398];
   // Individual overlapping clay tiles and ridge caps
   let rows=Math.ceil(Math.hypot(H,R)/.48),n=Math.ceil((b+.46)*2/.43);
   for(let j of [-1,1]){
     for(let t=0;t<rows;t++)for(let k=0;k<n;k++){
       let z=(b+.46)*(2*k/n-1),dz=2*(b+.46)/n;
       let P=(i,f,l)=>[j*R*(1-(t+i)/rows),h+H*(t+i)/rows+l,z+f*dz];
       let A=P(-.035,.017,.089),B=P(-.035,.985,.089),C=P(1,.985,.024),D=P(1,.017,.024);
       face(roof,[A,B,C,D],.77+rand()*.54,.83);
       face(roof,[P(-.035,.017,.018),P(-.035,.985,.018),B,A],.52)
     }
     rod([j*R,h-.12,b+.48],[0,h+H-.12,b+.48],.159,trim,5);
     rod([j*R,h-.03,b+.61],[0,h+H-.03,b+.61],.046,gilt,4);
     for(let k=1;k<=9;k++){
       let y=h+H*k/10,x=j*R*(1-k/10);
       face(k%2?cap:light,[[x-.145,y-.14,b+.5],[x+.145,y-.14,b+.5],[x,y-.43,b+.5]]);
       box(j*R*.87,h-.29,(k/5-1)*b,.49,.23,.22,wood)
     }
     if(H>2.46){
       rod([j*R*.63,h+.12,b+.09],[0,h+H*.81,b+.09],.103,trim,4);
       box(j*.69,h+.75,b+.14,.14,1.29,.16,trim)
     }
     box(j*.38,h+.74,b+.14,.12,1,.15,trim)
   }
   for(let i=-b;i<b+.3;i+=.48)box(0,h+H+.081,i,.31,.2,.46,pick([gilt,cap,roof]));
   box(0,h+.69,b+.08,.077,.98,.06,wood);
   box(0,h+.89,b+.095,.85,.08,.08,wood);
   box(0,h+.22,b+.19,1.38,.16,.4,gilt);
   cone(0,h+H,b+.37,.12,0,.72,gilt);
   if(chimney){
     let x=-R*.59,z=-b*.55;
     for(let k=0;k<6;k++)for(let j of [-1,1]){
       let y=h+H*.89-.24-k*.19;
       if(y<h+H*.4)continue;
       box(x+j*.216,y,z+.407,.411,.167,.045,pick(masonry));
       box(x-.432,y,z+j*.2,.045,.167,.38,pick(masonry))
     }
     for(let j of [-1,1]){
       cone(x+j*.24,h+.89*H+.13,z,.19,.137,.54,0xb44b30);
       cone(x+j*.24,h+.89*H+.59,z,.21,.21,.117,wood)
     }
   }
   // Split stone courses, corner blocks and painted cornices
   for(let i=0;i<2;i++){
     let x=-w/2;
     while(x<w/2-.05){
       let l=Math.min(w/2-x,.42+rand()*.6);
       box(x+l/2,.135+.265*i,b+.081,l-.026,.245,.09+.06*rand(),pick(masonry));x+=l
     }
   }
   for(let j of [-1,1]){
     for(let i=0;i<h/.42-1;i++){
       let width=.39+(i%2)*.24;
       box(j*(w/2-width*.5+.115),.23+i*.42,b-.14,width,.386,.62,pick(masonry))
     }
     box(j*(w/2-.62),1.61,b+.13,.204,3.19,.245,trim);
     for(let y of [.56,2.75,2.96])box(j*(w/2-.62),y,b+.14,.36,.14,.345,gilt);
   }
   for(let y=3.1;y<h-.42;y+=3.1){
     box(0,y-.17,b+.131,w,.16,.2,trim);
     box(0,y+.081,b+.19,w+.1,.074,.23,gilt);
     for(let i=-8;i<=8;i++)box(i*w/17,y-.291,b+.138,.14,.136,.187,cap);
     if(style%2===0)for(let j of [-1,1]){
       box(j*(w/2-.56),y+1.56,b+.08,.17,3.1,.17,trim);
       rod([j*.13,y+.15,b+.14],[j*.734,y+1.23,b+.14],.062,trim,4)
     }
   }
   // Polychrome fanlights, shutter slats, leaded glazing
   for(let y=.68;y<h-1.8;y+=3.1)for(let j of [-1,1]){
     let x=j*w*.235;
     for(let i=0;i<9;i++){
       let P=(k,r)=>[x+r*Math.cos(k*pi/9),y+1.22+r*Math.sin(k*pi/9),b+.09];
       face(i%2?trim:light,[P(i,.584),P(i,.738),P(i+1,.738),P(i+1,.584)])
     }
     box(x,y+1.94,b+.11,.185,.287,.178,gilt);
     for(let k of [-1,1]){
       box(x+k*.256,y+.598,b+.101,.028,1.16,.041,wood);
       rod([x,y+1.183,b+.094],[x+k*.386,y+1.534,b+.094],.022,wood);
       if(y>1)for(let i=0;i<8;i++)box(x+k*.804,y+.126+i*.177,b+.146,.319,.125,.06,i%2?trim:light)
     }
     box(x,y+.621,b+.107,1.12,.038,.055,wood)
   }
   // Curved wrought iron rails and turned balusters
   for(let i=-6;i<6;i++){
     let x=(i+.5)*w*.07;
     cable(t=>[x+.193*Math.cos(t*tau),3.85+.29*Math.sin(t*tau),b+1.234],8,.027,trim);
     box(x,3.853,b+1.234,.104,.15,.087,gilt)
   }
   for(let i=-3;i<=3;i++){
     let x=i*w*.14;
     cone(x,4.32,b+1.2,.109,0,.233,gilt,5);
     box(x,3.3,b+1.249,.22,.18,.12,light)
   }
   for(let j of [-1,1]){
     box(j*w*.42,4.302,b+.6,.107,.099,1.25,gilt);
     for(let i=1;i<=4;i++)box(j*w*.42,3.86,b+i*.237,.081,.861,.077,trim)
   }
   // Projecting glazed bays over the street
   if(style%3===0||h>9){
     let y=h>9?6.52:3.42;
     let pts=[[-.806,b+.04],[-.525,b+.534],[.525,b+.534],[.806,b+.04]];
     for(let i=0;i<3;i++){
       let P=(k,l,f=1)=>[pts[k][0]*f,y+l,b+(pts[k][1]-b)*f];
       for(let [lo,hi,col] of [[0,.52,trim],[.52,1.56,lit],[1.56,1.63,wood],[1.63,2.1,hot],[2.1,2.22,trim]]){
         face(col,[P(i,lo),P(i+1,lo),P(i+1,hi),P(i,hi)],1,.62)
       }
       face(roof,[P(i,2.22,1.22),P(i+1,2.22,1.22),[0,y+2.83,b+.01]]);
       rod(P(i,2.22,1.22),P(i+1,2.22,1.22),.051,gilt,4);
       rod(P(i,.52),P(i+1,.52),.049,gilt,4)
     }
     for(let [x,z] of [...pts,[0,b+.534]])box(x,y+1.12,z,.083,2.23,.08,wood)
   }
   // Recessed entry, shop displays and panel ornament
   box(0,.08,b+.264,1.45,.158,.711,stone);
   for(let j of [-1,1]){
     box(j*.67,1.09,b+.133,.17,2.16,.23,trim);
     box(j*.67,2.025,b+.163,.301,.15,.273,gilt);
     box(j*.258,.621,b+.161,.348,.523,.05,trim);
     box(j*.258,1.58,b+.161,.348,.66,.05,light);
     let x=j*w*.235;
     box(x,.58,b+.15,1.49,.12,.56,trim);
     for(let i=-2;i<=2;i++){
       let col=pick([0x9e4045,0x1c816f,0x266297,0xf79943]),l=.16+rand()*.23;
       cone(x+i*.23,.65,b+.232,.094,.091,l,col,5);
       cone(x+i*.23,.65+l,b+.232,.094,.039,.084,col,5);
       cone(x+i*.23,.73+l,b+.232,.037,.039,.084,gilt,5)
     }
   }
   for(let i=0;i<11;i++){
     let p=(k,r)=>[Math.cos(k*pi/11)*r,1.86+Math.sin(k*pi/11)*r,b+.244];
     face(i%2?cap:trim,[p(i,.534),p(i,.755),p(i+1,.755),p(i+1,.534)])
   }
   if(!awning){
     for(let j of [-1,1]){
       rod([0,3.77,b+.21],[j*1.27,2.54,b+1.11],.103,gilt,5);
       face(roof,[[0,3.77,b+.21],[j*1.27,2.54,b+1.11],[j*1.27,2.54,b+.01],[0,3.77,b+.01]])
     }
   }
   let x=(style%2?1:-1)*(w*.5-.619);
   rod([x,2.85,b+.11],[x,2.85,b+1.84],.074,trim,5);
   rod([x,2.19,b+.11],[x,2.85,b+.95],.067,trim,5);
   for(let i of [.88,1.5])rod([x,2.86,b+i],[x,2.41,b+i],.026,gilt);
   for(let side of [-1,1]){
     let P=(t,r,offset)=>[x+side*offset,2.024+Math.cos(t*tau)*r,b+1.195+Math.sin(t*tau)*r];
     for(let i=0;i<20;i++){
       let a=i/20,d=(i+1)/20;
       face(trim,[P(a,.527,.058),P(d,.527,.058),P(0,0,.058)]);
       face(gilt,[P(a,.527,.061),P(d,.527,.061),P(d,.465,.061),P(a,.465,.061)]);
       face(wood,[P(a,.527,.058),P(d,.527,.058),P(d,.527,0),P(a,.527,0)])
     }
     let N=style+4;
     for(let i=0;i<N;i++)face(gilt,[P(i/N,.397,.068),P((i+.5)/N,.173,.068),P(0,0,.068),P((i-.5)/N,.173,.068)])
   }
 }
 function house(x,y,z,a,w,d,floors,detail){
   let wall=pick([0xfad8ab,0xe69c76,0xc4d8da,0xffbb76,0x94c8cc,0xdca4ab,0xffe0b4]),roof=pick([0x167e96,0x24498d,0xbb4147,0xe0643f,0x644489]);
   let h=floors*3.1+.35,b=d/2,R=w*.56,H=w*(.26+rand()*.31);
   let style=(Math.round((z+36)/9)+(x>0?2:0))%6;
   if(detail)wall=[0xffcb72,0xf49477,0xffdc9b,0x70cbc9,0xffaaa5,0xf0bc74][style];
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
   let chimney=rand()<.65;
   if(chimney){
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
   let awning=detail&&rand()<.75;
   if(awning){
     let aw=pick([0xdf3d42,0x116580,0xff9d2c]);
     for(let i=0;i<11;i++){
      let L=(i-5.5)*w/12,U=L+w/12,col=i%2?cap:aw;
      face(col,[[L,2.42,b+1.49],[U,2.42,b+1.49],[U,2.97,b],[L,2.97,b]]);
      for(let k=0;k<6;k++){
        let P=i=>[(L+U)/2+Math.cos(i*pi/6)*w/24,2.23-Math.sin(i*pi/6)*.198,b+1.505];
        face(col,[P(k),P(k+1),[(L+U)/2,2.23,b+1.505]])
      }
      box((L+U)/2,2.32,b+1.49,w/12,.23,.055,col)
     }
   }
   if(detail){let saved=seed;flora(w,b,h);shop(w,b,h,H,R,roof,chimney,style,awning);seed=saved}
   for(let j of [-1,1]){
     place(x+j*w*.5*Math.cos(a),y,z-j*w*.5*Math.sin(a),a+j*pi/2);
     for(let i=0;i<floors;i++)for(let k of [-1,1]){
       if(detail)pane(k*d*.23,i*3.1+.63,0,1.03,1.7,false);
       else arch(k*d*.23,i*3.1+.63,.04,1,1.66,rand()<.68?lit:ink)
     }
   }
 }
 // Fine wire, rigging, brasswork and timber
 function rod(p,q,r,col,N=3){
   let A=new T.Vector3(...p),B=new T.Vector3(...q),n=B.clone().sub(A).normalize();
   let u=n.clone().cross(Math.abs(n.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=n.clone().cross(u);
   let offset=i=>u.clone().multiplyScalar(r*Math.cos(tau*i/N)).addScaledVector(v,r*Math.sin(tau*i/N));
   for(let i=0;i<N;i++){
     let g=offset(i),h=offset(i+1);
     face(col,[A.clone().add(g).toArray(),A.clone().add(h).toArray(),B.clone().add(h).toArray(),B.clone().add(g).toArray()])
   }
 }
 function cable(path,n,r,col){
   for(let i=0;i<n;i++)rod(path(i/n),path((i+1)/n),r,col)
 }
 function garland(p,q,sag,n){
   let path=t=>p.map((v,i)=>v+(q[i]-v)*t-(i===1?sag*4*t*(1-t):0));
   cable(path,n,.026,ink);
   for(let i=1;i<n;i++){
     let t=i/n,[x,y,z]=path(t);
     if(i%3){
       face(pick([0xb72555,0xf59532,0x1098ae,0x117981,0xffecae]),[path(t-.42/n),path(t+.42/n),[x+.14,y-.46-rand()*.27,z+.16]])
     }else{
       rod([x,y,z],[x,y-.26,z],.032,ink);
       cone(x,y-.33,z,.26,.12,.12,gilt,6);
       cone(x,y-.68,z,.16,.25,.36,pick([hot,lit,-0xff9957]),6);
       cone(x,y-.76,z,.07,.19,.09,wood,6);
       cone(x,y-.97,z,.05,.026,.21,0xdd3748,4)
     }
   }
 }
 function leaves(x,y,z,r,n){
   for(let i=0;i<n;i++){
     let a=rand()*tau,dx=r*Math.cos(a),dz=r*Math.sin(a),dy=r*(rand()*1.5-.47);
     face(pick([0x18645c,0x53964a,0x86b641,0x207658]),[[x,y,z],[x+.45*dx-.29*dz,y+dy*.68,z+.45*dz+.29*dx],[x+dx,y+dy,z+dz],[x+.55*dx+.29*dz,y+dy*.5,z+.55*dz-.29*dx]])
   }
 }
 function flora(w,b,h){
   let bloom=pick([0xf33764,0xffbb31,0xe767b5,0xfff6cd]);
   for(let j of [-1,1]){
     let X=j*w*.24;
     box(X,4.19,b+1.42,1.64,.34,.44,0xb9533b);
     box(X,4.36,b+1.42,1.73,.1,.49,cap);
     for(let i=0;i<11;i++){
       let x=X-.72+i*.145,y=4.47+rand()*.15,z=b+1.57;
       leaves(x,y-.1,z,.31,7);
       for(let p=0;p<5;p++){
         let a=p*tau/5,dx=.11*Math.cos(a),dy=.11*Math.sin(a);
         face(bloom,[[x,y,z],[x+dx-dy*.68,y+dy+dx*.68,z+.04],[x+dx+dy*.68,y+dy-dx*.68,z+.05]])
       }
       face(lit,[[x-.05,y-.03,z+.07],[x+.05,y-.03,z+.07],[x,y+.06,z+.07]])
     }
     for(let i=0;i<4;i++)box(X,4+i*.34,b+.158,1.73,.044,.032,teal)
   }
   let side=rand()<.5?-1:1;
   for(let k=0;k<5;k++){
     let len=6+Math.floor(rand()*17);
     for(let i=0;i<len;i++)leaves(side*(w*.5-k*.19-.12+.2*Math.sin(i*.57)),h-.1-i*.21,b+.21,.31-i*.005,6)
   }
   for(let k of [-1,1]){
      rod([k*w*.38,2.35,b],[k*w*.38,3.24,b+1.1],.07,wood);
      box(k*w*.38,3.16,b+.59,.16,.16,1.26,wood)
   }
   box(0,1.07,b+.09,.98,2,.04,wood);
   for(let i=-2;i<=2;i++)box(i*.2,1,b+.119,.022,1.9,.027,ink);
   box(0,.96,b+.15,1.04,.12,.05,ink);
   box(.31,1.1,b+.2,.11,.11,.09,gilt)
 }
 function barrel(x,y,z){
   cone(x,y,z,.36,.43,.54,0x99583b,10);
   cone(x,y+.54,z,.432,.36,.52,0xa86644,10);
   for(let i of [.12,.54,.95]){
     let r=i===.54?.445:.4;cone(x,y+i,z,r,r,.062,ink,10)
   }
   cone(x,y+1.06,z,.336,.336,.016,0xc08a57,10)
 }
 function crate(x,y,z){
   box(x,y+.45,z,.9,.89,.9,0xa2643c);
   for(let i of [-1,1]){
     box(x+i*.42,y+.45,z,.1,.93,.98,0xdfa161);
     box(x,y+.45+i*.4,z,.99,.1,.99,0xe4aa70);
     rod([x-.4,y+.06,z+i*.49],[x+.4,y+.85,z+i*.49],.07,0xe2a564,4);
     rod([x+i*.49,y+.06,z-.4],[x+i*.49,y+.85,z+.4],.07,0xe2a564,4)
   }
 }
 function coil(x,y,z){
   cable(t=>[x+(.15+t*.36)*Math.cos(10*pi*t),y+.05,z+(.15+t*.36)*Math.sin(10*pi*t)],65,.041,0xd7a657)
 }
 function net(w){
   let at=(t,k)=>[(t-.5)*w,1.04+.34*(2*t-1)**2-k*.94,.26+.33*k-.21*Math.sin(t*pi)];
   cable(t=>at(t,0),12,.038,0xcb9352);
   for(let i=0;i<=16;i++){
     let [x,y,z]=at(i/16,0);
     if(i%2===0)cone(x,y-.095,z,.109,.082,.19,i%4?cap:0xe45531,6);
     for(let j=0;j<5;j++)for(let d of [-1,1]){
       if(i+d>=0&&i+d<=16)rod(at(i/16,j/5),at((i+d)/16,(j+1)/5),.012,0xb79d7b)
     }
   }
 }
 function rig(r){
   let point=(x,y,z)=>[r*x,r*y,r*z];
   for(let j of [-1,1]){
     rod(point(0,5.89,0),point(0,1,j*2.64),.024,0x503447);
     rod(point(0,5.45,0),point(j*.89,.98,.12),.019,0x503447);
     rod(point(0,4.81,0),point(j*.79,.98,-1.21),.022,0x503447);
     for(let k=1;k<9;k++)rod(point(j*.89*(1-k*.08),.98+k*.35,.12*(1-k*.08)),point(j*.79*(1-k*.091),.98+k*.35,-1.21*(1-k*.091)),.015,0xba8153);
     let edge=t=>point(.51*Math.sin(pi*t)+j*.32,1.37+4.13*t,j*(1-.959*t)*2.07);
     cable(edge,7,.034,0xd99246);
     rod(edge(0),point(0,.94,j*2.66),.03,wood);
     for(let k=0;k<4;k++){
       let pt=(i,h,w)=>point(j*w*Math.sin(i*pi/4),h,w*2.75*Math.cos(i*pi/4));
       rod(pt(k,.53,.91),pt(k+1,.53,.91),.044,teal);
       rod(pt(k,1.14,1),pt(k+1,1.14,1),.03,cap);
       rod(pt(k,.92,1),pt(k,1.14,1),.038,wood)
     }
   }
   rod(point(-.38,1.37,-2.39),point(.38,1.37,2.39),.063,wood);
   for(let i of [-1,1])box(0,.96*r,i*1.23*r,1.47*r,.1,.36*r,0xcf8753);
   cone(0,1.12*r,2.24*r,.11,.14,.27,lit,6)
 }
 function waterfront(side,a){
   let stop=side>0?37:33;
   for(let k=0;k<5;k++){
     let z=stop-4.6-9*k;
     place(side*8.8,1.44,z,a);
     let top=4.56+(k%2)*.74,next=5.3-(k%2)*.74;
     const post=side<0&&k===0?-1.07:-.66;cone(0,0,post,.095,.068,top,wood);
     cone(0,top,post,.14,0,.31,gilt);
     if(k<4)garland([0,top,post],[-9*side,next,-.66],1.17,15);
     if(k%2){crate(-1.34,0,-.74);crate(-2.37,0,-.74);crate(-1.84,.93,-.74)}
     else {barrel(-1.27,0,-.72);barrel(-2.15,0,-.7);if(k!==2&&!(side===-1&&k===0))coil(1.68,0,-.76)}
     for(let j of [-1,1]){
       cone(j*3.1,-1.9,.35,.17,.17,2.48,wood);
       for(let h of [.16,.25,.34])cone(j*3.1,h,.35,.199,.199,.079,0xd5b469);
     }
     cable(t=>[(2*t-1)*3.1,.22-1.05*Math.sin(t*pi),.35],14,.041,0xd69e5c);
     if(k%2===0){place(side*8.8,0,z,a);net(3.1)}
   }
   place();barrel(side*10,.77,48.85);barrel(side*10.79,.77,49.34);
   crate(side*10.71,.77,46.7);crate(side*9.69,.77,46.7);crate(side*10.51,1.7,46.7);
   coil(side*9.4,.77,50.09);
   for(let i of [39,50]){
     cone(side*11.24,.74,i,.124,.082,5.1,wood);
     cone(side*11.24,5.84,i,.19,0,.36,gilt)
   }
   garland([side*11.24,5.84,39],[side*11.24,5.84,50],1.48,18);
   garland([side*11.24,5.84,50],side===1?[24,11,49]:[-14,8.2,60],1.93,18);
   for(let i of [41,48]){place(side*8.2,-.27,i,a);net(3.5)}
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
   place(x,0,z,a);rig(r);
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
       lamp(0,y,row===0&&side<0&&z>28?-1.11:-.7);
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
   for(let height of [1.65,h+2.65]){
     let ring=(t,y)=>[x+Math.sin(t*tau)*(height<2?3.89:2.5),height+y,z+Math.cos(t*tau)*(height<2?3.89:2.5)];
     for(let y of [.44,.9])cable(t=>ring(t,y),32,.047,gilt);
     for(let j=0;j<24;j++)rod(ring(j/24,0),ring(j/24,.93),.047,ink)
   }
   let saved=seed;waterfront(side,a);seed=saved;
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
