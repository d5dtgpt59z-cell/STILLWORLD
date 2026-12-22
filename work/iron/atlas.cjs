const sharp=require('sharp'),fs=require('fs');
const ids='bridge mine stoker warden tidebell chorus winch clerk governor postmaster leviathan briar diver conductor bailiff sentinel vow0 vow1 vow2 vow3 vow4 vow5 vow6 vow7 starIron ring_veil ring_pall ring_glass crownDeep tidePet emberPet watchLight archive archive2 archive3 iris'.split(' ');
(async()=>{
const files={},preview=[];
for(let j=0;j<6;j++){
 const {data,info:{width:w,height:h}}=await sharp('source'+j+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const owner=new Uint8Array(w*h),list=new Int32Array(w*h);
 const alpha=i=>data[i*4+3];
 for(let i=0;i<owner.length;i++){
   if(owner[i]||alpha(i)<32)continue;
   let n=1,x=0,y=0;list[0]=i;owner[i]=7;
   for(let k=0;k<n;k++){
     let l=list[k];x+=l%w;y+=Math.floor(l/w);
     for(let m of [l-1,l+1,l-w,l+w])if(!owner[m]&&alpha(m)>31){owner[m]=7;list[n++]=m}
   }
   const id=1+Math.floor(x/n*3/w)+3*Math.floor(y/n*2/h);
   for(let k=0;k<n;k++)owner[list[k]]=n<26?7:id;
   if(n>20000)console.log(j,id,n);
 }
 for(let p=0;p<6;p++){
   let left=w,right=0,top=h,bottom=0;
   const raw=Buffer.from(data)
   for(let i=0;i<owner.length;i++){
     if(owner[i]!==p+1){raw[4*i+3]=0;continue}
     let x=i%w,y=Math.floor(i/w);
     left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)
   }
   const key=ids[6*j+p];
   let image=sharp(raw,{raw:{width:w,height:h,channels:4}}).extract({left,top,width:right-left+1,height:bottom-top+1});
   let sprite=await image.resize(384,384,{fit:'inside'}).webp({quality:86}).toBuffer();
   files['iron_'+key]=sprite.toString('base64');
   preview.push({input:await sharp(sprite).resize(136,136,{fit:'contain',background:'#171327'}).png().toBuffer(),left:p*136,top:j*136})
 }
}
await sharp({create:{width:816,height:816,channels:3,background:'#171327'}}).composite(preview).png().toFile('qa/all.png');
fs.writeFileSync('files.json',JSON.stringify(files))
})()
