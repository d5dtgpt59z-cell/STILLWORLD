// Route cards use a small print of the actual terrain. During the rupture
// both prints are visible, but only one navigable terrain needs to stay live.
const prints=[];
function routePrint(broken){
 const k=+!!broken;
 if(prints[k])return prints[k];
 const map=!!flags.broken===!!broken?geography():TideWorld.make(im,!!broken);
 const plate=Object.assign(document.createElement('canvas'),{width:2048,height:1280});
 const g=plate.getContext('2d'),{X,Y}=TideWorld;
 g.imageSmoothingQuality='high';g.drawImage(map.pic,0,0,2048,1280);g.imageSmoothingEnabled=false;
 for(const q of map.pts){
   const z=q.stage?47:33;
   g.drawImage(q.icon,(q.x+X)*2-Math.floor(z/2),(q.y+Y)*2-z+4,z,z)
 }
 return prints[k]=plate
}
function routeCard(n,t){
 const {W,H,X,Y,sites}=TideWorld,points=sites(false);
 const paths={
   2:['works',[144,154],[87,185],[57,250],[61,294],'wood'],
   3:['wood',[151,363],[202,378],'rill',[250,411],[260,447],[160,469],[35,405],[12,316],[77,237],'bay'],
   4:['wood',[190,351],[272,392],[358,305],'cliff',[486,224],[514,151],'abbey'],
   5:['sky',[756,102],[735,146],[772,179],'quay'],
   6:['quay',[714,203],[673,217],[604,197],'city'],
   7:['city',[510,256],[460,270],[419,304],[391,347],'spindle']
 };
 const way=paths[n].map(item=>typeof item==='string'?points.find(q=>q.id===item):{x:item[0],y:item[1]});
 const xs=way.map(q=>q.x),ys=way.map(q=>q.y);
 const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const z=Math.min(1.52,314/(hi-lo),224/(bottom-top));
 const cx=681-z*(lo+hi)/2,cy=211-z*(top+bottom)/2;
 const {box,words,gem}=TideUI;
 c.save();c.imageSmoothingEnabled=true;
 box(c,0,0,960,540,'#070920');
 c.drawImage(routePrint(false),cx-X*z,cy-Y*z,W*z,H*z);
 const wash=c.createLinearGradient(0,0,960,0);
 for(const [k,v] of [[0,'#08091efc'],[.24,'#08091ef5'],[.51,'#08091e37'],[.84,'#08091e16'],[1,'#08091e6b']])wash.addColorStop(k,v);
 box(c,0,0,960,540,wash);
 const shade=c.createLinearGradient(0,0,0,540);
 for(const [k,v] of [[0,'#07071bef'],[.22,'#0a0c2200'],[.57,'#0a0c2200'],[.788,'#07071bfc'],[1,'#07071b']])shade.addColorStop(k,v);
 box(c,0,0,960,540,shade);
 const at=q=>[Math.round(cx+q.x*z),Math.round(cy+q.y*z)];
 c.lineCap='round';c.lineJoin='round';c.beginPath();
 for(const q of way)c.lineTo(...at(q));
 c.lineWidth=6;c.strokeStyle='#100b20';c.stroke();c.setLineDash([3,8]);c.lineDashOffset=api.reduced?0:-t*15;
 c.lineWidth=3;c.strokeStyle='#ffda84';c.stroke();c.setLineDash([]);
 for(const q of way)if(q.name){
   const [x,y]=at(q),width=RidgeType.width(q.name)+24;
   const a=Math.min(942-width/2,Math.max(408+width/2,x));
   const v=y+(n===3&&q.id==='rill'?-47:y<165?-46:16);
   box(c,a-width/2,v-4,width,27,'#0b1024ed');
   words(c,a,v,q.name,'#a6f6e6',1,.5);gem(c,x,y,'#a6f6e6')
 }
 c.restore()
}
