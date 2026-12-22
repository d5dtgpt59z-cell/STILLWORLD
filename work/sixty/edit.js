async shots=>{
 const font=new FontFace('Poster','url(face.ttf)');await font.load();document.fonts.add(font);
 const out=document.createElement('canvas');out.width=1920;out.height=1080;
 const c=out.getContext('2d',{alpha:false}),L=132,H=816;
 const cuts=[
 [2.5,278],[4.5,265],[5.5,269],[6.5,271],[7.5,273],[9.5,274],
 [12.5,276,'THE WAR ENDED.'],[15.5,277,'THE MACHINE NEVER STOPPED.'],
 [17.5,'village',null,135,1],[18.5,206],[20,230],[21.5,0],
 [22.75,'raw11-',null,1],[24.25,'raw10-',null,1],[25.5,'clash',null,0,.48],
 [26.5,254],[28,255],[30,'sky',null,1,1.08],[31.5,116,'EIGHT TRAVELERS'],
 [32.25,2,'VENN'],[33,67,'SABLE'],[33.75,70,'PIP'],[34.5,75,'MORROW'],[35.25,79,'ORRIK'],[36,82,'VESPER'],[36.75,86,'NOLL'],[37.5,223,'HUSH'],
 [39.5,217],[40.5,94],[42,'clash',null,3,.68],[43,'clash',null,62,1],[44,'clash',null,123,.94],[45,'clash',null,151,.91],
 [46,166],[46.75,172],[47.5,181],[48,52],[49.5,53],[50,233],[50.5,229],
 [52,207],[54.5,262],[60,4]];
 let scene,stage;
 const clip=n=>Math.min(1,Math.max(0,n));
 const embers=Array.from({length:116},(_,i)=>[i*127.43%1920,i*71.13%816,1+i%5]);
 function text(label,y,size,spacing,opacity){
   c.save();c.globalAlpha=clip(opacity);c.font=size+'px Poster';c.textBaseline='middle';c.textAlign='center';c.letterSpacing=spacing+'px';
   c.shadowColor='#070212';c.shadowBlur=14;c.shadowOffsetY=4;
   const g=c.createLinearGradient(0,y-size*.4,0,y+size*.4);g.addColorStop(0,'#fff6d7');g.addColorStop(.62,'#ffe298');g.addColorStop(1,'#e1a348');c.fillStyle=g;c.fillText(label,960,y,1700);c.restore()
 }
 window.makeFrame=async f=>{
   const t=f/24,i=cuts.findIndex(a=>t<a[0]),[end,id,title,from,speed]=cuts[i],start=i?cuts[i-1][0]:0,n=(end-start)*24,k=f-start*24,u=k/n;
   let pic;
   if(typeof id==='number'){
     const [key,offset,len]=shots[id];
     if(key!==scene){stage=StillTheater.create({...Reels[key],captions:[],shots:Reels[key].shots.map(s=>({...s,transition:null}))},review);scene=key}
     const pos=id===4?Math.floor(u*179):id===273?Math.floor(66+u*45):Math.floor(len*.09+u*len*.84);
     pic=stage.render(offset+pos).canvas
   }else{
     pic=new Image();pic.src=id+String(from+Math.floor(k*(speed||1))).padStart(3,'0')+'.jpg';await pic.decode()
   }
   c.fillStyle='#040310';c.fillRect(0,0,1920,1080);c.save();c.beginPath();c.rect(0,L,1920,H);c.clip();
   const name=title&&start>=31.5;
   let z=id===4?1:name?1.12-.1*u:id==='sky'?1.19:id==='village'?1.12:typeof id==='string'?1.02:1+.065*u;
   let y=id==='clash'&&start>=42?.437:id==='sky'?.475:.5;
   if(id==='clash'&&start>=42)z=1.44;
   if(id==='clash'&&start<42)z=1.32;
   if(id==='raw10-')z=1.2;
   const width=1920*z,height=width*pic.height/pic.width;
   c.imageSmoothingEnabled=typeof id==='string';
   c.drawImage(pic,(1920-width)/2,540-y*height,width,height);
   const v=c.createRadialGradient(960,510,280,960,510,1060);v.addColorStop(0,'#0b062000');v.addColorStop(1,'#07021c91');c.fillStyle=v;c.fillRect(0,L,1920,H);
   if(title&&!name){
     c.fillStyle='rgba(8,4,24,.66)';c.fillRect(0,L,1920,H);
     const a=Math.min(k/6,(n-k)/5);
     text(title,540,85,5+u*5,a);
     c.fillStyle='#e9b362';const w=260*clip(a);for(const sign of [-1,1])c.fillRect(960-w/2,540+sign*88,w,2)
   }
   if(name){
     const g=c.createLinearGradient(0,630,0,950);g.addColorStop(0,'#05021400');g.addColorStop(1,'#05021bf2');c.fillStyle=g;c.fillRect(0,630,1920,320);
     text(title,844,76,15,Math.min(1,(k+2)/3))
   }
   if(id===4&&k<40){
     // Gold flecks converge on the title as the last bell sounds.
     c.save();c.globalCompositeOperation='screen';const q=(1-k/40)**2;
     for(let j=0;j<240;j++){
       const a=j*2.39996,d=600+j%7*91;
       c.save();c.translate(260+j*167%1400+Math.cos(a)*d*q,494+j*33%92+Math.sin(a)*d*q);
       c.rotate(a+q*7);c.globalAlpha=.78*clip((40-k)/10);
       c.fillStyle=j%2?'#f7cd70':'#fff2c7';c.fillRect(0,0,2+j%5,2+q*21);c.restore()
     }
     c.restore()
   }
   if(id===4){text('THE ROAD HOME',701,46,16,(k-22)/13);text('A MAGNUS VONROBOTSSON GAME',862,29,7,(k-38)/12)}
   if(t<15.5||name||t>=45&&t<50.5||id===4){
     c.globalCompositeOperation='screen';
     for(let j=0;j<embers.length;j++){const [x,h,r]=embers[j];c.fillStyle=j%4?'#ffae50':'#ffecb9';c.globalAlpha=(.28+.24*Math.sin(t*4+j))*Math.min(1,(60-t)*2);c.fillRect((x+t*(17+r*5))%1920,948-(h+t*(18+r*14))%816,r,r)}
     c.globalAlpha=1;c.globalCompositeOperation='source-over'
   }
   if([2.5,7.5,18.5,26.5,42,45,48,50].includes(start)&&k<5){c.fillStyle='rgba(255,232,182,'+(.66*(1-k/5)**2)+')';c.fillRect(0,L,1920,H)}
   const shade=Math.max(1-f/18,(f-1426)/13,start===50.5?1-k/14:0,id===262?1-(n-k)/12:0);
   if(shade>0){c.fillStyle='rgba(4,3,16,'+shade+')';c.fillRect(0,L,1920,H)}
   c.restore();return out.toDataURL('image/jpeg',.95).split(',')[1]
 }
}
