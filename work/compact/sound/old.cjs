const pw=require('playwright');
const base=require('os').homedir()+'/Library/Caches/ms-playwright/';
const paths={webkit:'webkit-2272/pw_run.sh'}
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
