const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:"chrome",headless:true}), p=await b.newPage();
if(fs.existsSync('work/cape.js'))await p.addScriptTag({path:'work/cape.js'});
const {pic,details}=await p.evaluate(async url=>{
  const image=new Image();image.src=url;await image.decode();
  const s=document.createElement('canvas');s.width=82;s.height=84;
  const c=s.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(image,0,0,82,84);
  const frames=window.capeFrames?window.capeFrames(s):[s];
  const out=document.createElement('canvas'), ct=out.getContext('2d');
  const scale=frames.length===1?10:5;const n=Math.min(3,frames.length);
  out.width=n*82*scale;out.height=Math.ceil(frames.length/n)*84*scale;
  ct.fillStyle='#877892';ct.fillRect(0,0,out.width,out.height);ct.imageSmoothingEnabled=false;
  frames.forEach((frame,i)=>ct.drawImage(frame,(i%n)*82*scale,Math.floor(i/n)*84*scale,82*scale,84*scale));
  const a=c.getImageData(0,0,82,84).data;
  if(frames.length!==9||frames[0]!==s) throw Error('Original cel must remain unchanged');
  for(const frame of frames) {
    const b=frame.getContext('2d').getImageData(0,0,82,84).data;
    for(let i=0;i<a.length;i++) if(Math.abs(a[i]-b[i])>(i%4===3?0:1)) {
      const x=(i>>2)%82,y=Math.floor(i/(4*82));
      if(!(x<20 && y>=33 && y<=40 || x<13&&y>=39&&y<67 || x>=16&&x<24&&y>=63&&y<71))
        throw Error('Changed outside cape '+[x,y,i%4,a[i],b[i]]);
    }
  }
  let details=['    0123456789012345678901234567890123456789']; const cols={};
  for(let y=30;y<72;y++){
    let st=y+'  ';
    for(let x=0;x<40;x++){
      const [r,g,b,o]=a.slice((y*82+x)*4,(y*82+x+1)*4);
      const k=o<24?' ':o<140?'.':g>90?'Y':g>53?'A':r>214?'R':r>180?'r':r>146?'m':r>105?'d':r>75?'D':'#';
      if(!cols[k])cols[k]=[];
      cols[k].push([r,g,b,o]);st+=k;
    }
    details.push(st);
  }
  const avg=Object.entries(cols).map(([k,p])=>k+' '+p[0].map((v,i)=>Math.round(p.reduce((s,e)=>s+e[i],0)/p.length).toString(16).padStart(2,'0')).join(''));
  return {pic:out.toDataURL().split(',')[1],details:details.join('\n')+'\n'+avg.join('\n')};
},'data:image/webp;base64,'+fs.readFileSync('work/game/assets/venn-field.webp').toString('base64'));
console.log(details);fs.writeFileSync('work/cape-test.png',Buffer.from(pic,'base64')); await b.close()
})()
