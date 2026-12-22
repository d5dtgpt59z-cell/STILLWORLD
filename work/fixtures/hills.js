     // A layered skyline replaces the flat strip above the embankment.
     const dusk=winter?['#646ea0','#bdaacd','#e6c6ad','#807e9f','#48496d']:dark?
       ['#252547','#855576','#e99266','#734868','#413450']:
       ['#295789','#74b8bf','#ffdb9a','#678495','#355568'];
     const sky=a.createLinearGradient(0,0,0,max(30,limit-28));
     sky.addColorStop(0,dusk[0]);sky.addColorStop(.62,dusk[1]);sky.addColorStop(1,dusk[2]);
     block(0,0,W,limit,sky);
     for(let j=0;j<26;j++)block(roll(W),roll(max(10,limit-35)),roll(33)+8,1+roll(2),'#ffe6ca55');
     for(let layer=0;layer<2;layer++){
       let r=0;
       for(let x=0;x<W;x++){
         r=max(-3,min(3,r+roll(3)-1));
         const u=R(.26*limit+layer*14+10*Math.sin(x*.025+layer*4)+6*Math.sin(x*.052)+r);
         block(x,u,1,max(1,limit-u),dusk[3+layer]);
         if(!layer&&winter&&u<limit*.23)block(x,u,1,5,'#dee3ee')
       }
     }
