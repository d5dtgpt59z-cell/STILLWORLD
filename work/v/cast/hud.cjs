const sharp=require('sharp');
(async()=>{
 for(const name of ['hush','noll'])for(const [index,cell] of [0,4,1,2].entries()){
   await sharp('assets/'+name+'P.png').extract({left:320*(cell%3),top:320*Math.floor(cell/3),width:320,height:320}).resize(128,128).png().toFile('assets/'+name+index+'.png')
 }
})()
