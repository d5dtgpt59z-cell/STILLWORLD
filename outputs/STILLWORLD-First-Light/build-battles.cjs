// node build-battles.cjs [output.html]  ·  offline, battle assets only
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const target=process.argv[2]||path.resolve(__dirname,'../STILLWORLD-Battle-Practice.html');
const index=read('index.html');
const assets=['pauseInk','pauseVenn','posterSable','pausePip','bridge','mine','meadow','parasol','coffin','ray','slag','whistle','venn','sable','pip','vennMotion','sableMotion','pipMotion'];
for(const name of ['venn','sable','pip','bell'])for(let i=0;i<4;i++)assets.push(name+i);
const art={};
for(const key of assets){
  const data=fs.readFileSync(path.join(__dirname,'assets',key+'.png'));
  art[key]='data:image/png;base64,'+data.toString('base64');
}
const scripts=Array.from(index.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1])
  .filter(name=>name.startsWith('audio/')||name==='pause/lettering.js'||name==='pause/sound.js'||name==='type.js'||name==='encounter.js'||(name.startsWith('combat/')&&name!=='combat/field.js'));
scripts.push('combat/practice.js');
// Practice passes its mode through the shared controller and result page.
function inline(code){
  return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>\n';
}
const html=index.slice(0,index.indexOf('<script'))
  .replace(/<title>.*?<\/title>/,'<title>STILLWORLD · Battle Practice | Magnusoft</title>')
  .replace(/<main aria-label="[^"]+">/,'<main aria-label="STILLWORLD, Battle Practice">')
  .replace(/id="loading">[^<]+/,'id="loading">S T I L L W O R L D')
  .replace(/^\.theater[^\n]+\n/gm,'')
  .replace(/id="controls">[^<]+/,'id="controls">WASD selects. E confirms. X goes back. K opens the party. 5 uses a learned team attack. B opens the field guide. H pauses and shows the controls. Use the bracket keys to switch battles. R restarts.')+
  inline('window.ArtFiles='+JSON.stringify(art)+';')+scripts.map(name=>{
    const code=name==='audio/bank.js'?require('./audio/pack.cjs')(true):read(name);
    new Function(code); // Catch an incomplete edit before writing over a good build.
    return inline(code);
  }).join('')+'</body>\n</html>\n';
fs.writeFileSync(target,html);
console.log(path.basename(target),assets.length+' images, '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB');
