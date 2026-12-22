global.window=global;global.TrailGrowth={};
const fs=require('fs'),path=require('path')
process.chdir(path.resolve(__dirname,'../../outputs/STILLWORLD-First-Light'))
for(const name of ['towns','grove/places','grove/walk','voyage/places','crossing/rooms','neighborhoods/places'])require(path.resolve(name+'.js'))
const areas={...SoundRooms,...GrovePlaces,...AbbeyRooms,...CrossingRooms[5],...CrossingRooms[6],...CrossingRooms[7],bay:{bounds:LanternStreets,stops:[]}}
const src=fs.readFileSync('towns.js','utf8')
areas.works={bounds:eval(src.split('edge=bay?LanternStreets:')[1].split(';')[0]),holes:eval(src.split('holes=bay?[]:')[1].split(';')[0]),stops:[]}
for(const [js,key] of [['early','beacon'],['early','boughAfter'],['early','pilgrim']]){
const src=fs.readFileSync('sequel/'+js+'.js','utf8').split(key+':{name:')[1]
areas[key]={bounds:eval(src.split('bounds:')[1].split('stops:')[0].replace(/,\s*$/,'')),stops:[]}
}
areas.laneDawn=areas.lane;areas.inside=areas.home;areas.canal=areas.city;areas.ivoShop=areas.paper
for(const st of ['bay','works','bough','sound','cantor','quay','city','spire','round','soundings','branches','depths','sender','morning']){
 for(const link of TownLinks(st))for(const [part,s] of Object.entries(link.ends))for(const [end, [id,x,y]] of Object.entries(s)){
   const site=areas[id],walk=TrailWalk({}, {},()=>site,()=>1)
   if(!walk.open(x,y))console.log('BLOCKED',st,id,part,end,x,y)
   for(const q of site.stops)if(Math.hypot(x-q[1],y-q[2])<=q[3]+4)console.log('OVERLAP',st,id,part,end,q[0])
 }
}
