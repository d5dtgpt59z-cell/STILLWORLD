from pathlib import Path
f=Path('world/land.js')
s=f.read_text().replace('[237,439]','[251,412]')
s=s.replace('poly([230,426,244,419,251,433,261,460,222,461],false);',"""// The packet pier runs east from the market. Cut a real inlet into
   // the south coast, leaving room for boats to sail past its breakwater.
   poly([200,444,226,410,240,399,248,385,256,386,268,399,281,384,286,418,267,447],false);
   // Long inlets, alpine tarns and river mouths interrupt the larger plains.
   poly([2,302,44,313,65,290,80,293,64,308,73,317,56,321,46,341,26,342,19,323,3,321],false);
   poly([72,378,88,363,110,361,122,371,106,380,87,374],false);
   poly([154,85,174,64,213,58,220,71,201,91,183,83,159,97],false);
   poly([748,300,704,303,681,314,695,329,730,324,739,312,783,332,809,306],false);
   poly([583,191,604,171,597,144,615,149,628,190,617,181,598,208,586,206],false);
   poly([679,11,652,59,634,38,612,42,601,18],false);
   poly([533,359,537,383,561,379,556,357],false);
   poly([341,410,377,395,367,407,340,436,312,435],false);""")
f.write_text(s)
f=Path('world/survey.js')
s=f.read_text().replace('ground[k]=dry\n','''ground[k]=dry;
   // Rillport is built against the edge of the channel, not inland. Its
   // quay starts at the last strip of stone beneath the market buildings.
   if(x>=211&&x<241&&y>=389&&y<401)ground[k]=1;
   if(x>=241&&x<258&&y>=394&&y<422||x>=229&&x<244&&y>=402&&y<422)ground[k]=0
''')
s=s.replace("if(y<59+12", """if(x<178&&x>0&&y>243&&r>-.77&&sign()>.11)rock[k]=1;
   else if(y<59+12""")
s=s.replace(' for(const q of pts)for(let j=-3;',""" // Fill the dry inside corner where a path steps one cell diagonally.
 for(let k=w;k<size-w;k++)if(road[k])for(const dx of [-1,1]){
   if(!road[k+w+dx]||road[k+dx]||road[k+w])continue;
   const t=ground[k+dx]?k+dx:k+w;
   if(ground[t]){road[t]=1;rock[t]=0}
 }
 for(const q of pts)for(let j=-3;""")
s=s.replace(' const shore=new Map();',""" // The distance to land sets the colour of the shoals. Interpolate these
 // samples between tile centres so no block boundary survives at the reef.
 const depth=Float32Array.from(ground,d=>d?0:7);
 for(let k=w+1;k<size-w-1;k++)depth[k]=min(depth[k],1+depth[k-1],1+depth[k-w],1.4+depth[k-w-1],1.4+depth[k-w+1]);
 for(let k=size-w-2;k>w;k--)depth[k]=min(depth[k],1+depth[k+1],1+depth[k+w],1.4+depth[k+w-1],1.4+depth[k+w+1]);
 const foam=colors(broken?['2c305d 383c69 4c5482 7384a1','20294e 2a315b 393e6b 53608b']:
    ['185181 1c638e 29749a 569ab5','134379 165183 20628e 4486ab']);
 const bands=[sea[1],...foam,sea[0]];
 const surf=stamps[6].map(tile=>Uint8Array.from(tile,n=>min(3,sea[1].findIndex(v=>(v>>>0)===n))));
 const shore=new Map();""")
s=s.replace('   const near=bits||ground[k+2]||ground[k-2]||ground[k+2*w]||ground[k-2*w];\n   const wet=stamps[near?6:5][a],grass=stamps[material[k]][a];',"""   const wet=stamps[5][a],grass=stamps[material[k]][a];
   const waves=surf[a],shallow=depth[k]<5;
   const m=material[k],blend=bits&&(material[k+1]!==m||material[k-1]!==m||material[k+w]!==m||material[k-w]!==m);
   const lip=[0,sea[1][3],edge[5],edge[4],edge[3],edge[2],edge[1],edge[0],edge[1]];""")
s=s.replace('       buf[pos]=s===9?grass[n]:s>0?[0,sea[1][3],edge[5],edge[4],edge[3],edge[2],edge[1],edge[0],edge[1]][s]:wet[n];',"""       if(s===9){
         let pigment=grass[n];
         if(blend){
           const u=x+((seeds[k]>>>(y&15))&7)-3,v=y+((seeds[k]>>>(x&15))&7)-3;
           const t=k+(u<0?-1:u>15?1:0)+(v<0?-w:v>15?w:0);
           if(ground[t]&&material[t]!==m)pigment=stamps[material[t]][a][n]
         }
         buf[pos]=pigment
       }else if(s)buf[pos]=lip[s];
       else if(shallow){
         const i=abs(x-7.5)/16,j=abs(y-7.5)/16,u=x<8?-1:1,v=y<8?-w:w;
         const d=(depth[k]*(1-i)+depth[k+u]*i)*(1-j)+(depth[k+v]*(1-i)+depth[k+v+u]*i)*j;
         const grain=((pos*13+(pos>>>12)*5)&7)*.018;
         buf[pos]=bands[d<1.4+grain?0:d<2.34+grain?1:d<3.6+grain?2:3][waves[n]]
       }else buf[pos]=wet[n];""")
s=s.replace(' for(const q of pts)q.icon=marks(q.id);',""" // Rillport's pilings, fish crates and flag lean out over open water.
 const block=(x,y,w,h,k)=>{c.fillStyle='#'+k;c.fillRect((237+X)*4+x,(397+Y)*4+y,w,h)};
 block(-27,5,90,12,'263249');block(-27,4,90,9,'81604b');
 block(48,7,17,49,'254157');block(48,7,15,46,'774a36');
 for(let n=-24;n<61;n+=4){
   block(n,4,3,8,n%12?'c58950':'e3aa64');block(n,4,3,1,'f4cf85')
 }
 for(let n=12;n<=50;n+=4){
   block(48,n,15,3,n%12?'d69a59':'b77b46');block(49,n,12,1,'f4c77d')
 }
 for(let n=0;n<4;n++)for(const u of [46,61]){
   const v=5+n*14;block(u,v,4,8,'392935');block(u,v,3,5,'97503b');block(u,v,3,2,'ffdb8a')
 }
 for(const [u,v] of [[24,2],[32,0],[28,-4]]){
   block(u,v,8,8,'54303a');block(u+1,v,6,6,'ac6940');block(u+1,v,6,2,'ffcd79');block(u+2,v,1,6,'de9753')
 }
 block(46,-19,2,25,'2d2032');block(46,-19,1,23,'ffe990');
 block(47,-18,12,6,'b62837');block(47,-18,12,1,'ff8145');block(49,-17,3,3,'fdd479');
 for(const q of pts)q.icon=marks(q.id);""")
f.write_text(s)
f=Path('scenes.js')
s=f.read_text().replace("if(needsBrief()&&(p==='pip'||p==='lighthouse')){","if(needsBrief()&&p==='lighthouse')return api.localLine('Venn','Pip can read the stamp on this ticket. He’s at the sorting shed.');\n     if(needsBrief()&&p==='pip'){").replace("id==='lighthouse'&&needsBrief()?'Show Pip the ticket':","id==='pip'&&needsBrief()?'Show Pip the ticket':")
f.write_text(s)
