const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const data=f=>'data:image/'+f.split('.').pop()+';base64,'+fs.readFileSync(f).toString('base64');
const db=JSON.parse(read('source/manifest.json')), images={};
for(const {id} of db.actors) {
 images[id]={};
 for(const kind in db.grid)images[id][kind]=data('source/actors/'+id+'/'+kind+'.png');
}
const file=read('view.html').replace('SKYFILE',()=>data('sky.webp')).replace('/*TYPE*/',()=>read('type.js')).replace('/*EMBED*/',()=> 'const db='+JSON.stringify(db)+',images='+JSON.stringify(images)+';').replace('/*VIEWER*/',()=>read('viewer.js'));
fs.writeFileSync(process.argv[2]||'STILLWORLD-Cast.html',file);
