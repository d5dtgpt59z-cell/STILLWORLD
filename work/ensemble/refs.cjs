const sharp=require("sharp");
(async()=>{for(let [f,n] of Object.entries({residents:6,keepers:4,merchants:4,linnet:1,landing:2})){
await sharp('backup/source/assets/'+f+'.png').extract({left:0,top:0,width:64,height:96*n}).resize(128,null,{kernel:'nearest'}).png().toFile(f+'.png')
}})()
