// One file, no server or CDNs. Asset IDs and save keys match index.html.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const regions=require('./regions.cjs'),sound=require('./sound.cjs');
const sum=buf=>createHash('sha256').update(buf).digest('hex');
async function build(target){
 const scope={window:{}};
 vm.runInNewContext(read('assets.js'),scope);
 const files=scope.window.ArtFiles;
 for(const id of Object.keys(regions))if(!files[id])throw Error('Missing map '+id);
 const others=Object.fromEntries(Object.entries(files).filter(([id])=>!regions[id]));
 const {banks,pages,stats}=await require('./tiles.cjs')(files);
 const cast=await require('./cast.cjs')(others);
 const art={banks,pages,cast};
 const code='window.TilePack='+JSON.stringify(art)+';\n'+read('compact/world.js');
 const audio={'audio/bank.js':sound()};
 for(const file of ['theater/stems.js','cinema/voices.js'])audio[file]=sound.extra(file);
 const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   const js=file==='assets.js'?code:audio[file]??read(file);
   return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>'
 });
 if(html.includes('<script src=')||!html.includes('window.TilePack='))throw Error('Incomplete single-file build');
 const lengths=Object.fromEntries(Object.entries(art).map(([k,v])=>[k,Buffer.byteLength(JSON.stringify(v))]));
 lengths.audio=Object.values(audio).reduce((s,a)=>s+Buffer.byteLength(a),0);
 lengths.engine=Buffer.byteLength(html)-Object.values(lengths).reduce((a,b)=>a+b);
 const total=k=>Object.values(stats).reduce((s,f)=>s+f[k],0);
 const report={sha256:sum(html),size:Buffer.byteLength(html),lengths,maps:Object.keys(pages).length,
  banks:Object.keys(banks).length,other:Object.keys(cast).length,cells:total('unique')+total('shared'),
  terrain:total('shared'),multi:total('crossMap'),stats};
 const dir=path.resolve(root,'../../work/compact');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'size.json'),JSON.stringify(report,null,2)+'\n');
 const temp=target+'.'+process.pid+'.building';
 fs.writeFileSync(temp,html);fs.renameSync(temp,target);
 console.log(target,report.size,'bytes,',(report.size/1048576).toFixed(2),'MiB');
 console.log(report.sha256);
 console.log(lengths,report.maps,'tile maps,',report.other,'other images,',report.multi,'of',report.cells,'cells use cross-map tiles.')
}
module.exports=build;
if(require.main===module)build(process.argv[2]||path.resolve(root,'../../work/compact/candidate.html')).catch(err=>{console.error(err);process.exitCode=1});
