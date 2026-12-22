const sharp=require('sharp'),fs=require('node:fs');
(async()=>{for(const key of ['pilgrim','saltmead','rootBridge','soundingGallery','boughAfter','bayAfter']){
 const file=({boughAfter:'underbough',bayAfter:'lantern-bay'})[key];
 const img=file?'../../../outputs/STILLWORLD-Towns/screens/'+file+'-after.png':key+'.png';
 const q=sharp(img).resize(1672,941,{fit:'fill',kernel:'lanczos3'});
 await q.clone().png({palette:true,colours:256,dither:.5,compressionLevel:9}).toFile('../../../outputs/STILLWORLD-First-Light/assets/'+key+'.png');
 await q.clone().resize(836,470,{fit:'fill'}).png().toFile(key+'-half.png');
 if(file)fs.copyFileSync('../../../outputs/STILLWORLD-Towns/source/'+file+'-after.txt','../../../outputs/STILLWORLD-First-Light/sequel/art/'+key+'.txt');
}})()
