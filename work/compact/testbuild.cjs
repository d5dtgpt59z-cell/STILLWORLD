const path=require('node:path'),root=path.resolve(__dirname,'../../outputs/STILLWORLD-First-Light');
global.window=global;require(root+'/assets.js');
const arg=process.argv.slice(2),regions=require(root+'/compact/regions.cjs');
const files=Object.fromEntries(Object.entries(ArtFiles).filter(([k])=>!arg.length||arg.includes(regions[k])));
require(root+'/compact/tiles.cjs')(files,(name,rows)=>{
 const sum=k=>rows.reduce((s,t)=>s+t[k],0);
 console.log(name,'cells',sum('unique')+sum('shared'),'reuse',Math.round(100*sum('crossMap')/(sum('unique')+sum('shared'))),'size',Math.round(sum('bytes')/1024),'KiB');
}).then(({banks,pages,stats})=>{
 require('fs').writeFileSync(__dirname+'/test.json',JSON.stringify({banks,pages,stats}));
 console.table(stats)
})
