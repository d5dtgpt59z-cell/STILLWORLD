// Run "node build.cjs" in this directory. Only Node's standard library is used.
const fs = require('node:fs'), path = require('node:path');
function read(name) { return fs.readFileSync(path.join(__dirname,name),'utf8'); }
let manifest = {};
for (let f of fs.readdirSync(path.join(__dirname,'assets'))) {
  if(!f.endsWith('.png')) continue;
  manifest[f.slice(0,-4)] = 'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
}
const html=read('index.html').replace(/<script src="([^."]+\.js)"><\/script>/g, (_,name)=>{
  const source = name==='assets.js' ? 'window.Illustrations='+JSON.stringify(manifest)+';' : read(name);
  return '<script>\n'+source+'\n</script>';
});
fs.writeFileSync(process.argv[2] || path.join(__dirname,'..','STILLWORLD-Battle-System.html'), html);
