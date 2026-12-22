const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto'),sharp=require('sharp');
const ref=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js');
const checks={};
async function check(id,nx,ny,w,h,count=nx*ny){
 let all=new Set(),rows=[];
 const {data,info}=await sharp('assets/'+id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(info.width,nx*w);assert.equal(info.height,ny*h);
 for(let j=0;j<ny;j++){
   let seen=new Set(),bounds=[w,h,0,0];
   for(let i=0;i<nx&&j*nx+i<count;i++){
      const hash=crypto.createHash('sha256');
      let solid=0;
      for(let y=0;y<h;y++){
         const a=((j*h+y)*nx*w+i*w)*4;
         const b=data.subarray(a,a+w*4);hash.update(b);
         for(let x=0;x<w;x++)if(b[x*4+3]>70){
           solid++;bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
           bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
         }
      }
      assert(solid>240,id+' '+j+' '+i);
      const key=hash.digest('hex');seen.add(key);all.add(key)
   }
   rows.push({distinct:seen.size,bounds})
 }
 checks[id]={count,unique:all.size,rows};
 console.log(id,count,all.size);
 if(['landing','linnet'].includes(id))for(const row of rows){
   assert(row.distinct>12,id+' '+row.distinct);
   assert.equal(row.bounds[3],89);
 }
}
(async()=>{
 for (let hero of ['orrik','vesper']){
   await check(hero,4,2,160,144);
   await check(hero+'P',3,2,320,320);
   await check(hero+'Field',3,4,96,96);
   await check(hero+'Motion',12,12,192,176,ref.count);
   for(let i=0;i<4;i++)await check(hero+i,1,1,128,128)
 }
 await check('lacewing',2,2,320,320);
 await check('lacewingField',3,1,128,128);
 await check('landing',32,2,64,96);
 await check('linnet',32,1,64,96);
 fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(checks,null,2))
})()
