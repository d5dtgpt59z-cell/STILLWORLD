const sharp=require('sharp'),path=require('path'),fs=require('fs');
global.window=global;require(process.cwd()+'/assets.js');const regions=require(process.cwd()+'/compact/regions.cjs');
(async()=>{
 const stamps={},sources={},tiles=[],stats={};
 const rows=fs.readFileSync(path.join(__dirname,'props.txt'),'utf8').trim().split(/\n/);
 let largest=0;
 for(const row of rows){
  const [id,name,...data]=row.split(' '),key=id+'.'+name,[x,y,w,h]=data.map(Number),reg=regions[id];
  if(!reg||stamps[key]||!w||!h)throw Error(row);
  if(!sources[id]){
    const o=sharp(ArtFiles[id]),meta=await o.metadata(),s=meta.width<1000?8:12,cols=Math.ceil(meta.width/s),nr=Math.ceil(meta.height/s);
    sources[id]={cols,nr,img:await o.resize(cols*8,nr*8,{fit:'fill'}).raw().toBuffer()};
  }
  const {cols,nr,img}=sources[id];
  if(x<0||y<0||x+w>cols||y+h>nr)throw Error(row);
  const out=await sharp(img,{raw:{width:cols*8,height:nr*8,channels:3}}).extract({left:x*8,top:y*8,width:w*8,height:h*8}).resize(218,138,{fit:'contain',background:'#1b2638'}).png().toBuffer();
  const left=(tiles.length/2)%6*220,top=Math.floor(tiles.length/12)*160;
  tiles.push({input:out,left,top},{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="20"><text x="7" y="15" fill="white" font-family="monospace" font-size="12">'+key+'</text></svg>'),left,top:top+138});
  stamps[key]=[id,x,y,w,h];stats[reg]=(stats[reg]||0)+1;
 }
 let nm=0;while(tiles.length){
  let subset=tiles.splice(0,108).map(c=>({...c,top:c.top-nm*160*9}));
  await sharp({create:{width:1320,height:160*Math.ceil(subset.length/12),background:'#101820',channels:3}}).composite(subset).jpeg({quality:94}).toFile(path.join(__dirname,'prop'+(++nm)+'.jpg'));
 }
 console.log(stats,rows.length,Object.keys(sources).length);
 if(process.argv.includes('--write'))fs.writeFileSync('compact/stamps.json','{\n'+Object.entries(stamps).map(([k,v])=>'  '+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n}\n')
})();
