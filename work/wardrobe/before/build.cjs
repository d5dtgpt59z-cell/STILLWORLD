// Build both the editable asset manifest and the offline game. No dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=p=>fs.readFileSync(path.join(root,p),'utf8');
let files={},packed={};
for(const dir of ['assets','ridge/assets']){
 for(const name of fs.readdirSync(path.join(root,dir)).sort()){
   if(!/\.(png|webp)$/.test(name))continue;
   const key=(dir==='assets'?'':'road_')+name.split('.')[0];
   const url=dir+'/'+name;
   files[key]=url;
   packed[key]='data:image/'+name.split('.')[1]+';base64,'+fs.readFileSync(path.join(root,url)).toString('base64');
 }
}
for(const [name,file] of Object.entries(require('./theater/pack.cjs')())){
 files[name]=file;
 packed[name]='data:image/png;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
}
const manifest=data=>'window.ArtFiles='+JSON.stringify(data,null,1)+';\n';
fs.writeFileSync(path.join(root,'assets.js'),manifest(files));
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
 const script=name==='assets.js'?manifest(packed):read(name);
 return '<script>\n'+script.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
fs.writeFileSync(process.argv[2]||path.resolve(root,'../STILLWORLD-First-Light.html'),html);
console.log(Object.keys(files).length+' illustrations. '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB offline.');
