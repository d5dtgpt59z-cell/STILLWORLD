// node build-battles.cjs [output.html]  ·  offline, battle assets only
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const target=process.argv[2]||path.resolve(__dirname,'../STILLWORLD-Battle-Practice.html');
const index=read('index.html');
const assets=['bridge','mine','meadow','parasol','coffin','ray','slag','whistle','venn','sable','pip','vennMotion','sableMotion','pipMotion'];
for(const name of ['venn','sable','pip','bell'])for(let i=0;i<4;i++)assets.push(name+i);
const art={};
for(const key of assets){
  const data=fs.readFileSync(path.join(__dirname,'assets',key+'.png'));
  art[key]='data:image/png;base64,'+data.toString('base64');
}
const scripts=Array.from(index.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1])
  .filter(name=>name==='type.js'||name==='encounter.js'||(name.startsWith('combat/')&&name!=='combat/field.js'));
scripts.push('combat/practice.js');
// Keep the chapter's input, rendering and result logic. The shortcut skips
// field entry, so its results screen needs a different destination label.
function replace(code,from,to){
  if(!code.includes(from))throw Error('Battle practice needs an update for '+from);
  return code.replace(from,to);
}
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
    let code=read(name);
    if(name==='encounter.js'){
      code=replace(code,'if(road)startFight();else enterField();','startFight();');
      code=replace(code,'if(road)leaveRoad(true);else {cleared=true;enterField();api.save({cleared:true})}','leaveRoad(true)');
    }else if(name==='combat/hud.js'){
      code=replace(code,"'E   Continue'","'E   Next battle'");
      code=replace(code,"road?'Back to the road.':bridge?'Cross the bridge.':'Board the lift.'","'R   Fight again'");
      code=replace(code,"road?'Q   Leave the fight':'Q   Return to field'","'Q   Next battle'");
    }
    new Function(code); // Catch an incomplete edit before writing over a good build.
    return inline(code);
  }).join('')+'</body>\n</html>\n';
fs.writeFileSync(target,html);
console.log(path.basename(target),assets.length+' images, '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB');
