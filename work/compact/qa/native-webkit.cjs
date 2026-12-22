const {webkit}=require('playwright'), {pathToFileURL}=require('url');
const fs=require('fs'), crypto=require('crypto'),path=require('path');
(async()=>{
 const source=path.resolve(process.argv[2]),out=path.join(__dirname,'output/playwright',path.basename(source,'.html'),'webkit-265/title.json');
 const b=await webkit.launch(),p=await b.newPage({viewport:{width:960,height:540}});
 const r={sha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),browser:'webkit',version:b.version(),revision:path.basename(path.dirname(webkit.executablePath())),errors:[]};
 p.on('pageerror',e=>r.errors.push(String(e)));
 p.on('console',msg=>{if(/error|warning/.test(msg.type())&&/unavailable|failed/i.test(msg.text()))r.errors.push(msg.text())});
 await p.route(/^https?:\/\//,route=>{r.errors.push('External request');return route.abort()});
 try{
  await p.goto(pathToFileURL(source).href);
  await p.waitForFunction(()=>window.sliceReady);
  r.menu=await p.evaluate(()=>sliceState().titleMenu);
  await p.keyboard.press('KeyS');
  await p.waitForFunction(()=>GameScore.state().playing==='title'&&GameScore.state().position>0);
  r.score=await p.evaluate(()=>GameScore.state());
  await p.keyboard.press('KeyW');await p.keyboard.press('KeyE');
  await p.waitForFunction(()=>sliceState().film?.voiced===true);
  r.film=await p.evaluate(()=>sliceState().film);
  await p.keyboard.press('KeyX');
  await p.keyboard.press('KeyH');
  await p.keyboard.press('KeyR');
  await p.waitForFunction(()=>sliceState().mode==='title'&&!sliceState().transition);
  await p.keyboard.press('Digit2');
  await p.waitForFunction(()=>sliceState().stage==='bough'&&!sliceState().transition);
  r.tiles=await p.evaluate(()=>StillTiles.stats());
 } catch(e){r.errors.push(String(e))}
 finally{await b.close()}
 r.passed=!r.errors.length;
 console.log(r);fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n')
})()
