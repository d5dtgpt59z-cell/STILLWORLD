/* A small set of pixel ornaments, built on the same grid as the type. */
window.BellPaint = function(c) {
  const glyph=window.RidgeType;
  const cream='#fff2d5',gold='#ffdc8b',ink='#0b0716',brass='#c79253',low='#6b463c';
  const round=Math.round;
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),w,h);}
  function grad(y,h,colors){
    let g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function words(str,x,y,fill=cream,space=1,align='left'){
    if(align!=='left')x-=round(glyph.width(str,space)/(align==='center'?2:1));
    glyph.draw(c,str,x+1,y+2,ink,space);
    glyph.draw(c,str,x,y,fill,space);
  }
  function rhomb(x,y,r,col){
    for(let j=-r;j<=r;j++){let a=r-Math.abs(j);box(x-a,y+j,a*2+1,1,col);}
  }
  function ruby(x,y,r=6,color='#db4432'){
    rhomb(x,y+1,r+1,ink);rhomb(x,y,r,brass);rhomb(x,y-1,r-1,'#ffe7a2');rhomb(x,y,r-1,'#533236');
    rhomb(x,y,r-2,ink);rhomb(x,y,r-3,color);rhomb(x,y-1,r-4,'#ffad66');
    box(x-1,y-2,2,1,'#fff6cf');
  }
  function star(x,y,r,color=gold) {
    for(let d=1;d<=r;d++){
      const a=round(r*.56*(1-d/r)**2);
      box(x-a,y-d,a*2+1,1,color);box(x-a,y+d,a*2+1,1,color);
    }
    box(x-r+1,y,r*2-1,1,color);
  }
  function corner(x,y,dx,dy){
    c.save();c.translate(x,y);c.scale(dx,dy);
    const col=['#ffdfa1','#edbc74','#b88048','#84513d'];
    for(let i=0;i<2;i++){
      box(6,0,28,1,col[2]);box(6,1,12,1,col[0]);
      box(10,3,11,1,col[2]);box(20,4,5,1,col[1]);
      box(25,5,4,1,col[2]);box(29,6,6,1,col[3]);box(37,6,1,1,col[2]);
      box(0,5,8,3,col[2]);box(1,6,5,1,col[0]);box(8,9,5,1,col[1]);
      box(14,10,2,1,col[2]);box(16,11,2,1,col[3]);box(21,9,2,1,col[1]);
      for(let j=0;j<5;j++){box(1+j,4-j,1,2,col[0]);box(10+j,9-j,2,1,col[2]);}
      c.transform(0,1,1,0,0,0);
    }
    rhomb(6,6,5,ink);rhomb(6,6,4,brass);rhomb(6,6,3,'#503034');star(6,6,3,'#fee496');
    c.restore();
  }
  function cut(x,y,w,h,n,col){
    box(x,y+n,w,h-2*n,col);
    for(let i=0;i<n;i++){box(x+n-i,y+i,w-2*n+i*2,1,col);box(x+n-i,y+h-1-i,w-2*n+i*2,1,col);}
  }
  function frame(x,y,w,h,ornate=true){
    cut(x-3,y-2,w+6,h+6,9,'#080814de');
    cut(x-1,y-1,w+2,h+2,7,low);
    cut(x,y,w,h,7,grad(y,h,['#ffebac','#d4a161','#92603d','#f6d289']));
    cut(x+1,y+1,w-2,h-2,6,ink);
    cut(x+3,y+3,w-6,h-6,5,'#875944');
    cut(x+4,y+4,w-8,h-8,5,grad(y,h,['#2f344d','#191e37','#111529','#0b0f21']));
    c.save();
    for(let j=8;j<h-7;j+=3){
      box(x+7,y+j,w-14,1,j%2?'#9087b208':'#02030c14');
      if(j%2)for(let i=10+((j%4)*2);i<w-8;i+=8)box(x+i,y+j,1,1,'#d1baac12');
    }
    c.restore();
    if(ornate) {
      for(let dx of [-1,1])for(let dy of [-1,1])corner(dx>0?x:x+w,dy>0?y:y+h,dx,dy);
      for(let xx of [x+3,x+w-4]){
        const ym=round(y+h/2);rhomb(xx,ym,6,ink);rhomb(xx,ym,5,brass);
        rhomb(xx,ym,4,'#3a2430');star(xx,ym,4,'#fbd582');
      }
    }
  }
  function rule(x,y,n,left){
    c.save();c.translate(round(x),round(y));if(!left)c.scale(-1,1);
    const g=c.createLinearGradient(0,0,n,0);
    g.addColorStop(0,'#deac64');g.addColorStop(.5,'#ad784d99');g.addColorStop(1,'#deae6400');
    box(0,0,n,1,g);rhomb(1,0,2,brass);box(1,0,1,1,gold);
    rhomb(9,0,1,'#eda655');
    c.restore();
  }
  function centered(str,x,y,fill=cream,scale=1,space=1){
    c.save();c.translate(round(x),round(y));c.scale(scale,scale);words(str,0,0,fill,space,'center');c.restore();
  }
  return {box,grad,words,rhomb,ruby,star,cut,frame,rule,centered,cream,gold,ink,brass};
};
