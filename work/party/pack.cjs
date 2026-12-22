const fs=require('fs'), path=require('path'),sharp=require('sharp'), {load}=require('./read.cjs');
const people=require('./roster.cjs');
const dir='source/actors';
const names={
 portrait:['neutral','joy','anger','fear','sorrow','surprise'],
 turnaround:['front','profile','back'],
 field:['south','west','north','east'].flatMap(d=>['stand','step-a','step-b'].map(s=>d+'-'+s)),
 battle:['ready','guard','recoil','down','windup','signature','recover','victory']
};
const timelines={
 portrait:{},turnaround:{},
 field:Object.fromEntries(['south','west','north','east'].map((d,i)=>[d,{frames:[3*i+1,3*i,3*i+2,3*i],ms:[150,100,150,100],loop:true}])),
 battle:{skill:{frames:[0,4,5,6,0],ms:[480,270,175,270,475],loop:false},guard:{frames:[0,1,0],ms:[450,740,420],loop:false},hit:{frames:[0,2,0],ms:[540,220,440],loop:false},fall:{frames:[0,2,3],ms:[500,210,1200],loop:false},win:{frames:[0,7],ms:[600,1200],loop:false}}
};
const grid={portrait:[3,320,320,320],turnaround:[3,512,704,692],field:[3,96,96,90],battle:[4,160,144,134]};
const clear=(w,h)=>sharp({create:{width:w,height:h,channels:4,background:'#00000000'}});
function write(dest,val){fs.writeFileSync(dest,JSON.stringify(val,null,2)+'\n')}
function clamp(x,min,max){return Math.max(min,Math.min(max,x))}
async function colors(buf) {
 const d=await sharp(buf).ensureAlpha().raw().toBuffer();
 const px=[];
 for(let j=0;j<d.length;j+=116)if(d[j+3]>196)px.push([d[j],d[j+1],d[j+2]]);
 const lum=c=>c[0]*.27+c[1]*.61+c[2]*.12;
 const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 px.sort((a,b)=>lum(a)-lum(b));
 let center=[px[4],px[px.length-4]];
 while(center.length<16){
   let diff=-1,next;
   for(const v of px){let m=Infinity;for(const c of center)m=Math.min(m,dist(v,c));if(m>diff){next=v;diff=m}}
   center.push(next);
 }
 for(let k=0;k<12;k++){
   let counts=center.map(()=>[0,0,0,0]);
   for(const v of px){
     let min=Infinity,t=0;for(let i=0;i<16;i++){let d=dist(v,center[i]);if(d<min){min=d;t=i}}
     for(let i=0;i<3;i++)counts[t][i]+=v[i];counts[t][3]++;
   }
   center=counts.map((r,i)=>r[3]?r.slice(0,3).map(v=>Math.round(v/r[3])):center[i]);
 }
 const rgb=center.sort((a,b)=>lum(a)-lum(b));
 return rgb.map(c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join(''));
}
async function register(buf) {
 const {data:d,info:{width:w,height:h}}=await sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let sum=0,mass=0;
 for(let y=Math.floor(h*.26);y<Math.floor(h*.54);y++)for(let x=0;x<w;x++){
   const alpha=d[(y*w+x)*4+3];sum+=x*alpha;mass+=alpha;
 }
 return mass?sum/mass:w/2;
}
async function atlas(who,kind,cells) {
 const id=who.id, target=dir+'/'+id;
 const [cols,w,h,base]=grid[kind], rows=Math.ceil(cells.length/cols);
 const W=cols*w,H=rows*h;
 let scale=1;
 if(kind==='portrait')scale=Math.min((w-6)/Math.max(...cells.map(i=>i.w)),(h-5)/Math.max(...cells.map(i=>i.h)));
 if(kind==='turnaround')scale=Math.min((w-16)/Math.max(...cells.map(i=>i.w)),(base-10)/Math.max(...cells.map(i=>i.h)));
 if(kind==='battle'){
   const dh={pip:84,noll:82,orrik:101,venn:108,morrow:116,sable:99,hush:115,vesper:116}[id];
   scale=Math.min(dh/cells[0].h,(w-8)/Math.max(...cells.map(i=>i.w)),(base-4)/Math.max(...cells.map(i=>i.h)));
 }
 const rgba=Buffer.alloc(W*H*4),frames=[];
 const fdir=target+'/frames/'+kind;
 fs.mkdirSync(fdir,{recursive:true});
 for(let i=0;i<cells.length;i++){
   const cell=cells[i];
   if(kind==='field'){
     const height=who.height-(i%3===0?0:1);
     scale=Math.min(height/cell.h,(w-6)/cell.w);
     if(id==='noll')scale=Math.min(55/357,scale*1.09);
   }
   let rw=Math.round(cell.w*scale),rh=Math.round(cell.h*scale);
   let crop=sharp(cell.buf);
   if(cell.mirror)crop.flop();
   const thumb=await crop.resize(rw,rh,{fit:'fill',kernel:'lanczos3'}).png().toBuffer();
   const pivot=kind==='field'?await register(thumb):rw*.5;
   let left=clamp(Math.round(w/2-pivot),2,w-2-rw),top=base-rh;
   if(kind==='battle') {
     // Keep weight over the feet as the effect extends to screen left.
     let offsets={venn:[7,13,-6,0,10,5,0,0],sable:[7,9,-11,0,5,13,5,2],pip:[5,5,0,0,3,15,7,0],morrow:[0,0,0,0,4,0,13,0],hush:[0,0,0,0,6,-7,-3,0],vesper:[5,0,0,0,0,14,5,0],noll:[0,0,-5,0,0,11,8,0]};
     left=clamp(left+(offsets[id]?.[i]||0),2,w-2-rw);
   }
   if(top<0||left<0||top+rh>h||left+rw>w)throw new Error('bad frame '+[id,kind,i]);
   const x=(i%cols)*w,y=Math.floor(i/cols)*h;
   const name=names[kind][i];
   const pic=await clear(w,h).composite([{input:thumb,left,top}]).png().toBuffer();
   fs.writeFileSync(fdir+'/'+name+'.png',pic);
   const pixels=await sharp(pic).raw().toBuffer();
   for(let row=0;row<h;row++)pixels.copy(rgba,4*((y+row)*W+x),4*row*w,4*(row+1)*w);
   frames.push({name,x,y,w,h,art:{x:left,y:top,w:rw,h:rh},flipSource:!!cell.mirror});
 }
 const sheet=await sharp(rgba,{raw:{width:W,height:H,channels:4}}).png({compressionLevel:7}).toBuffer();
 fs.writeFileSync(target+'/'+kind+'.png',sheet);
 const data={image:kind+'.png',width:W,height:H,cell:[w,h],columns:cols,rows,pivot:[w/2,base],frames,clips:timelines[kind]};
 write(target+'/'+kind+'.json',data);
 if(kind==='portrait'){
   who.palette=await colors(sheet);
   fs.writeFileSync(target+'/palette.gpl',['GIMP Palette','Name: STILLWORLD · '+who.name,'Columns: 8','#',...who.palette.map(c=>c.slice(1).match(/../g).map(z=>parseInt(z,16).toString().padStart(3)).join(' ')+'  '+c)].join('\n')+'\n');
 }
 fs.mkdirSync('qa/'+id,{recursive:true});
 return data;
}
(async()=>{
 const human=(await load('raw/contact.png','contact')).cells;
 let appendix=[];
 for (let i=0;i<people.length;i++) {
   const who=people[i],id=who.id;
   const target=dir+'/'+id;fs.mkdirSync(target,{recursive:true});
   const tables={};let info={};
   for(const [mode,kind] of [['faces','portrait'],['model','turnaround'],['walk','field'],['battle','battle']]){
     const src='raw/'+id+'/'+mode+'.png';
     const orig=await load(src,mode);
     if(Math.max(0,...orig.ycost,...orig.costs.flat())>6)console.warn('CHECK',src,orig.ys,orig.ycost,orig.cuts,orig.costs);
     let cells=orig.cells;
     if(kind==='field'){
       if(i<2)for(let j=0;j<3;j++)cells[j*3+2]=human[i*3+j];
       if(id==='pip'||id==='venn')cells[8]={...cells[8],mirror:true};
       const r=[1,0,2,4,3,5,7,6,8,4,3,5];
       cells=r.map((n,j)=>({...cells[n],mirror:j>=9?id!=='venn':j>=3&&j<6?id==='venn':cells[n].mirror}));
     }
     if(kind==='turnaround')who.profile=['venn','morrow','orrik','vesper'].includes(id)?'right':'left';
     const sheet=await atlas(who,kind,cells);tables[kind]=sheet;
     info[kind]={file:kind+'.json',image:kind+'.png'};
     appendix.push([id,kind,orig.W,orig.H,orig.ys,orig.cuts]);
   }
   write(target+'/actor.json',{...who,sheets:info});
   console.log(id,'OK',who.palette[12]);
 }
 fs.writeFileSync('qa/cuts.json',JSON.stringify(appendix));
 write('source/manifest.json',{name:'STILLWORLD',version:1,actors:people.map(c=>({...c,file:'actors/'+c.id+'/actor.json'})),grid,frames:names,clips:timelines});
})();
