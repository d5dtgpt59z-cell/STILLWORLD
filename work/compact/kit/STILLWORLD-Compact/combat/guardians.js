// The seven guardians. Register each painted cel by its heel and
// anchor the moving parts in the 256-unit drafting square of the idle pose.
// No pixel reads are needed, including in the offline build.
window.GuardianArt=(()=>{
 'use strict';
 const {sin,cos,PI,round:R}=Math;
 const plates={
   leviathan:{
     centers:[320,601,921,601,316,1226,941,1226],
     pins:[[201,66,207,115],[207,156,215,203],[229,123,225,178],[166,26,190,83]],
     joints:[
       [208,88,11,[204,90,212,90,223,134,198,133,199,108]],
       [136,87,3,[141,81,122,76,105,79,82,66,41,80,42,24,94,20,115,51,121,73]]]
   },
   briar:{
     centers:[307,581,943,581,338,1222,932,1222],
     pins:[[191,66,131,139],[199,176,108,166],[221,99,139,151],[154,29,139,125]],
     joints:[
       [110,66,12,[106,66,114,66,122,97,98,98]],
       [214,35,-15,[211,38,219,38,226,66,200,64]],
       [49,42,13,[44,43,52,42,61,72,37,76]]]
   },
   diver:{
     centers:[332,592,939,592,325,1223,952,1223],
     pins:[[164,83,95,28],[164,135,100,44],[176,99,92,35],[127,54,79,33]],
     joints:[
       [95,28,15,[84,20,94,15,103,19,108,26,103,36,94,39,85,34,84,26]],
       [42,75,-14,[34,66,44,63,52,70,52,80,42,86,33,81]]]
   },
   conductor:{
     centers:[315,557,943,557,326,1197,939,1197],
     pins:[[147,50,216,82],[162,83,207,126],[135,61,58,54],[117,74,235,81]],
     joints:[
       [215,56,10,[207,58,220,56,236,115,204,106,198,78]],
       [88,79,-6,[91,75,75,94,59,115,0,130,0,45,61,44]],
       [65,93,4,[68,92,56,110,36,122,7,111,6,79,41,80]]]
   },
   bailiff:{
     centers:[310,605,923,607,315,1235,932,1235],
     pins:[[155,44,181,115],[178,100,178,151],[196,66,183,123],[116,48,164,88]],
     joints:[
       [139,119,5,[134,120,145,120,167,158,164,198,107,198,104,161]],
       [215,118,-5,[209,118,222,118,246,157,247,185,191,188,188,153]]]
   },
   sentinel:{
     centers:[317,596,958,596,313,1229,934,1236],
     pins:[[133,67,143,135],[160,108,137,162],[126,84,137,125],[157,62,144,132]],
     joints:[
       [205,133,7,[198,135,223,123,255,144,255,227,181,221,183,151]],
       [63,175,-5,[61,193,78,169,104,186,161,203,151,245,89,237,84,207]]]
   },
   archive:{
     centers:[315,590,929,594,318,1230,927,1230],
     pins:[[154,89,127,60],[141,116,133,63],[156,92,121,57],[132,136,128,75]],
     joints:[
       [96,115,3,[98,118,85,135,56,154,28,193,0,186,0,4,53,19,58,48,89,62,102,91]],
       [174,114,-3,[173,116,195,144,226,153,255,151,255,4,202,13,197,53,177,68,171,94]],
       [130,63,7,[127,63,139,29,146,31,133,65]]]
   }
 };
 function rig(im,id,{hold,ramp},accent){
   const art=plates[id],sheet=im[id],scale=.46,k=1254/512;
   const point=(i,x,y)=>[
     160+((x+(i%2)*256)*k-art.centers[i*2])*scale,
     305+((y+(i>>1)*256)*k-art.centers[i*2+1])*scale];
   const native=art.pins.map(([x,y,u,v],i)=>{
     const sx=i%2?643:0,sy=i<2?0:612,w=i%2?611:643,h=i<2?612:642;
     const frame=document.createElement('canvas');frame.width=frame.height=320;
     const g=frame.getContext('2d');g.imageSmoothingQuality='high';
     g.drawImage(sheet,sx,sy,w,h,160+(sx-art.centers[i*2])*scale,305+(sy-art.centers[i*2+1])*scale,w*scale,h*scale);
     return {frame,eye:point(i,x,y),bell:point(i,u,v)}
   });
   const {put,part}=EnemyParts(native.map(n=>n.frame));
   const joints=art.joints.map(([x,y,travel,outline])=>{
     const poly=[];
     for(let i=0;i<outline.length;i+=2)poly.push(...point(0,outline[i],outline[i+1]));
     return {pin:point(0,x,y),travel,poly,image:part(0,poly)}
   });
   const trunk=part(0,[0,0,320,0,320,320,0,320],joints.map(j=>j.poly));
   const tint=accent||BellBattle.rules.guardians[id].tint;
   function glow(g,x,y,r,color,a){
     const lens=g.createRadialGradient(x,y,0,x,y,r);
     lens.addColorStop(0,color);lens.addColorStop(1,color+'00');
     g.globalAlpha=a;g.fillStyle=lens;g.fillRect(x-r,y-r,r*2,r*2)
   }
   return function draw(g,{t,stage,phase,move,q,hurt,fall}){
     const wounded=fall>=0||hurt>=0&&hurt<.238;
     const surge=phase>=0&&phase<1.36;
     const i=wounded?3:surge?(phase<.4?1:2):!move||q>=.47?0:q<-.20?1:q<.23?2:1;
     const {frame,eye,bell}=native[i];
     const speed=1.4+stage*.49,breath=.5+.5*sin(t*speed);
     if(i===0){
       for(const [j,joint] of joints.entries()){
         const {image,pin,travel}=joint;
         const arc=travel*sin(t*speed+.75*j);
         put(g,image,...pin,...pin,arc)
       }
       g.drawImage(trunk,0,0);
     }else g.drawImage(frame,0,0);
     if(fall<0){
       g.save();g.globalCompositeOperation='source-atop';
       glow(g,...eye,13,stage===3?'#fff7dc':tint,.27+.37*breath);
       glow(g,...bell,37,tint,.15+.19*breath+(move?.25:0));
       if(stage>1)glow(g,160,131,185,stage===3?'#ffbb48':tint,.08+.13*breath);
       if(id==='archive'&&i===0){
         const windows=[[139,149],[157,149],[175,149],[130,174],[148,174],[166,174],[184,174]];
         windows.forEach(([x,y],j)=>{
           glow(g,...point(0,x,y),16,'#fff8ba',.26+.56*(.5+.5*sin(t*3.6-j*.92)))
         })
       }
       g.restore()
     }
     return {eye,bell}
   }
 }
 return {plates,rig}
})();

// Copperworks. This little engine runs on an ore wagon's running gear.
// All measurements refer to the paintings reduced to 640 across. On the
// way in the scoop dips, lifts, then throws. On the way out the pressure
// vessel rocks back on its springs. No sheet is modified in place.
window.StokerRig=function(im,tools){
 'use strict';
 const {hold}=tools,{sin,cos,round:R,PI}=Math;
 const cel=()=>{const a=document.createElement('canvas');a.width=a.height=320;return a};
 function piece(sheet,path,x=0,y=0,k=1,dye=null){
   const src=im[sheet],a=cel(),p=a.getContext('2d');
   p.save();p.imageSmoothingQuality='high';p.translate(x,y);p.scale(k,k);
   p.beginPath();p.moveTo(path[0],path[1]);
   for(let j=2;j<path.length;j+=2)p.lineTo(path[j],path[j+1]);
   p.closePath();p.clip();p.drawImage(src,0,0,640,640);p.restore();
   if(!dye)return a;
   const q=cel(),g=q.getContext('2d');g.drawImage(a,0,0);
   g.globalCompositeOperation='color';g.globalAlpha=.88;g.fillStyle=dye;g.fillRect(0,0,320,320);
   g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(a,0,0);return q
 }
 const wagon=piece('conductor',[9,195,57,171,88,172,104,190,129,186,144,183,151,192,159,206,193,211,207,182,236,180,264,164,312,211,316,302,3,302],0,19);
 const body=piece('diver',[22,198,26,14,92,24,94,56,141,52,149,8,174,8,251,74,240,114,220,145,199,178,190,210,143,202,98,172,51,161],1,13,1.05,'#008389');
 const stack=piece('whistle',[147,32,214,32,204,111,191,128,158,128,146,85],-139,-23,1.14);
 const gauge=piece('diver',[94,35,99,20,112,13,127,13,139,22,143,36,137,47,126,57,104,56],-100,36,1.5);
 const visor=piece('diver',[180,104,187,87,207,82,226,88,237,106,228,130,209,137,192,131],-41,-9,1.25,'#ff3402');
 const shoulder=piece('diver',[74,136,82,116,113,97,137,104,157,115,164,146,144,162,130,198,83,204,71,166],-15,20);
 const ram=piece('diver',[108,450,131,438,164,442,178,453,201,457,215,451,238,450,260,454,287,476,308,491,308,505,271,525,240,523,218,526,204,532,180,529,162,509,134,501,118,484],-50,-302);
 const scoop=piece('diver',[538,405,553,421,579,421,601,400,612,376,626,361,637,369,632,425,591,446,571,442,555,434],-498,-340,1.27);
 const coal=piece('slag',[82,164,79,107,117,70,151,70,172,54,202,83,232,83,223,151,215,159,204,158,166,166,118,174],169,81,.55);
 const pivot=piece('diver',[28,71,63,72,66,97,59,115,25,119],-18,54,1.5);
 const {put}=EnemyParts([]);
 function light(g,x,y,r,strength){
   const v=g.createRadialGradient(x,y,0,x,y,r);
   v.addColorStop(0,'#fff98f');v.addColorStop(.41,'#ff7012');v.addColorStop(1,'#ec180000');
   g.save();g.globalAlpha=strength;g.globalCompositeOperation='lighter';g.fillStyle=v;
   g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 return (c,{t,q,move,hurt,fall})=>{
   const shovel=move==='shovel',drive=shovel?hold(q,-.53,-.28,-.25,-.086):0;
   const toss=shovel?hold(q,-.26,-.095,.028,.49):0;
   const blast=move==='backdraft'?hold(q,-.46,-.08,.074,.45):0;
   const recoil=fall>=0?1:hurt>=0?hold(hurt,-.04,.05,.07,.244):0;
   const bob=R(2*sin(3.7*t)+drive*4-4*toss+6*blast+7*recoil),sx=R(-11*recoil+4*toss);
   c.save();c.translate(sx,bob);
   c.drawImage(stack,0,0);c.drawImage(body,0,0);c.drawImage(visor,0,0);
   put(c,gauge,78,86,78,86,6*sin(t*3.7)-15*blast);
   c.restore();
   c.drawImage(wagon,0,0);
   c.save();c.translate(sx,bob);c.drawImage(shoulder,0,0);
   const angle=R(6+2*sin(t*2.1)+drive*12-toss*26-blast*5+5*recoil);
   c.save();c.translate(108,166);c.rotate(angle*PI/180);c.translate(-108,-166);
   if(!shovel||q<-.17||q>.43)c.drawImage(coal,0,0);
   c.drawImage(ram,0,0);
   c.drawImage(scoop,0,0);c.restore();
   c.drawImage(pivot,0,0);c.restore();
   const eye=[219+sx,127+bob],bell=[281,235];
   if(fall<0){
     light(c,...eye,46,.43+blast*.53+.09*sin(t*7));
     light(c,...bell,46,.26+.11*sin(4*t)+blast*.61)
   }
   return {eye,bell,fist:[R(108+sx+145*cos(angle*PI/180)+15*sin(angle*PI/180)),
     R(166+bob+145*sin(angle*PI/180)-15*cos(angle*PI/180))]}
 }
};
