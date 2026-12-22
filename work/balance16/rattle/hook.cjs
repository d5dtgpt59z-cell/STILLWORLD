const orig=require.resolve(process.cwd()+'/combat/battle.js');
require(orig);require.cache[orig].exports=require('./tuned.js')
