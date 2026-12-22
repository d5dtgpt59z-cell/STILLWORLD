// Sable's two surveys. One atlas unit is two source pixels. Each sheet
// continues into open ocean on all four sides, including beyond the poles.
window.TideWorld=(()=>{
 const W=1024,H=640,X=112,Y=70;
 const cities=[
 // id, name, approach, first visit, town plan, nearest sheltered mooring
 ['bay','Lantern Bay',85,196,1,'bay',[85,237]],
 ['works','Cinderwick',161,131,1,'works'],
 ['wood','Underbough',121,329,2,'bough',[7,303]],
 ['rill','Rillport',237,397,3,'sound',[237,439]],
 ['abbey','Cantor Abbey',535,83,4,'cantor'],
 ['sky','Skyglass',726,70,4,'cantor'],
 ['quay','Pearl Quay',750,222,5,'quay',[781,243]],
 ['city','Orison',563,221,6,'city',[463,219]],
 ['lane','Larkwell',248,190,7,'spire'],
 ['pilgrim','Pilgrim Sound',401,271,9,'soundings',[399,296]],
 ['post','Redpost',264,254,1],['bridge','Bell Bridge',300,248,1],
 ['spindle','The Spindle',402,384,7,null,[398,480]],
 ['saffra','Saffra',616,369,5,null,[602,451]],['wheel','The Sunwheel',723,352,5],
 ['line','The Drowned Line',388,319,12],
 ['ribs','White Ribs',328,75,4],['ferry','The ferry stairs',367,417,14],
 ['cliff','Crownspan',459,249,6],['archive','The Archive',399,409,15]
 ].map(([id,name,x,y,chapter,stage,dock])=>({id,name,x,y,chapter,stage,dock}));
 function sites(broken){
   return cities.filter(q=>broken?!['spindle','cliff'].includes(q.id):q.chapter<9).map(q=>{
     if(!broken)return q;
     const era={bay:'depths',wood:'branches',city:'sender',lane:'round'};
     return {...q,stage:era[q.id]||q.stage}
   })
 }
 const places={kitchen:'works',chandlery:'bay',harbor:'bay',supplies:'bay',loft:'bay',landing:'wood',boughAfter:'wood',square:'wood',inn:'wood',counter:'wood',beacon:'bay',music:'abbey',lens:'sky',paper:'city',ivoShop:'city',canal:'city',store:'quay',red:'post',home:'lane',laneDawn:'lane',inside:'lane',kitBoat:'pilgrim',dome:'sky',platform:'line'};
 const starts=['','bay','wood','rill','abbey','quay','city','spindle','lane','pilgrim','wood','bay','line','city','ferry','archive','lane'];
 function locate(stage,chapter,room,d){
   if(['coast','east','north'].includes(stage)){
     const x=d.x,y=d.y;
     return [85+(x-484)*.249,195+(y-542)*.228]
   }
   let id=chapter===1?({ridge:'lane',bridge:'bridge',register:'bridge',works:'works',copper:'works',mine:'works',wire:'works'})[stage]||'bay':
     places[room]||room;
   const q=cities.find(a=>a.id===id)||cities.find(a=>a.id===starts[chapter])||cities[0];
   return [q.x,q.y]
 }
 const delta=(x,n)=>x-Math.round(x/n)*n;
 const wrap=(x,n,m)=>((x+m)%n+n)%n-m;
 function make(im,broken){
   const pic=document.createElement('canvas');pic.width=W*2;pic.height=H*2;
   const c=pic.getContext('2d',{willReadFrequently:true}),art=broken?im.afterMap:im.map;
   // Water outside the painted coast is a repeating patch of the same sea.
   const block=document.createElement('canvas');block.width=128;block.height=112;
   const b=block.getContext('2d');
   for(const dx of [-1,1])for(const dy of [-1,1]){
     b.setTransform(dx,0,0,dy,64,56);b.drawImage(art,broken?736:737,broken?409:384,64,56,0,0,64,56)
   }
   c.fillStyle=c.createPattern(block,'repeat');c.fillRect(0,0,W*2,H*2);
   c.fillStyle=broken?'#070e2e85':'#041e4d6c';c.fillRect(0,0,W*2,H*2);
   const island=document.createElement('canvas');island.width=1600;island.height=1000;
   const a=island.getContext('2d');
   a.drawImage(art,0,0,1600,1000);a.globalCompositeOperation='destination-in';
   const feather=(x,y,size)=>{
     const g=a.createLinearGradient(0,0,x,y);
     for(const [at,opacity] of [[0,0],[size,1],[1-size,1],[1,0]])g.addColorStop(at,'rgba(0,0,0,'+opacity+')');
     a.fillStyle=g;a.fillRect(0,0,1600,1000)
   };
   feather(1600,0,.019);feather(0,1000,.033);
   c.drawImage(island,X*2,Y*2);
   // Scatter charted rocks off the four corners of the main chart.
   for(const [x,y,k] of [[-67,79,.78],[-49,449,.61],[835,311,1.24],[726,-34,.93],[141,537,.87],[460,-27,.58],[-71,-29,.51]]){
     c.save();c.translate(2*(x+X),2*(y+Y));c.scale(k,k);
     c.beginPath();c.ellipse(0,0,75,40,0,0,Math.PI*2);c.clip();c.drawImage(art,1306,888,160,90,-80,-45,160,90);c.restore()
   }
   // The charts show trees and battlements in profile. Trace the ground
   // beneath their feet, including a separate shore after the breach.
   const mask=document.createElement('canvas');mask.width=W;mask.height=H;
   const g=mask.getContext('2d',{willReadFrequently:true});g.translate(X,Y);
   const poly=(points,land=true)=>{
     g.fillStyle=land?'white':'black';g.beginPath();
     for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
     g.closePath();g.fill()
   };
   poly([8,214,7,185,55,165,83,151,38,119,71,75,141,45,210,22,310,9,447,15,554,28,635,47,732,21,789,93,746,140,772,167,713,208,774,209,769,228,713,235,699,266,757,294,794,321,782,395,741,434,668,419,602,444,538,399,500,380,501,346,545,321,484,294,502,270,475,245,467,210,437,197,466,164,450,121,411,104,383,128,360,115,342,148,361,193,309,228,294,273,326,305,293,337,285,376,308,389,237,427,176,425,149,398,75,425,5,386,12,310,63,260,132,243,105,215,44,227,33,240]);
   if(!broken){
     poly([275,244,523,244,523,259,275,259]);
     poly([336,400,363,374,414,351,471,399,456,447,391,470,326,445])
   }else{
     poly([41,436,146,375,199,375,362,311,366,509,49,523],false);
     poly([166,420,186,397,252,366,298,390,259,423,187,429]);
     poly([330,400,350,382,414,366,473,415,429,463,354,448]);
     poly([317,245,337,241,336,257,310,257]);
     poly([341,329,360,305,424,249,443,265,411,291,422,310,380,350]);
     poly([372,279,390,258,423,255,412,282]);
   }
   // Rivers, a trail through the southern hills and the winter pass.
   poly([209,225,256,221,295,196,288,168,297,142,269,129,306,141,298,168,306,200,265,224,215,230],false);
   const pts=sites(broken);
   for(const p of pts){
     g.fillStyle='white';g.beginPath();g.arc(p.x,p.y,17,0,7);g.fill();
     if(p.dock){g.fillStyle='black';g.beginPath();g.arc(...p.dock,8,0,7);g.fill()}
   }
   const land=g.getImageData(0,0,W,H).data;
   const dry=(x,y)=>land[4*((wrap(Math.round(y),H,Y)+Y)*W+wrap(Math.round(x),W,X)+X)]>125;
   const reduced=document.createElement('canvas');reduced.width=1024;reduced.height=640;
   const r=reduced.getContext('2d',{willReadFrequently:true});r.drawImage(pic,0,0,W,H);
   const thumb=document.createElement('canvas');thumb.width=168;thumb.height=105;
   const m=thumb.getContext('2d');m.fillStyle=broken?'#11152f':'#0a3560';m.fillRect(0,0,168,105);
   m.drawImage(mask,0,0,168,105);m.globalCompositeOperation='source-atop';
   m.drawImage(pic,0,0,168,105);
   return {pic,thumb,pts,dry,broken,full:new Uint32Array(c.getImageData(0,0,2*W,2*H).data.buffer),low:new Uint32Array(r.getImageData(0,0,W,H).data.buffer)}
 }
 return {W,H,X,Y,delta,wrap,make,locate,sites}
})();
