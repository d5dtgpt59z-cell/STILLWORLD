exec(open('landscape.py').read().split("change('world/landmarks")[0])
change('world/travel.js',[
("const station=TownSquare(link,p,stage,r,q,approach(q),pos,exit);","const station=TownSquare(link,p,stage,r,q,approach(q),pos,exit,stage===context.stage?context.book:null);")])
change('neighborhoods/routes.js',[
("stage,r,city,side,saved,exit){","stage,r,city,side,saved,exit,progress){"),
("if(r.gate&&TrailGrowth.chapterOf(p)>city.chapter){\n   for(const k of r.gate[0].split(' '))books[k]=true;\n }", """if(r.gate)for(const k of r.gate[0].split(' ')){
   books[k]=progress?!!progress[k]:TrailGrowth.chapterOf(p)>city.chapter
 }"""),
("if(r.gate&&r.id==='lane'&&stage==='round')books.delivered","if(!progress&&r.gate&&r.id==='lane'&&stage==='round')books.delivered"),
("if(j===1||!walk.open(x+61,y-14)||Math.hypot(x+61-h.x,y-14-h.y)<40)continue;","if(j===1||!walk.open(x+61,y-14))continue;")])
change('neighborhoods/view.js',[
(" function approach(h,t,links,near,scale=1){",""" // Relief cloth uses the ink chosen by each local post office. Tying a
 // second tail marks a reopened waybill. Both are sewn onto the gatepost.
 function ribbon(id,t,sign){
   const color=Wayside.towns[id]?.[1];
   if(!color)return;
   const home=api.flag('lanes_'+id+'_home'),fixed=api.flag('lanes_'+id+'_fixed');
   const phase=api.reduced?0:t*3.6;
   c.save();c.scale(sign,1);
   box(c,3,-42,13,4,'#32182c');box(c,4,-42,11,2,color);
   if(home){
     box(c,-2,-87,4,22,'#342234');box(c,-1,-88,2,23,'#fbd58f');
     diamond(c,0,-88,4,'#6d392d');diamond(c,0,-89,3,'#ffe9a2');
     for(let j=0;j<17;j++){
       const y=-85+R(j/8+sin(phase-j*.52));
       const h=13-(j<12?0:5-Math.abs(j-14)*2);
       box(c,2+j*2,y,2,h+2,'#301c37');box(c,2+j*2,y+1,2,h,color);
       if(j>1&&j<12)box(c,2+j*2,y+4,2,3,'#fff5cb');
       if(fixed&&j<13)box(c,2+j*2,y+16,2,3,j<3?'#653246':'#ffdd92')
     }
   }
   c.restore()
 }
 function approach(h,t,links,near,scale=1){"""),
("       lamp(0,-56,t,lit,false)","""       lamp(0,-56,t,lit,false);
       ribbon(q.route.id,t,q.end==='west'?1:-1)"""),
("TownCast.draw(c,im,'residents',0,-32,-80,64,96,q.ax,q.ay);","""const [sheet,row]=({works:['keepers',0],wood:['residents',1],lane:['residents',3],rill:['residents',0],
           quay:['residents',4],abbey:['keepers',1],bay:['residents',2],sky:['keepers',2],city:['residents',4],pilgrim:['merchants',0]})[s.route.id];
         TownCast.draw(c,im,sheet,row,-32,-80,64,96,q.ax,q.ay);"""),
("plank(x,-79,13,19,j%2?'#f9d998':'#348882');","plank(x,-79,13,19,j%2?'#f9d998':Wayside.towns[s.route.id][1]);")])
