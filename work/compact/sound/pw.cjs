const pw=require('playwright');
const base=require('os').homedir()+'/Library/Caches/ms-playwright/';
const paths={chromium:'chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell',webkit:'webkit-2336/pw_run.sh',firefox:'firefox-1572/firefox/Nightly.app/Contents/MacOS/firefox'}
module.exports=async function(test){
for(const name in paths){
 let b;
 try{
  b=await pw[name].launch({executablePath:base+paths[name]}); const p=await b.newPage();
  p.on('pageerror',err=>console.error(name,err)); console.log(name,b.version()); await test(p,name);
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close()}
}
}
