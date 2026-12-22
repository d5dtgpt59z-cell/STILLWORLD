// Pip · brass courier. The cap and face turn together on a neck bearing.
// The wrists are positioned by hand. Each sleeve has a bent elbow, and
// each boot is anchored at the knee so his stance can compress in place.
'use strict';
module.exports = function buildPip({sheet,createCanvas}) {
 const {sin,cos,PI,round:R,min,max,hypot}=Math,rad=PI/180,turn=2*PI;
 const src=createCanvas(640,288).getContext('2d');
 src.drawImage(sheet,0,0);
 const ink='#150e25', navy='#201741', violet='#39296d', bright='#58429d',
       brass='#bf6c24',dusk='#743523',shade='#4a2030',honey='#eda342',sun='#fff2a6';
 // Isolate the original pixels inside a joint silhouette with a hard edge.
 // All positions are local to the pose's 160 × 144 cell.
 function part(pose,ox,oy,points){
   const x0=Math.min(...points.filter((_,i)=>!(i%2)));
   const y0=Math.min(...points.filter((_,i)=>i%2));
   const w=Math.max(...points.filter((_,i)=>!(i%2)))-x0;
   const h=Math.max(...points.filter((_,i)=>i%2))-y0;
   const piece=createCanvas(w,h),g=piece.getContext('2d');
   const im=src.getImageData(pose%4*160+x0,(pose>>2)*144+y0,w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     let inside=false,u=x+x0+.5,v=y+y0+.5;
     for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
       const l=points[i],t=points[i+1],r=points[j],b=points[j+1];
       if((t>v)!==(b>v)&&u<(r-l)*(v-t)/(b-t)+l)inside=!inside
     }
     if(!inside)im.data[4*(w*y+x)+3]=0
   }
   g.putImageData(im,0,0);
   return (c,x,y,angle=0,flip=false)=>{
     c.save();c.translate(R(x),R(y));
     if(angle)c.rotate(angle*rad);
     if(flip)c.scale(-1,1);
     c.drawImage(piece,x0-ox,y0-oy);
     c.restore()
   }
 }
 const head=part(0,82,91,[55,47,108,47,108,78,102,80,99,87,95,90,91,90,89,89,85,91,82,93,73,92,61,88,55,86]);
 const profile=part(4,80,90,[55,53,102,53,102,75,97,79,96,84,90,90,84,90,79,90,70,91,62,89,55,88]);
 const brim=part(1,81,103,[54,63,102,63,102,84,99,91,96,96,93,100,87,100,78,103,71,100,62,98,55,92]);
 const smile=part(7,82,83,[69,44,108,44,108,76,96,81,87,82,82,84,72,83,69,80,70,69,69,68,64,68,64,64,69,62]);
 const body=part(0,83,109,[73,91,80,93,88,89,95,90,91,97,90,106,94,111,91,116,87,118,80,118,73,114,71,111,75,105,75,100,72,97]);
 const bag=part(0,101,104,[99,95,106,94,114,96,114,116,101,115,97,112,99,105,100,101]);
 const wing=part(0,98,92,[99,87,110,78,118,80,117,95,105,95,101,94,97,92,96,89]);
 const feather=part(6,88,90,[84,76,92,66,98,68,98,78,89,89,87,89]);
 const boots=[
    part(0,69,115,[52,114,64,114,67,112,71,111,74,114,76,115,77,121,79,136,54,136]),
    part(0,97,118,[89,118,94,115,99,115,104,116,112,123,115,137,91,137,91,123])
 ];
 const gloves={
   close:part(0,67,103,[54,101,62,99,64,99,69,102,69,107,65,112,55,111]),
   open:part(4,59,99,[44,91,55,91,59,95,61,98,61,105,57,108,45,110]),
   point:part(5,85,88,[69,81,80,80,84,84,86,87,87,93,83,95,74,95]),
   salute:part(7,61,76,[54,69,60,67,63,67,64,69,69,69,65,74,65,77,55,77]),
   letter:part(4,103,91,[100,84,101,74,116,67,126,79,113,89,109,91,108,93,100,92]),
   palm:part(6,69,126,[55,122,65,123,73,123,79,127,80,136,54,136])
 };
 const sleeve=part(0,94,96,[90,91,94,89,98,92,100,95,96,98,92,101,89,97]);
 const guardArms=part(1,83,109,[60,106,63,102,67,100,71,100,74,102,79,102,83,97,90,95,93,98,93,103,88,111,81,116,72,115,68,111,62,110]);
 const planted=part(6,80,134,[40,65,122,65,125,116,135,137,40,137]);
 const down=part(3,80,134,[31,81,132,81,132,139,31,139]);
 function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
 function disk(c,x,y,r,col){
    for(let j=-r;j<=r;j++){
      const w=R(Math.sqrt(r*r-j*j));
      box(c,x-w,y+j,2*w+1,1,col)
    }
 }
 // Jacket sleeve, with a bright brass cuff and a shaded underside. Draw
 // in stepped pixels rather than stroke a blended vector over the artwork.
 function link(c,x,y,X,Y,r){
   const dx=X-x,dy=Y-y,d=hypot(dx,dy),n=max(1,R(d));
   for(const [off,w,col] of [[0,r+1,ink],[0,r-1,navy],[-1,r-3,violet]]) {
     for(let i=0;i<=n;i++)disk(c,x+dx*i/n,y+dy*i/n+off,w,col)
   }
 }
 function arm(c,x,y,hand){
   const [X,Y,style='close',angle=0,flip=false,bend=1]=hand;
   const a=R((x+X)*.5+min(5,Math.abs(Y-y)*.38)*bend),b=R((y+Y)*.5+max(1,6-hypot(x-X,y-Y)*.21)*bend);
   link(c,x,y,a,b,5);link(c,a,b,X,Y,5);
   disk(c,x,y,5,navy);sleeve(c,x,y,-8,flip)
   c.save();c.translate(a,b);c.rotate(Math.atan2(Y-y,X-x));
   const dir=X>x?1:-1;
   box(c,-1,-5,3,11,dusk);
   box(c,-1,-4,2,8,brass);box(c,-1,dir>0?-4:1,2,3,honey);
   box(c,-1,dir>0?-4:3,1,1,sun);
   box(c,2,dir>0?-3:3,2,1,bright);
   c.restore();
   gloves[style](c,X,Y,angle,flip);
 }
 
 const stance=[[69,115,0],[97,118,0]];
 const rest=[[67,103,'close',-8],[96,103,'close',-70]];
 function actor(c,o={}){
   const {x=0,y=0,tilt=0,look=0,face='front',fold=0,wingBeat=0,
     left=rest[0],right=rest[1],legs=stance,guard=false,shut=0,blink=0,
     headX=0,headY=0,front=false}=o;
   const hx=83+x,hy=109+y;
   const angle=tilt*rad;
   const X=(u,v)=>R(hx+cos(angle)*(u-83)-sin(angle)*(v-109));
   const Y=(u,v)=>R(hy+sin(angle)*(u-83)+cos(angle)*(v-109));
   // Thigh sockets pivot independently from the boots.
   for(let j=1;j>=0;j--){
     const [kx,ky,ka]=legs[j];
     link(c,X(j?90:77,111),Y(j?90:77,111),kx,ky,5);boots[j](c,kx,ky,ka)
   }
   const nearX=X(101,104),nearY=Y(101,104);
   link(c,X(90,95),Y(90,95),nearX,nearY,6);disk(c,nearX,nearY,9,ink);disk(c,nearX,nearY,7,shade);
   bag(c,nearX,nearY,tilt);
   feather(c,X(98,94),Y(98,94),tilt+wingBeat*.56-17);
   wing(c,X(99,93),Y(99,93),tilt+wingBeat);
   const armL=()=>arm(c,X(73,96),Y(73,96),left);
   if(!guard&&!front)armL();
   disk(c,X(83,104),Y(83,104),11,ink);
   disk(c,X(83,102),Y(83,102),9,navy);
   body(c,hx,hy,tilt);
   const neckX=X(82,91)+headX,neckY=Y(82,91)+headY;
   const h={front:head,side:profile,low:brim,joy:smile}[face];
   h(c,neckX,neckY,look+tilt);
   if((blink||shut)&&face==='front'){
     c.save();c.translate(neckX,neckY);c.rotate(rad*(look+tilt));
     const k=max(shut,blink);
     box(c,-7,-13,7,R(8*k),dusk); box(c,-8,-13,9,2,shade);
     box(c,-13,-12,2,R(8*k),dusk);
     if(k>.64)box(c,-13,-7,2,1,honey);
     if(k>.64){box(c,-7,-7,6,2,brass);box(c,-6,-7,5,1,honey)}
     c.restore()
   }
   if(guard){
     link(c,X(92,94),Y(92,94),X(86,101),Y(86,101),6);
     guardArms(c,X(83,102)+fold,Y(83,102),tilt)
   }else{
      if(front)armL();
      arm(c,X(94,96),Y(94,96),right)
   }
 }

 // Timeline poses use absolute wrist and knee keys. A feather upstroke
 // leads takeoff, while the two return strokes trail the landing.
 function beat(c,i){
   const a=i*turn/24,b=sin(a),bob=R(1.3*sin(a*2));
   actor(c,{y:bob,look:0,headX:R(.8*b),headY:R(.89*sin(2*a-.7)),wingBeat:R(8*sin(a*4)-5*b),
     blink:i===16 ? 1 : (i===15||i===17 ? .42 : 0),
     left:[66+R(1.5*b),103+R(2*sin(a*2-.9)),'close',R(-8+5*b)],
     right:[96+R(cos(a)),103+R(2*sin(a*2+.6)),'close',R(-67-5*b)]})
 }
 function guard(c,d=0,w=0,a=0,dx=0,fold=0) {
   actor(c,{face:'low',guard:true,y:5+d,x:dx,tilt:-4+a,headY:3,headX:-1,wingBeat:w,fold})
 }
 function brace(c,i){
   switch(i){
     case 0:actor(c,{look:2,left:[67,101]});break;
     case 1:actor(c,{y:-2,headY:-1,wingBeat:-25,left:[64,99],right:[98,98,'close',-64]});break;
     case 2:actor(c,{x:-1,y:1,tilt:-4,look:-5,wingBeat:-11,left:[65,96],right:[91,99,'close',-29]});break;
     case 3:actor(c,{x:-2,y:4,tilt:-8,look:-3,face:'low',wingBeat:26,left:[68,96],right:[83,99,'close',-5]});break;
     case 4:guard(c,3,16,-3,-2,-2);break;
     case 5:guard(c,1,-6,-2,-1,-1);break;
     default:guard(c)
   }
 }
 // Express is a shoulder throw, with the outgoing hand pointing along
 // the trajectory. The trailing foot tucks on launch. Pip catches his
 // weight on his palm before he steps back into position.
 const express=[
    {x:1,look:-1,wingBeat:-5},
    {x:2,y:3,tilt:4,look:-6,left:[63,100,'open',-16],right:[104,100,'close',-82],wingBeat:8},
    {x:3,y:6,tilt:4,face:'side',left:[70,105,'open',-2],right:[87,109,'letter',-28,true],wingBeat:-3},
    {x:1,y:2,tilt:2,face:'side',look:3,left:[61,98,'letter',-24,true],right:[102,98,'open',15,true],wingBeat:-32},
    {x:-2,y:-2,tilt:-3,left:[54,89,'point',0],right:[110,92,'open',-12,true],legs:[[67,111,16],[95,118,-15]],wingBeat:18},
    {x:-3,y:-3,tilt:-8,look:7,left:[52,88,'point',-3],right:[110,93,'point',15,true],legs:[[65,108,4],[96,117,-22]],wingBeat:41},
    {x:-3,y:-4,tilt:-9,look:7,left:[52,87,'point'],right:[109,91,'point',14,true],legs:[[64,105,-10],[96,116,-27]],wingBeat:20},
    {x:-3,y:-5,tilt:-10,look:7,left:[52,87,'point',1],right:[110,89,'point',13,true],legs:[[64,104,-14],[96,114,-35]],wingBeat:-11},
    {x:-3,y:-4,tilt:-9,look:6,left:[52,89,'point',-3],right:[110,89,'point',12,true],legs:[[65,104,-14],[96,114,-39]],wingBeat:-36},
    {x:-3,y:-3,tilt:-10,look:4,left:[54,94,'open',-8],right:[110,90,'open',11,true],legs:[[65,106,-6],[96,115,-38]],wingBeat:5},
    {x:-3,y:-2,tilt:-12,look:0,left:[57,101,'open',-31],right:[109,90,'open',0,true],legs:[[65,110,-2],[98,116,-23]],wingBeat:30},
    {x:-4,y:5,tilt:-20,face:'side',look:6,left:[69,117,'palm',-6],front:true,right:[107,91,'open',-1,true],legs:[[64,115,0],[103,118,0]],wingBeat:-17},
    null,
    {x:-2,y:7,tilt:-19,face:'side',look:7,left:[70,120,'palm',-8],front:true,right:[106,95,'open',12,true],legs:[[64,115,0],[103,118,0]],wingBeat:-14},
    {x:-2,y:3,tilt:-7,look:1,left:[64,106,'close',-23],right:[101,102,'close',-68],wingBeat:-11},
    {tilt:-1,look:2,left:[66,103,'close',-12],right:[96,103,'close',-66],wingBeat:7}
 ];
 // Redirect: catch with both hands, cradle the seal, then turn and send
 // it away. Boots stay together for this smaller, two-beat hover.
 const dispatch=[
    {tilt:-1,wingBeat:7},
    {y:2,tilt:-3,left:[66,103,'open',-14],right:[87,104,'open',-18],wingBeat:13},
    {y:5,tilt:-6,look:-2,left:[63,103,'open',-4],right:[77,104,'open',-8],wingBeat:-12},
    {x:-1,y:2,tilt:-7,left:[59,97,'open',4],right:[76,100,'open',-8],wingBeat:-33},
    {x:-1,y:-2,tilt:-5,look:9,left:[57,91,'open',7],right:[78,97,'open',6],legs:[[71,113,-6],[95,116,9]],wingBeat:4},
    {x:-1,y:-3,tilt:-3,look:13,left:[57,88,'open',15],right:[79,93,'open',11],legs:[[72,112,-8],[94,115,8]],wingBeat:31},
    {x:0,y:-3,tilt:-1,look:15,left:[57,85,'open',22],right:[81,92,'open',14],legs:[[73,111,-6],[93,114,9]],wingBeat:16},
    {x:0,y:-4,tilt:1,look:11,left:[58,84,'open',19],right:[83,92,'open',11],legs:[[73,110,-5],[93,114,6]],wingBeat:-13},
    {x:-2,y:-4,tilt:-5,look:7,left:[54,90,'open',3],right:[76,96,'open',8],legs:[[72,110,-3],[93,115,4]],wingBeat:-30},
    {x:-2,y:-2,tilt:-6,look:5,left:[55,93,'open'],right:[76,95,'open',2],legs:[[71,112,-1],[94,116,2]],wingBeat:-3},
    {x:-1,y:-1,tilt:-5,left:[58,96,'open',-6],right:[81,98,'close',-8],legs:[[70,114,0],[95,117,2]],wingBeat:29},
    {y:1,tilt:-4,left:[62,99,'close'],right:[84,101,'close',-17],wingBeat:-4},
    {y:5,tilt:-6,face:'low',headY:2,guard:true,wingBeat:-28},
    {y:3,tilt:-3,face:'low',headY:1,guard:true,wingBeat:4},
    {y:1,tilt:-2,left:[65,99,'close'] ,right:[89,101,'close',-39],wingBeat:14},
    {look:1,wingBeat:4}
 ];
 const remedy=[
    {x:1,y:2,look:-6,wingBeat:8,right:[102,104,'close',-68]},
    {y:3,tilt:-3,look:3,wingBeat:-18,right:[99,101,'close',-55],left:[64,100,'open']},
    {y:-1,tilt:-2,look:10,left:[60,90,'open',5],right:[101,104,'close',-71],wingBeat:-37},
    {y:-3,look:12,left:[58,87,'open',15],right:[102,105,'close',-80],wingBeat:-9},
    {y:-3,look:14,left:[58,85,'open',17],right:[102,105,'close',-82],wingBeat:16},
    {y:-2,look:10,left:[59,88,'open',12],right:[101,105,'close',-78],wingBeat:13},
    {y:1,tilt:-1,look:6,left:[61,92,'open',6],right:[99,104,'close',-71],wingBeat:0},
    {y:3,tilt:-5,look:2,left:[61,94,'open'],right:[98,103,'close',-66],wingBeat:-24},
    {y:2,tilt:-2,look:2,left:[62,94,'close'],right:[94,100,'close',-51],wingBeat:-8},
    {y:1,look:5,left:[64,95,'close'],right:[93,100,'close',-28],wingBeat:12},
    {look:3,left:[65,96,'close'],right:[94,101,'close',-38],wingBeat:7},
    {look:1,left:[65,98,'close'],right:[95,102,'close',-55],wingBeat:-4},
    {look:1,left:[66,101,'close'],wingBeat:-10},
    {}
 ];
 const recoil=[
   {x:2,y:1,tilt:9,look:3,shut:1,left:[61,95,'open'],right:[100,101,'open',-98],wingBeat:-24},
   {x:2,y:-1,tilt:19,look:5,shut:.62,left:[62,90,'open',10],right:[106,98,'open',-105],wingBeat:-5,legs:[[68,113,27],[97,118,0]]},
   {x:2,y:-1,tilt:22,look:10,left:[64,87,'open',12],right:[107,96,'open',-116],wingBeat:16,legs:[[67,111,34],[97,118,0]]},
   {x:2,y:1,tilt:15,look:11,left:[63,91,'open',6],right:[105,100,'open',-111],wingBeat:33,legs:[[67,113,16],[97,118,0]]},
   {x:1,y:3,tilt:6,look:7,left:[63,100,'open',-8],right:[103,102,'open',-98],wingBeat:23},
   {y:6,tilt:-6,look:0,face:'low',headY:1,guard:true,wingBeat:-7},
   {y:5,tilt:-6,look:-4,left:[68,101,'close'],right:[87,103,'close',-12],wingBeat:-28},
   {y:2,tilt:-4,look:-2,left:[67,102,'close'],right:[95,105,'close',-58],wingBeat:5},
   {look:-2,wingBeat:7}
 ];
 function salute(c,wiggle,drop=0,wingBeat=0){
   actor(c,{face:'joy',look:0,headX:R(wiggle),y:drop,
      left:[62+R(wiggle),82+drop,'salute',R(3*wiggle),false,-.6],front:true,
      right:[98,103+drop,'close',-74],wingBeat})
 }
 return function draw(c,clip,i,n){
    switch(clip){
      case 'idle':beat(c,i);break;
      case 'brace':brace(c,i);break;
      case 'guard':guard(c,R(sin(i*turn/n)),R(7*sin(i*turn*2/n)),0,0,R(sin(i*turn/n)));break;
      case 'block':guard(c,[1,3,2,0,-1,0][i],[24,30,8,-18,-11,0][i],[5,9,5,0,-2,0][i],[1,3,2,1,0,0][i],[0,2,1,0,0,0][i]);break;
      case 'attack':if(i===12)planted(c,83,134);else actor(c,express[i]);break;
      case 'skill':actor(c,dispatch[i]);break;
      case 'tonic':actor(c,remedy[i]);break;
      case 'hurt':actor(c,recoil[i]);break;
      case 'fall':
        if(i<4)actor(c,recoil[i]);
        else if(i===4)actor(c,{...express[13],tilt:-18,look:-8});
        else if(i===5)planted(c,83,134);
        else if(i===6)down(c,79,131,-4);
        else down(c,80,134);
        break;
      case 'rise':
        if(!i)down(c,80,134);
        else if(i===1)down(c,80,134,4);
        else if(i===2)planted(c,83,134);
        else if(i===3)actor(c,{...express[13],left:[69,124,'palm'],tilt:-21,headY:2,wingBeat:5});
        else if(i===4)actor(c,{...express[13],left:[68,119,'palm'],tilt:-17,headY:1,wingBeat:-24});
        else if(i===5)actor(c,{...express[13],left:[62,112,'open',-53],tilt:-10,headY:0,wingBeat:-7});
        else actor(c,[express[14],{y:-2,look:4,wingBeat:-22},{}][i-6]);
        break;
      case 'win':
        if(i<4)actor(c,[{},{y:2,look:-6,wingBeat:6}, {y:4,tilt:-6,face:'low',guard:true,wingBeat:-10},{y:2,look:4,wingBeat:-29,left:[62,95,'open']}][i]);
        else if(i===4)actor(c,{y:-1,face:'joy',front:true,left:[60,87,'salute',-17],wingBeat:-16});
        else salute(c,[1,1,.5,0,0][i-5],[-3,-2,0,1,0][i-5],[14,9,-4,-11,0][i-5]);
        break;
      case 'cheer':salute(c,sin(i*turn/n),R(sin(i*turn/n)),R(16*sin(i*turn*2/n)));break;
      default:throw Error('Unknown Pip pose '+clip)
    }
 }
};
