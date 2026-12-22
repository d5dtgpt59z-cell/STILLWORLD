const sharp=require('sharp'),path=require('path');
const root=path.join(__dirname,'../../outputs/STILLWORLD-First-Light/theater/plates');
const cuts={'8a99':'captain galley engine sky','27c9':'field rail city vault','177b':'grotto ruins pit well','5246':'nest camp glove supper'};
(async()=>{
 for(const [id,keys] of Object.entries(cuts))for(const [i,k] of keys.split(' ').entries()){
  await sharp(__dirname+'/art/'+id+'.png').extract({left:(i%2)*836+4,top:i<2?4:475,width:828,height:461}).removeAlpha().png().toFile(root+'/lift-'+k+'.png')
 }
 await sharp(__dirname+'/art/props.png').png().toFile(root+'/lift-props.png')
})();
