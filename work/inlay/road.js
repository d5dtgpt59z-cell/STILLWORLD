     // Stagger small pavers within the connected path. The map geometry
     // remains the same for travel on foot and for the airship.
     const s=seeds[k],warm=broken?'#ffb867':'#ffe19a',earth=broken?'#9a4b36':'#a7733d';
     for(let a=0;a<4;a++){
       const u=a*4,q=(s>>>(a*4))&3;
       c.fillStyle=a%2?earth:warm;
       if((west||east)&&u>=l&&u+2<r)c.fillRect(x+u,y+6+q,2,1);
       if((north||south)&&u>=t&&u+2<b)c.fillRect(x+6+q,y+u,1,2)
     }
     if(west&&east&&!south&&!north){
       c.fillStyle=earth;c.fillRect(x,y+5,16,1);c.fillRect(x,y+10,16,1);
       c.fillStyle=warm;c.fillRect(x+2,y+6,4,1);c.fillRect(x+9,y+9,4,1)
     }
     if(north&&south&&!west&&!east){
       c.fillStyle=earth;c.fillRect(x+5,y,1,16);c.fillRect(x+10,y,1,16);
       c.fillStyle=warm;c.fillRect(x+6,y+1,1,5);c.fillRect(x+9,y+10,1,4)
     }
