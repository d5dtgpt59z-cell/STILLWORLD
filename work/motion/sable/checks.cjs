const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const {clips}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js'),src=await loadImage('sableMotion.png');
 const c=createCanvas(src.width,src.height).getContext('2d');c.drawImage(src,0,0);
 for(const [clip,{first,n}] of Object.entries(clips)){
 let debris=[],gaps=[],bottom=[];
 for(let i=0;i<n;i++){
 const idx=first+i,d=c.getImageData(idx%12*192,Math.floor(idx/12)*176,192,176).data;
 let max=0;
 for(const fg of [false,true]){
 const mark=new Uint8Array(192*176);
 for(let k=0;k<mark.length;k++){
 if(mark[k]||!!d[4*k+3]!==fg)continue;
 const st=[k];mark[k]=1;
 for(let m=0;m<st.length;m++){
 const p=st[m];if(fg)max=Math.max(max,Math.floor(p/192));
 for(const j of [p-1,p+1,p-193,p-192,p-191,p+191,p+192,p+193]){
     if(j<0||j>=mark.length||mark[j]||!!d[4*j+3]!==fg)continue;
     mark[j]=1;st.push(j)
 }
 }
 if(fg&&st.length<1000)debris.push([i,k%192-16,Math.floor(k/192)-24,st.length]);
 if(!fg&&st.length>5&&k>0)gaps.push([i,k%192-16,Math.floor(k/192)-24,st.length]);
 }
 }
 bottom.push(max-24)
 }
 if(debris.length||gaps.length||Math.min(...bottom)<133||Math.max(...bottom)>133)console.log(clip,JSON.stringify({debris,gaps,bottom}))
 }
})()
