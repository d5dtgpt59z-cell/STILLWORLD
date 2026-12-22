const {banks,pages}=require('./test.json'),sharp=require('sharp'),z=require('zlib');
const data=s=>z.inflateSync(Buffer.from(s,'base64'));
(async()=>{for(const id of process.argv.slice(2)){
 const p=pages[id],d=data(p.map),bank=new Int8Array(data(banks[p.region])),buf=Buffer.alloc(p.cols*p.rows*192);
 const art=await sharp(Buffer.from(p.art.split(',')[1],'base64')).raw().toBuffer();
 let k=0,u=0;
 for(let i=0;i<p.cols*p.rows;i++){
   let a=d[k++]-1,s=24*((i/p.cols|0)*8*p.cols+i%p.cols),start=24*((u/128|0)*8*128+u%128);
   for(let y=0;y<8;y++)for(let x=0;x<8;x++)for(let c=0;c<3;c++){
      buf[s+y*p.cols*24+x*3+c]=a<0?art[start+y*128*24+x*3+c]:Math.max(0,Math.min(255,d[k+c]+bank[a*64+y*8+x]));
   }
   if(a<0)u++;else k+=3
 }
 await sharp(buf,{raw:{width:p.cols*8,height:p.rows*8,channels:3}}).png().toFile(__dirname+'/'+id+'.png')
}})()
