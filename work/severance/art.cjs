const sharp=require('sharp'),fs=require('fs');
(async()=>{
 const files={};
 for(const [file,keys] of Object.entries({frontline:'siege rescue shaft girl',engine:'foundry lever command heart',allclear:'ropes peace relay crane'})){
  const pic=sharp('art/'+file+'.png'),meta=await pic.metadata(),w=meta.width>>1,h=meta.height>>1;
  for(const [i,k] of keys.split(' ').entries()){
    files['war_'+k]=(await pic.clone().extract({left:i%2*w+3,top:(i>>1)*h+3,width:w-6,height:h-6}).resize(752,423).webp({quality:90}).toBuffer()).toString('base64')
  }
 }
 fs.writeFileSync('../../outputs/STILLWORLD-First-Light/severance-art.js','window.LoadSeverance=im=>Promise.all(Object.entries('+JSON.stringify(files)+').map(async([k,b])=>{const pic=new Image();pic.src="data:image/webp;base64,"+b;await pic.decode();im[k]=pic}));\n')
})()
