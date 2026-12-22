// Portable, file:// screening room. Exports can read the native pixels
// without asking the browser to weaken its local file access policy.
const fs=require('node:fs'),path=require('node:path'),pack=require('./pack.cjs');
const art=pack(),read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const data=Object.fromEntries(Object.entries(art).map(([k,v])=>[k,
  'data:image/'+path.extname(v).slice(1)+';base64,'+fs.readFileSync(path.resolve(__dirname,'..',v)).toString('base64')]));
const html=read('stage.html').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
 const code=name==='catalog.js'?'window.TheaterArt='+JSON.stringify(data)+';':read(name);
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>'
});
fs.writeFileSync(process.argv[2]||path.resolve(__dirname,'../../STILLWORLD-Theater.html'),html);
