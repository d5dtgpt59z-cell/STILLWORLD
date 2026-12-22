'use strict';
// node pack.cjs — build the transparent battle and field atlases, then re-read every
// sprite and confirm that the corresponding atlas rectangle is pixel-identical.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const source = path.join(__dirname, 'raw');
const target = path.join(__dirname, 'export');
const sheets = {
  west:['slag','whistle','parasol'],
  east:['coffin','conductor','ray'],
  vault:['warden','lacewing']
};
const airborne = new Set(['whistle','ray','lacewing']);
const battleCuts = {coffin:654,conductor:666,ray:640};
const names = {field:['idle','patrol','alert'],battle:['idle','windup','action','hurt']};
const stats={sprites:0,atlases:0,metadata:0,bytes:0};
const raw=(width,height)=>({raw:{width,height,channels:4}});
const tile=(data,w,h)=>sharp(data,raw(w,h));
const take=(src,W,left,top,w,h)=>{
  const dst=Buffer.alloc(w*h*4);
  for(let row=0;row<h;row++){
    const start=((row+top)*W+left)*4;
    src.copy(dst,row*w*4,start,start+w*4);
  }
  return dst;
};
function paste(dst,W,src,left,top,w,h){
  for(let row=0;row<h;row++)
    src.copy(dst,((row+top)*W+left)*4,row*w*4,(row+1)*w*4);
}
function trim(p,w,h,file) {
  // Convert faint, detached pixels to transparent. Keep purposeful disconnected highlights.
  const n=w*h;
  const visited=new Uint8Array(n), queue=new Int32Array(n);
  for(let i=0;i<n;i++){
    const a=p[4*i+3];
    p[4*i+3]=a<=58?0:a>=230?255:Math.round((a-58)*255/172);
  }
  let x0=w,y0=h,x1=-1,y1=-1;
  for(let i=0;i<n;i++){
    if(visited[i]||!p[4*i+3])continue;
    let head=0,tail=1,opacity=0;
    queue[0]=i;visited[i]=1;
    let left=w,top=h,right=-1,bottom=-1;
    while(head<tail) {
      const a=queue[head++],x=a%w,y=(a/w)|0;
      opacity+=p[a*4+3];
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
      for(let j=Math.max(0,y-1);j<=Math.min(h-1,y+1);j++)
        for(let k=Math.max(0,x-1);k<=Math.min(w-1,x+1);k++){
          const m=j*w+k;
          if(!visited[m]&&p[m*4+3]){queue[tail++]=m;visited[m]=1;}
        }
    }
    if(opacity<=8*255){
      for(let j=0;j<tail;j++)p[4*queue[j]+3]=0;
    }else{
      x0=Math.min(x0,left);x1=Math.max(x1,right);y0=Math.min(y0,top);y1=Math.max(y1,bottom);
    }
  }
  assert(x1>x0&&y1>y0,file+' blank input');
  if(x0===0||y0===0||x1===w-1||y1===h-1)console.warn('Inspect source boundary',file,{x0,x1,y0,y1,w,h});
  const width=x1-x0+1,height=y1-y0+1;
  return {w:width,h:height,data:take(p,w,x0,y0,width,height)};
}
async function cut(key,xx,yy) {
  const {data,info}=await sharp(path.join(source,key+'.png')).raw().toBuffer({resolveWithObject:true});
  assert.equal(info.channels,4);
  assert.equal(info.width,xx.at(-1)); assert.equal(info.height,yy.at(-1));
  const cells=[];
  for(let j=1;j<yy.length;j++)for(let i=1;i<xx.length;i++){
    const w=xx[i]-xx[i-1],h=yy[j]-yy[j-1];
    cells.push(trim(take(data,info.width,xx[i-1],yy[j-1],w,h),w,h,key+' #'+cells.length));
  }
  return cells;
}
async function saveImage(file,data,w,h){
  const result=await tile(data,w,h).png({compressionLevel:8}).toFile(file);
  stats.bytes+=result.size;
}
async function checkImage(file,w,h){
  const img=sharp(file);
  const m=await img.metadata();
  assert.equal(m.format,'png');assert.equal(m.hasAlpha,true);
  assert.equal(m.channels,4);assert.equal(m.width,w);assert.equal(m.height,h);
  return img.raw().toBuffer();
}
const proof=[];
async function write(id,kind,cells,row) {
  const field=kind==='field',fly=airborne.has(id);
  const size=field?128:320,cols=field?3:2,rows=field?1:2;
  const W=cols*size,H=rows*size,base=field?120:305;
  const pad=field?8:15;
  const scale=Math.min((size-2*pad)/Math.max(...cells.map(v=>v.w)),
     (fly?size-2*pad:base-pad)/Math.max(...cells.map(v=>v.h)));
  const atlas=Buffer.alloc(W*H*4),dir=path.join(target,id);
  const table={image:kind+'.png',width:W,height:H,cell:[size,size],columns:cols,rows,
    pivot:[size/2,fly?size/2:base],frames:[]};
  fs.mkdirSync(path.join(dir,kind),{recursive:true});
  assert.equal(cells.length,cols*rows);
  for(const [i,cell] of cells.entries()) {
    const name=names[kind][i],w=Math.round(scale*cell.w),h=Math.round(scale*cell.h);
    const left=Math.round((size-w)/2),top=fly?Math.round((size-h)/2):base-h;
    assert(Math.min(left,top,size-left-w,size-top-h)>=pad);
    const pixels=await tile(cell.data,cell.w,cell.h).resize(w,h,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
    for(let n=0;n<pixels.length;n+=4)if(!pixels[n+3])pixels.fill(0,n,n+3);
    const frame=Buffer.alloc(size*size*4);
    paste(frame,size,pixels,left,top,w,h);
    const x=i%cols*size,y=Math.floor(i/cols)*size;
    paste(atlas,W,frame,x,y,size,size);
    const file=kind+'/'+name+'.png';
    await saveImage(path.join(dir,file),frame,size,size);
    table.frames.push({name,file,x,y,w:size,h:size,art:{x:left,y:top,w,h}});
    const n=field?85:133;
    const preview=await tile(frame,size,size).resize(n,n).png().toBuffer();
    proof.push({input:preview,left:field?i*90+8:i*140+296,top:row*140+(field?27:3)});
  }
  const out=path.join(dir,kind+'.json');
  await saveImage(path.join(dir,table.image),atlas,W,H);
  fs.writeFileSync(out,JSON.stringify(table,null,2)+'\n');
  const info=JSON.parse(fs.readFileSync(out,'utf8'));stats.metadata++;
  assert.deepEqual(info,table);
  const published=await checkImage(path.join(dir,info.image),W,H);
  assert(published.equals(atlas));stats.atlases++;
  for(const f of info.frames) {
    const single=await checkImage(path.join(dir,f.file),size,size);
    assert(single.equals(take(published,W,f.x,f.y,f.w,f.h)),f.file+' atlas mismatch');
    let count=0,opaque=0,lowest=-1;
    for(let n=0;n<single.length;n+=4){
      if(!single[n+3])continue;
      const x=(n/4)%size,y=Math.floor(n/4/size);
      count++;opaque+=single[n+3]>245?1:0;
      assert(Math.min(x,size-x-1,y,size-y-1)>=pad);
      if(single[n+3]>=60)lowest=y;
    }
    assert(opaque>0&&count<size*size,id+' '+f.file+' invalid alpha');
    if(!fly&&base-lowest>3)console.warn('Check baseline',id,f.file,base,lowest);
    stats.sprites++;
  }
  console.log(id,kind,'pivot',table.pivot.join(','),'art',table.frames.map(f=>f.art.w+'x'+f.art.h).join(', '));
}
(async()=>{
  let r=0;
  for(const [name,ids] of Object.entries(sheets)){
    const cells=name==='vault'
      ?await cut('field-vault',[0,512,1024,1536],[0,480,1024])
      :await cut('field-'+name,[0,418,836,1254],[0,418,836,1254]);
    for(const [row,id] of ids.entries()){
      const battle=await cut(id,[0,battleCuts[id]??627,1254],[0,627,1254]);
      await write(id,'field',cells.slice(row*3,row*3+3),r);
      await write(id,'battle',battle,r++);
    }
  }
  const {width:w,height:h}=await sharp(path.join(source,'field-keeper.png')).metadata();
  const field=await cut('field-keeper',[0,Math.round(w/3),Math.round(2*w/3),w],[0,h]);
  // The original Bell Keeper poses are already individually cut with clean alpha.
  const poses=await Promise.all([0,1,2,3].map(async i=>{
    const {data,info}=await sharp(path.join(source,'bell'+i+'.png')).raw().toBuffer({resolveWithObject:true});
    assert.equal(info.channels,4);
    return {data,w:info.width,h:info.height};
  }));
  await write('keeper','field',field,r);
  await write('keeper','battle',poses,r++);
  assert.equal(stats.sprites,63);assert.equal(stats.atlases,18);assert.equal(stats.metadata,18);
  await sharp({create:{height:r*140,width:860,channels:4,background:'#27233d'}})
    .composite(proof).png().toFile(path.join(__dirname,'qa.png'));
  console.log('Verified',stats);
})().catch(e=>{console.error(e);process.exitCode=1});
