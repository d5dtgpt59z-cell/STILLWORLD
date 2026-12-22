global.window=global;require(process.cwd()+'/assets.js');const path=require('path'),fs=require('fs'),vm=require('vm');
const code=process.cwd()+'/compact/cast.cjs',cast=require(code),regions=require(process.cwd()+'/compact/regions.cjs');
const fresh=vm.runInNewContext('(function(require,module,__dirname){'+fs.readFileSync(code,'utf8').replace('cast/bank','cast/fresh')+';return module.exports})',{process})(require,{},path.dirname(code));
const files=Object.fromEntries(Object.entries(ArtFiles).filter(([id])=>!regions[id]));
(async()=>{
 const a=await cast(files),b=await fresh(files),bad=[];
 for(const id of Object.keys(files))if(JSON.stringify(a[id])!==JSON.stringify(b[id]))bad.push(id);
 console.log('clean rebuild',Object.keys(files).length,'different',bad);
})()
