// Lantern Bay residents. Run with node animation/residents.cjs to rebuild.
// Retain the native boot contacts from the walk cycle. The market porter
// and orchard seller have different dress, headwear and arm poses.
const fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const asset=name=>path.resolve(__dirname,'../assets/'+name+'.png');
const pose=[0,16,18,20,21,23,25,27,29,30,32,34,35,37,39,41,43];
async function build(){
 const [v,s,work]=await Promise.all(['vennField','sableField','works'].map(name=>loadImage(asset(name))));
 const sheet=createCanvas(64*pose.length,96*6),out=sheet.getContext('2d');
 const cell=createCanvas(96,96),c=cell.getContext('2d');c.imageSmoothingEnabled=false;
 const ink='#20132a';
 function line(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function cap(cx,y,side,back){
   // Oiled sou'wester. The long brim faces into the wind.
   const br=side?cx-4:cx;
   const ochre=[ink,'#783c2e','#bb6728','#d98d34','#ecad3c','#ffdc72'];
   for(let i=0;i<17;i++){
     const w=[8,10,12,13,14,14,15,15,15,15,16,16,18,19,20,20,19][i];
     const x=i>11?br:cx;
     line(x-w,y+i,w*2,1,ink);
     if(!i||i===16)continue;
     line(x-w+1,y+i,2*w-2,1,ochre[1]);
     line(x-w+3,y+i,w+7,1,ochre[2]);
     line(x-w+5,y+i,w-1,1,ochre[3]);
     line(x-w+6,y+i,w-7,1,ochre[4]);
     if(i<3||i===13)line(x-w+6,y+i,w-7,1,ochre[5]);
   }
   line(cx-15,y+9,30,3,ink);line(cx-14,y+9,24,2,'#394963');
   line(cx-14,y+9,10,1,'#658482');line(cx-9,y+9,4,2,'#a0b3a5');
   line(cx+4,y+2,1,6,'#8f502d');line(cx+3,y+2,1,6,'#f7bc50');
   line(cx-9,y+2,1,6,'#bf7836');
   line(cx+7,y+8,4,3,ink);line(cx+8,y+8,2,3,'#d99743');line(cx+7,y+8,1,1,'#ffe8a7');
   line(br-15,y+16,16,1,'#9b6336');line(br-12,y+16,8,1,'#f5b84e');
   if(back)return;
   // Grey sideburns and sea-salt beard.
   const center=side?cx-8:cx;
   for(let n=0;n<10;n++){
     const w=[6,8,9,9,8,8,6,4,4,2][n],px=center-w-1;
     line(px,y+21+n,w*2+1,1,ink);
     line(px+1,y+21+n,w*2-1,1,'#575266');
     line(px+2,y+21+n,w+1,1,'#95899a');
     if(n<6)line(px+3,y+21+n,w-1,1,'#cdc7b1');
   }
   line(center-4,y+22,7,2,'#54415a');
   line(center-3,y+21,4,2,'#b16748');
   line(center-3,y+21,3,1,'#edaa77');
   line(center-4,y+25,1,3,'#625977');
   line(center,y+26,1,2,'#615766');
   line(center-3,y+24,3,1,'#f9edce')
 }
 function kerchief(cx,y,side,back){
   for(let i=0;i<13;i++){
     const w=[7,10,12,13,14,15,16,16,17,17,17,17,16][i];
     const l=cx-w+(side?1:0);
     line(l,y+i,w*2,1,ink);
     if(i===0||i===12)continue;
     line(l+1,y+i,2*w-2,1,'#795671');
     line(l+1,y+i,w+9,1,'#b98990');
     line(l+2,y+i,w+2,1,'#eecbae');
     line(l+3,y+i,w-8,1,'#fff6d6');
     if(i===9){line(l+2,y+i,2*w-6,1,'#965366');line(l+6,y+i,w-5,1,'#e59f8e')}
   }
   line(cx+5,y+1,1,2,'#be8687');line(cx+7,y+3,1,5,'#a16971');
   line(cx-9,y+4,1,4,'#d6978c');line(cx-10,y+7,1,2,'#fde6bb');
   line(cx-9,y+10,4,1,'#ffefbb');line(cx+4,y+11,4,1,'#fcb590');
   if(side||back){
     const x=cx+(side?15:0);
     line(x-4,y+9,8,6,ink);line(x-3,y+10,6,4,'#ce8891');line(x-2,y+10,3,2,'#fff4ba');
     for(let i=0;i<13;i++){const a=x+Math.round(3*Math.sin(i*.23));line(a-2,y+15+i,5,1,ink);line(a-1,y+15+i,3,1,i%5===1?'#fddfc9':'#c67f87')}
   }
 }
 function basket(x,y){
   // Apple basket from the painted mill square.
   c.save();c.beginPath();c.moveTo(x,y+6);
   for(const [a,b] of [[3,3],[5,4],[8,1],[10,1],[11,2],[14,2],[16,4],[19,4],[21,6],[22,9],[20,18],[17,20],[7,20],[2,18],[0,12]])c.lineTo(x+a,y+b);
   c.closePath();c.strokeStyle=ink;c.lineWidth=2;c.stroke();c.clip();
   c.drawImage(work,1422,749,59,61,x,y,22,22);c.restore();
   line(x+4,y+16,6,3,'#392033');line(x+5,y+15,4,3,'#be7553');line(x+5,y+15,3,1,'#ffc785')
 }
 for(let n=0;n<2;n++)for(let dir=0;dir<3;dir++)for(const [k,f] of pose.entries()){
   const side=dir===1,back=dir===2,x0=side?45:48;
   const bob=k===0?0:Math.round(Math.cos((k+1)*Math.PI/4));
   c.clearRect(0,0,96,96);
   const sx=f%16*96,sy=(dir*5+Math.floor(f/16))*96;
   c.save();c.beginPath();c.moveTo(23,68);c.lineTo(side?57:60,68);c.lineTo(side?68:59,81);c.lineTo(side?71:60,95);c.lineTo(23,95);c.clip();
   c.drawImage(v,sx+23,sy+68,48,25,23,68,48,25);c.restore();
   // Replace all cloth above the boots.
   if(n)c.drawImage(s,0,dir*96,96,71,0,bob+1,96,71);
   else c.drawImage(v,0,dir*480,96,71,0,bob,96,71);
   const pix=c.getImageData(0,0,96,96),data=pix.data;
   for(let i=0;i<data.length;i+=4){
     const y=Math.floor(i/384),x=i/4%96;
     if(!data[i+3])continue;
     const r=data[i],g=data[i+1],b=data[i+2];
     if(y>70){
       // Keep only the boots and trouser knees of the original walk.
       if((!side && Math.abs(x-48)>10)||(side&&x>=53&&y<81&&r>g*2.76))data[i+3]=0;
       continue
     }
     if(n){
       if(b>r*1.08&&g>r*1.05&&y>38){data[i]=b*1.23;data[i+1]=g*.67;data[i+2]=b*1.16}
       else if(y<36&&(x<40||x>52||y<26)){data[i]=r*.54;data[i+1]=g*.65;data[i+2]=b*1.3}
     }else if(y>=68&&Math.abs(x-48)>11&&r>g*2.76){
       data[i]=12;data[i+1]=40;data[i+2]=41
     }else if(y<34&&r<1.3*b&&b>40){
       data[i]=b*1.25;data[i+1]=b*1.33;data[i+2]=b*1.43
     }else if(y>=31&&r>g*1.23&&b>g*.73&&r>b*1.27&&r>43){
       data[i]=r*.27;data[i+1]=r*.79;data[i+2]=r*.78+b*.1
     }
   }
   c.putImageData(pix,0,0);
   if(n){
     kerchief(48,12+bob,side,back);
     if(!back)basket(side?21:43,43+bob)
   }else cap(x0,11+bob,side,back);
   out.putImageData(c.getImageData(16,0,64,96),k*64,(n*3+dir)*96)
 }
 fs.writeFileSync(asset('residents'),sheet.toBuffer('image/png'))
}
build().catch(e=>{console.error(e);process.exitCode=1});
