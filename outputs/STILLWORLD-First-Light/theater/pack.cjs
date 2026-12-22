// Build a file:// safe sound library and register the cutouts by relative path.
const fs=require('node:fs'),path=require('node:path');
function pack(){
 const art={measure:'assets/measure.webp',archive:'assets/archive.png',laneAfter:'assets/laneAfter.png',homeAfter:'assets/homeAfter.png',doorDetail:'assets/doorDetail.png'},sound={};
 // Match the field keys exactly. The desktop game already packs these plates.
 for(const existing of ['works','kitchen','sea','pilgrim','office','groveFloor','tideWorks','organHall','drydock','indexHall',
    'morrowP','orrikP','vesperP','nollP','hushP'])art[existing]='assets/'+existing+'.png';
 for(const file of fs.readdirSync(path.resolve(__dirname,'../quests/art')).sort()){
   if(/\.(png|webp)$/.test(file))art['quests/art/'+file]='quests/art/'+file
 }
 for(const dir of ['plates','face','traveler','friends','audio']){
   for(const file of fs.readdirSync(path.join(__dirname,dir)).sort()){
     const key=dir+'/'+file;
     if(file.endsWith('.png')&&!(dir==='plates'&&/^(pip|sable)/.test(file)))art[key]='theater/'+key;
     if(file.endsWith('.mp3'))sound[file.slice(0,-4)]=fs.readFileSync(path.join(__dirname,key)).toString('base64')
   }
 }
 fs.writeFileSync(path.join(__dirname,'catalog.js'),'window.TheaterArt='+JSON.stringify(art,null,1)+';\n');
 fs.writeFileSync(path.join(__dirname,'stems.js'),'window.TheaterAudio='+JSON.stringify(sound)+';\n');
 return art
}
module.exports=pack;
if(require.main===module)pack()
