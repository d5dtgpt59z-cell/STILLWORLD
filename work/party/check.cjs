#!/usr/bin/env node
// Validate a packed STILLWORLD party tree, without changing any files.
// node check.cjs [path/to/source]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const {isDeepStrictEqual:eq} = require('node:util');
const root = path.resolve(process.argv[2] || path.join(__dirname,'source'));
const read = f => JSON.parse(fs.readFileSync(f,'utf8'));
const ids = ['venn','sable','morrow','pip','orrik','vesper','noll','hush'];
const directions = ['south','west','north','east'];
const frames = {
  portrait: ['neutral','joy','anger','fear','sorrow','surprise'],
  turnaround: ['front','profile','back'],
  field: directions.flatMap(d => ['stand','step-a','step-b'].map(s=>d+'-'+s)),
  battle: ['ready','guard','recoil','down','windup','signature','recover','victory']
};
const grid = {portrait:[3,320,320,320], turnaround:[3,512,704,692], field:[3,96,96,90], battle:[4,160,144,134]};
const kinds = Object.keys(grid);
const paths = {
  portrait:{},turnaround:{},
  field: Object.fromEntries(directions.map((d,i)=>[d,[3*i+1,3*i,3*i+2,3*i]])),
  battle:{skill:[0,4,5,6,0],guard:[0,1,0],hit:[0,2,0],fall:[0,2,3],win:[0,7]}
};
const totals={actors:0,atlases:0,frames:0,clips:0,identical:0,roundingOnly:0,roundingChannels:0,portraitBases:0};
const errors=[],warn=[], stats={};
const check=(test,desc)=>{if(!test)errors.push(desc)};
const sameSet=(x,y)=>eq([...x].sort(),[...y].sort());
async function decode(file,w,h) {
  const img=sharp(file);
  const meta=await img.metadata();
  if(meta.format!=='png'||meta.width!==w||meta.height!==h||!meta.hasAlpha||meta.depth!=='uchar')
    throw Error('Invalid PNG format, dimensions or alpha '+file+' ('+meta.width+'×'+meta.height+' '+meta.depth+', alpha '+meta.hasAlpha+')');
  return img.ensureAlpha().raw().toBuffer();
}
function verifyPixels(key,kind,f,base,src,sheet,W) {
  const {x,y,w,h,art}=f;
  let minX=w,minY=h,maxX=-1,maxY=-1,opaque=0,clear=0,bottom=-1;
  let mismatch=0, bad=0, maxError=0, edges=0,baseInk=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=(i+j*w)*4, a=src[p+3], q=(x+i+(y+j)*W)*4;
    for(let k=0;k<4;k++){
      const diff=Math.abs(src[p+k]-sheet[q+k]);
      if(diff){
        mismatch++;
        if(diff>1||k===3||a===255)bad++;
        maxError=Math.max(maxError,diff);
      }
    }
    if(!a){clear++;continue;}
    minX=Math.min(minX,i);minY=Math.min(minY,j);
    maxX=Math.max(maxX,i);maxY=Math.max(maxY,j);
    if(a>=128)bottom=j;
    if(a===255)opaque++;
    if(i===0||j===0||i===w-1||j===h-1&&kind!=='portrait')edges++;
    if(j===h-1&&kind==='portrait')baseInk++;
  }
  if(!mismatch)totals.identical++;
  else if(!bad){totals.roundingOnly++;totals.roundingChannels+=mismatch;}
  else errors.push(key+' differs from its atlas crop on '+mismatch+' channels, worst delta '+maxError);
  check(opaque>0&&clear>0,key+' missing opaque or transparent pixels');
  check(!edges,key+' touched a forbidden frame edge ('+edges+' pixels)');
  if(baseInk)totals.portraitBases++;
  check(minX>=art.x&&minY>=art.y&&maxX<art.x+art.w&&maxY<art.y+art.h,key+' pixels outside declared art rectangle');
  const gap=base-1-bottom;
  if(gap>3)warn.push(key+' visible art (alpha >=128) ends '+gap+' px above baseline');
  const s=stats[kind]??={minClearance:Infinity,maxBaselineGap:0};
  s.minClearance=Math.min(s.minClearance,minX,minY,w-1-maxX,kind==='portrait'?h:h-1-maxY);
  s.maxBaselineGap=Math.max(s.maxBaselineGap,gap);
}
async function validateSheet(dir,actor,kind,manifest){
  const key=actor.id+'/'+kind;
  const desc=actor.sheets[kind];
  check(eq(desc,{file:kind+'.json',image:kind+'.png'}),key+' broken actor sheet link');
  const meta=read(path.join(dir,kind+'.json'));
  const [cols,w,h,base]=grid[kind], rows=frames[kind].length/cols;
  const W=cols*w,H=rows*h;
  check(meta.width===W&&meta.height===H&&meta.columns===cols&&meta.rows===rows&&eq(meta.cell,[w,h]),key+' bad grid or cell dimensions');
  check(meta.image===kind+'.png',key+' broken image link');
  check(eq(meta.pivot,[w/2,base]),key+' incorrect pivot');
  check(eq(meta.frames.map(f=>f.name),frames[kind]),key+' incorrect frame names or order');
  check(eq(meta.clips,manifest.clips[kind])&&sameSet(Object.keys(meta.clips),Object.keys(paths[kind])),key+' clip registry mismatch');
  for(const [name,c] of Object.entries(meta.clips)){
    const id=key+'/'+name;
    check(eq(c.frames,paths[kind][name])&&c.frames.every(n=>Number.isInteger(n)&&n>=0&&n<meta.frames.length),id+' invalid frame sequence');
    check(c.ms.length===c.frames.length&&c.ms.every(n=>Number.isInteger(n)&&n>0),id+' invalid clip timing');
    check(c.loop===(kind==='field'),id+' invalid loop flag');
    totals.clips++;
  }
  const atlas=await decode(path.join(dir,kind+'.png'),W,H);
  totals.atlases++;
  const framesDir=path.join(dir,'frames',kind);
  check(sameSet(fs.readdirSync(framesDir).filter(s=>s.endsWith('.png')),frames[kind].map(n=>n+'.png')),key+' incorrect individual frame files');
  for(const [i,f] of meta.frames.entries()){
    const id=key+'/'+f.name;
    check(f.x===i%cols*w&&f.y===Math.floor(i/cols)*h&&f.w===w&&f.h===h,id+' rect outside regular grid');
    const a=f.art;
    check([a.x,a.y,a.w,a.h].every(Number.isInteger)&&a.w>0&&a.h>0&&a.x>=0&&a.y>=0&&a.x+a.w<=w&&a.y+a.h===base,id+' invalid art bounds or baseline');
    check(a.x<w/2&&a.x+a.w>w/2,id+' pivot outside horizontal art bounds');
    check(typeof f.flipSource==='boolean',id+' missing flip flag');
    const src=await decode(path.join(framesDir,frames[kind][i]+'.png'),w,h);
    totals.frames++;
    verifyPixels(id,kind,f,base,src,atlas,W);
  }
}
(async()=>{
  const manifest=read(path.join(root,'manifest.json'));
  check(manifest.name==='STILLWORLD'&&sameSet(manifest.actors.map(a=>a.id),ids),'bad manifest or roster');
  check(eq(manifest.grid,grid)&&eq(manifest.frames,frames),'manifest grid or labels differ');
  const parent=path.join(root,'actors');
  check(sameSet(fs.readdirSync(parent,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name),ids),'incorrect actor directories');
  for(const id of ids){
    const entry=manifest.actors.find(a=>a.id===id);
    const dir=path.join(parent,id);
    const actor=read(path.join(dir,'actor.json'));
    const {sheets,...props}=actor;
    check(eq(entry,{...props,file:'actors/'+id+'/actor.json'}),id+' actor and manifest disagree');
    check(sameSet(Object.keys(sheets),kinds),id+' sheet registry mismatch');
    check(actor.palette.length===16&&actor.palette.every(v=>/^#[0-9a-f]{6}$/i.test(v)),id+' invalid palette');
    check(sameSet(fs.readdirSync(dir).filter(p=>p.endsWith('.png')),kinds.map(k=>k+'.png')),id+' atlas files mismatch');
    for(const kind of kinds){
      try{await validateSheet(dir,actor,kind,manifest);}
      catch(e){errors.push(id+'/'+kind+': '+e.message);}
    }
    totals.actors++;
  }
  check(totals.actors===8&&totals.atlases===32&&totals.frames===232&&totals.clips===72,'incomplete set');
  check(totals.identical===232,'not all decoded RGBA frames exactly equal atlas crops');
  console.log(totals,stats);
  for(const w of warn)console.log('Review:',w);
  if(errors.length){for(const e of errors)console.error('FAIL:',e);process.exitCode=1;}
  else console.log('PASS: all files, dimensions, pivots, clips, crop comparisons and transparent borders. Busts dock to their lower edge by design.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
