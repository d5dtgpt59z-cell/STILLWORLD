const fs=require('fs');
function adjust(file,f){fs.writeFileSync(file,f(fs.readFileSync(file,'utf8')))}
adjust('build-viewer.cjs',s=>s.replace("const data=f=>'data:image/webp;base64,'", "const data=f=>'data:image/'+f.split('.').pop()+';base64,'").replace("data('qa/'+id+'/'+kind+'.webp')","data('source/actors/'+id+'/'+kind+'.png')"));
adjust('view.html',s=>s.replace('<span id="res"></span>',`<span id="res"></span><button id="actual">1×</button><button id="save" title="Save this transparent PNG">↓ &nbsp;Frame</button><button id="sheet" title="Save this full sheet">↓ &nbsp;Sheet</button>`).replace('#folio{',`.celCaption button{border-bottom:1px solid #b08e63;font-size:17px;color:#ffcf83;height:32px}
.celCaption button:hover{color:#fff4d2;border-color:#fff4d2}
#actual{width:37px}
#folio{`).replace('.celCaption{justify-content:center;display:flex;gap:23px;', '.celCaption{justify-content:center;display:flex;gap:20px;').replace('#playbar{display:flex;', '#playbar.labels{gap:6px}#playbar.labels button{padding:0 13px}#playbar{display:flex;'));
adjust('viewer.js',s=>s.replace('phase=0,since=0,','phase=0,actual=false,').replace('function show(i){','function show(i){\n if(!animated()&&who===-1)Array.from($("#playbar").children).forEach((b,j)=>pressed(b,i===j));').replace("$('#mainCel').replaceChildren(image(a.id,sz,frame,true));",`$('#mainCel').replaceChildren(image(a.id,actual&&kind!=='turnaround'?grid[kind][2]:sz,frame,true));
 $('#actual').hidden=kind==='turnaround';
 $('#actual').textContent=actual?'Fit':'1×';
 $('#actual').title=actual?'Enlarge preview':'One source pixel per archive pixel';`).replace("$('#collection').hidden=has;$('#playbar').hidden=!has;","$('#collection').hidden=has||all;$('#playbar').hidden=!has&&!all;\n $('#playbar').classList.toggle('labels',!has);").replace("  refreshPlay();\n }\n if(start",`  refreshPlay();
 }else if(all){
  const p=$('#playbar');p.replaceChildren();
  frames[kind].forEach((name,i)=>button(capital(name),()=>setFrame(i),p));
 }
 if(start`).replace(" $('#logo').prepend",` const download=(name,url)=>{const a=document.createElement('a');a.href=url;a.download=name+'.png';document.body.append(a);a.click();a.remove()};
 $('#actual').onclick=()=>{actual=!actual;render()};
 $('#sheet').onclick=()=>{const id=actors[who].id;download(id+'-'+kind,images[id][kind])};
 $('#save').onclick=()=>{const id=actors[who].id;download(id+'-'+kind+'-'+frames[kind][frame],$('#mainCel canvas').toDataURL('image/png'))};
 $('#logo').prepend`));
