// Sable's two surveys. One 16-pixel metatile spans four units. Each sheet
// continues into open ocean on all four sides, including beyond the poles.
window.TideWorld=(()=>{
 const W=1024,H=640,X=112,Y=72;
 const cities=[
 // id, name, approach, first visit, town plan, nearest sheltered mooring
 ['bay','Lantern Bay',85,196,1,'bay',[85,237]],
 ['works','Cinderwick',161,131,1,'works'],
 ['wood','Underbough',121,329,2,'bough',[7,303]],
 ['rill','Rillport',237,397,3,'sound',[251,412]],
 ['abbey','Cantor Abbey',535,83,4,'cantor'],
 ['sky','Skyglass',726,70,4,'cantor'],
 ['quay','Pearl Quay',750,222,5,'quay',[781,243]],
 ['city','Orison',563,221,6,'city',[462,280]],
 ['lane','Larkwell',248,190,7,'spire'],
 ['pilgrim','Pilgrim Sound',401,271,9,'soundings',[431,289]],
 ['wick','Wick Island',841,274,3],['watch','Last Watch',696,482,14],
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
 // Room names recur in the campaign. Anchor each district in its own
 // chapter so the gear train and the mail platform resolve locally.
 const districts={
   1:{path1:'works'},2:{grove:'wood',hall:'wood',vault:'wood'},
   3:{salt:'rill',works3:'rill'},4:{cloister:'abbey',choir:'abbey'},
   5:{dock:'quay',wreck:'quay'},6:{walk:'city',hall:'city'},
   7:{bridge:'spindle',engine:'spindle'},8:{cutting:'lane',platform:'lane'},
   9:{pilgrim:'pilgrim',saltmead:'pilgrim'},10:{lanterns:'wood',crossing:'wood'},
   11:{beacon:'bay',pressure:'bay'},12:{coach:'line',siding:'line'},
   13:{canal:'city',scales:'city'},14:{lock:'ferry',threshold:'archive'},
   15:{bellwalk:'ferry',measure:'archive',path15:'ferry'},16:{hill:'lane'}
 };
 function region(chapter,room){
   const id=districts[chapter]?.[room]||places[room]||room;
   return cities.find(q=>q.id===id)||cities.find(q=>q.id===starts[chapter])||cities[0]
 }
 function locate(stage,chapter,room,d){
   if(['coast','east','north'].includes(stage)){
     const x=d.x,y=d.y;
     // Match the painted district to its actual western waypoints.
     const keys=[[1200,559,248,190],[484,542,85,196],[675,550,136,205],[944,882,264,254],
       [1325,556,300,248],[867,381,182,164],[767,241,161,131],[878,523,176,196]];
     let a=0,b=0,n=0;
     for(const [px,py,u,v] of keys){
       const z=1/(1+(x-px)**2+(y-py)**2);
       a+=(u+(x-px)*.22)*z;b+=(v+(y-py)*.206)*z;n+=z
     }
     return [a/n,b/n]
   }
   let id=chapter===1?({ridge:'lane',bridge:'bridge',register:'bridge',works:'works',copper:'works',mine:'works',wire:'works'})[stage]||'bay':
     places[room]||room;
   const q=chapter===1?region(chapter,id):region(chapter,room);
   return [q.x,q.y]
 }
 const delta=(x,n)=>x-Math.round(x/n)*n;
 const wrap=(x,n,m)=>((x+m)%n+n)%n-m;
 function make(im,broken){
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
     poly([362,0,388,9,377,42,402,60,387,96,403,138,377,136,361,100,379,63,354,52],false);
   }
   // Rivers, a trail through the southern hills and the winter pass.
   poly([209,225,256,221,295,196,288,168,297,142,269,129,306,141,298,168,306,200,265,224,215,230],false);
   const pts=sites(broken);
   for(const p of pts){
     g.fillStyle='white';g.beginPath();g.arc(p.x,p.y,17,0,7);g.fill();
     if(p.dock){g.fillStyle='black';g.beginPath();g.arc(...p.dock,8,0,7);g.fill()}
   }
   // A chain of outer islands breaks up the long sea routes. The breach
   // also splits the isthmus south of Underbough and exposes the railway.
   function island(x,y,w,h,phase){
     const outline=[];
     for(let j=0;j<48;j++){
       const t=j*Math.PI/24,r=1+.16*Math.sin(3*t+phase)+.10*Math.cos(t*7-phase);
       outline.push(x+w*r*Math.cos(t),y+h*r*Math.sin(t))
     }
     poly(outline)
   }
   for(const a of [[-66,79,30,20],[-51,448,27,19],[841,274,39,27],[748,-31,21,13],
     [135,514,34,14],[463,-34,16,10],[58,19,16,9],[30,34,7,6],[696,482,33,14],
     [652,494,12,7],[301,478,10,13],[835,398,17,9],[860,381,7,6],[-30,63,8,7],[-47,272,13,33],
     [352,139,9,5],[418,170,11,7],[823,100,23,19],[-60,-14,25,11],[563,479,10,7],[513,463,7,8]]){
     island(...a,a[0]/8)
   }
   // Harbours must have water connected to the sea, even at low tide.
   // The packet pier runs east from the market. Cut a real inlet into
   // the south coast, leaving room for boats to sail past its breakwater.
   poly([200,444,226,410,240,399,248,385,256,386,268,399,281,384,286,418,267,447],false);
   // Long inlets, alpine tarns and river mouths interrupt the larger plains.
   poly([2,302,44,313,65,290,80,293,64,308,73,317,56,321,46,341,26,342,19,323,3,321],false);
   poly([72,378,88,363,110,361,122,371,106,380,87,374],false);
   poly([154,85,174,64,213,58,220,71,201,91,183,83,159,97],false);
   poly([748,300,704,303,681,314,695,329,730,324,739,312,783,332,809,306],false);
   poly([583,191,604,171,597,144,615,149,628,190,617,181,598,208,586,206],false);
   poly([679,11,652,59,634,38,612,42,601,18],false);
   poly([533,359,537,383,561,379,556,357],false);
   poly([341,410,377,395,367,407,340,436,312,435],false);
   poly([76,230,86,212,104,224,113,245,71,245],false);
   if(broken){
     // The north sea reaches the old mountain lake. The eastern salt
     // flats lose their southern rim, leaving two flooded mining basins.
     poly([138,2,199,0,187,28,178,37,191,66,170,81,166,56,152,49,159,32],false);
     poly([521,392,543,371,541,358,529,345,555,353,575,394,611,415,641,424,623,452,546,432],false);
     poly([751,293,726,319,755,351,769,347,782,377,813,376,804,309],false);
     island(568,407,12,7,1);island(591,428,19,8,3)
   }
   const painted=g.getImageData(0,0,W,H).data;
   return BuildSurvey({W,H,X,Y,painted,broken,pts,wrap})
 }
 return {W,H,X,Y,delta,wrap,make,locate,sites,region}
})();
