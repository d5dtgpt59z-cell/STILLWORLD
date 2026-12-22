const sharp=require("sharp");
(async()=>{
 const pic=await sharp("assets/hush.png").extract({left:160,top:144,width:160,height:144}).raw().toBuffer();
 let rows=[];
 for(let y=33;y<100;y++){
   let row='';
   for(let x=62;x<141;x++){
     const [r,g,b,a]=pic.subarray((y*160+x)*4,(y*160+x+1)*4);
     row+=a<33?' ':b-g>8&&g-r>4&&b>62||b>=150&&b-r>=35?'#':r>b+40?'+':'.'
   }
   if(y%10===3)rows.push('     '+Array(9).fill(0).map((_,i)=>String(60+i*10).padEnd(10)).join(''));
   rows.push(y+'     '+row)
 }
 console.log(rows.join('\n'))
})()
