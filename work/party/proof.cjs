const sharp=require('sharp'), fs=require('fs'), people=require('./roster.cjs');
(async()=>{
 for(const type of ['field','battle','portrait','turnaround']){
  const [w,h,cols]=({field:[288,384,4],battle:[640,288,2],portrait:[432,288,2],turnaround:[450,210,2]})[type];
  const list=[];
  for(let i=0;i<8;i++){
    const p=sharp('source/actors/'+people[i].id+'/'+type+'.png').resize(w,h,{fit:'contain',background:'#282533'});
    const input=await p.flatten({background:'#272636'}).png().toBuffer();
    list.push({input,left:i%cols*(w+2),top:Math.floor(i/cols)*(h+2)});
  }
  await sharp({create:{width:(w+2)*cols,height:(h+2)*(8/cols),channels:3,background:'#b4ac92'}}).composite(list).png().toFile('qa/test-'+type+'.png');
 }
})();
