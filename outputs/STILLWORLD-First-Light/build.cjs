// The normal release is compact. The original inline packer is retained
// separately for reviewing uncompressed masters in a browser.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=p=>fs.readFileSync(path.join(root,p),'utf8');
const files={};
for(const dir of ['assets','ridge/assets']){
 for(const name of fs.readdirSync(path.join(root,dir)).sort()){
   if(!/\.(png|webp)$/.test(name))continue;
   const key=(dir==='assets'?'':'road_')+name.split('.')[0];
   if(files[key])throw Error('Duplicate art key '+key);
   files[key]=dir+'/'+name
 }
}
Object.assign(files,require('./theater/pack.cjs')());
fs.writeFileSync(path.join(root,'assets.js'),'window.ArtFiles='+JSON.stringify(files,null,1)+';\n');
if(process.argv.includes('--manifest'))process.exit(0);
fs.writeFileSync(path.join(root,'audio/bank.js'),require('./audio/pack.cjs')());
const originals=process.argv.includes('--masters');
const target=process.argv.slice(2).find(a=>!a.startsWith('--'))||
  path.resolve(root,originals?'../../work/compact/master-review.html':'../STILLWORLD-First-Light.html');
if(!originals){
  require('./compact/package.cjs')(target).catch(error=>{console.error(error);process.exitCode=1});
  return
}
fs.mkdirSync(path.dirname(target),{recursive:true});
const fd=fs.openSync(target+'.building','w'),html=read('index.html');
let end=0;
const write=s=>fs.writeFileSync(fd,s);
for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
 write(html.slice(end,m.index));end=m.index+m[0].length;
 if(m[1]==='assets.js'){
   write('<script>window.ArtFiles={};</script>\n');
   for(const [id,url] of Object.entries(files)){
     const mime=path.extname(url).slice(1);
     write('<script>ArtFiles['+JSON.stringify(id)+']="data:image/'+mime+';base64,'+
       fs.readFileSync(path.join(root,url)).toString('base64')+'";</script>\n')
   }
 }else write('<script>\n'+read(m[1]).replace(/<\/script/gi,'<\\/script')+'\n</script>')
}
write(html.slice(end));fs.closeSync(fd);
fs.renameSync(target+'.building',target);
console.log(Object.keys(files).length+' illustrations. '+(fs.statSync(target).size/1048576).toFixed(1)+' MiB offline.');
