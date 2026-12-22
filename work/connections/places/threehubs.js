       // These are inlays in the walkable mask, visible in the atlas too.
       // The hub coordinates are native art pixels, so the pavement stays
       // registered with the same stops even at a different survey density.
       const orison=id==='canal',sound=id==='pilgrim',bay=id==='beacon';
       const ink='#30233e',copper='#b07a56',gold='#f6cd82',ivory='#ffedbd';
       function enamel(cx,cy,r,floral){
         const colors=floral?['#382f54','#965165','#df8259','#ffbd6b']:['#203457','#235274','#337991','#69b6b8'];
         for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){
           const d=Math.hypot(u,v),a=Math.atan2(v,u);
           if(d>r)continue;
           const edge=r-d,fan=Math.cos(a*(floral?6:8)),petal=(d/r-.40)**2*9;
           let color=edge<1?ink:edge<2?gold:edge<4?colors[0]:edge<6?Math.floor((a+Math.PI)*9)%2?copper:ivory:colors[0];
           if(edge>=7){
             if(floral)color=d<4?gold:petal<fan-.02?colors[3]:petal<fan+.18?colors[2]:petal<fan+.45?colors[1]:colors[0];
             else color=abs(v+4)<abs(u)*.23?gold:colors[1+((R(v*.48+Math.sin(u*.6))+18)%3)]
           }
           plank(cx+u,cy+v,1,1,color)
         }
         if(!floral){
           for(let j=0;j<14;j++){
             const w=2+R(j*.17);
             plank(cx-w-1,cy-2+j,w*2+3,1,ink);plank(cx-w,cy-2+j,w*2+1,1,j%8<4?ivory:'#df5b43')
           }
           plank(cx-6,cy+11,13,2,gold);plank(cx-5,cy-10,11,9,ink);plank(cx-3,cy-8,7,6,gold);plank(cx-1,cy-8,3,5,ivory);
           for(let j=0;j<=4;j++)plank(cx-j,cy-14+j,j*2+1,1,'#df5b43')
         }
       }
       if(orison){
         // Blue limestone, brass drainage channels and the citrus mosaics of Orange Court.
         plank(0,0,W,H,'#393048');
         for(let v=0;v<H;v+=11)for(let u=(v%2?-10:0);u<W;u+=21){
           plank(u,v,20,10,['#716680','#82778c','#756f88','#6f6b89'][roll(4)]);
           plank(u,v,19,1,'#b3a79f');plank(u,v+1,1,8,'#a4979a');plank(u+1,v+9,19,1,'#554764');
           plank(u+3+roll(7),v+2+roll(6),3+roll(5),1,'#efcfaa40')
         }
         for(let v of [R(551/unit),R(704/unit)]){
           plank(0,v-3,W,7,ink);plank(0,v-2,W,5,copper);plank(0,v-1,W,3,'#583952');
           for(let u=0;u<W;u+=6)plank(u,v-1,2,3,gold)
         }
         for(const [u,v,r] of [[842,628,37],[409,628,23],[1353,624,22]])enamel(R(u/unit),R(v/unit),r,true)
       }else if(sound){
         // The pair of running rails splits toward the ferry on the eastern apron.
         const y=R(556/unit);
         plank(0,0,W,H,'#48253838');
         for(let v of [y-28,y+33]){
           plank(0,v,W,6,ink);plank(0,v+1,W,4,copper);
           for(let x=0;x<W;x+=14)plank(x,v+1,10,3,gold)
         }
         const railbed=(start,offset)=>{
           for(let x=start;x<W;x++){
             const cy=y+offset(x);
             plank(x,cy-20,1,41,'#281c30ac');
             if(x%10<6)plank(x,cy-17,1,35,['#221833','#d69664','#975347','#75434b','#73403e','#241933'][x%10])
           }
         };
         const line=(start,offset)=>{
           for(let x=start;x<W;x++)for(let sign of [-1,1]){
             const v=y+offset(x)+sign*10;
             plank(x,v-3,1,7,ink);plank(x,v-2,1,4,'#69566a');plank(x,v-2,1,1,'#efdbab');plank(x,v-1,1,1,'#afabb0');
             if(x%10===2){plank(x-1,v-4,3,2,copper);plank(x,v-4,1,1,gold);plank(x-1,v+2,3,2,copper)}
           }
         };
         const split=R(965/unit),slope=x=>R((x-split)*.39),level=()=>0;
         railbed(0,level);railbed(split,slope);line(0,level);line(split,slope);
         // Inlaid traction strips mark the old passenger crossings.
         for(const u of [184,768,1257])for(let j=0;j<8;j++){
           const x=R(u/unit)+j*6;
           for(const v of [y-8,y+14]){plank(x,v,5,13,'#32263d');plank(x,v,4,12,'#9b6853');plank(x,v,1,12,'#d7955d')}
         }
       }else if(bay){
         // Weathered blue boards, scalloped tide stripes, and the keepers' seal.
         plank(0,0,W,H,'#24577d55');
         for(let u=0;u<W;u++){
           const v=R((488-.062*(u*unit-360))/unit);
           plank(u,v-5,1,11,ink);plank(u,v-4,1,9,'#268891');
           plank(u,v-3,1,1,'#9ad6ca');plank(u,v+3,1,1,'#9ad6ca');
           plank(u,v+R(1.8*Math.sin(u*.45)),1,2,ivory)
         }
         for(let v=164;v<H;v++)for(let d of [-1,1]){
           const u=R((792+49*d)/unit);
           plank(u,v,4,1,ink);plank(u+1,v,2,1,v%6?'#72b6af':gold)
         }
         enamel(R(785/unit),R(492/unit),31,false);enamel(R(478/unit),R(463/unit),24,false)
       }
