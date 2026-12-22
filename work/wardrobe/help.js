  function guide(){
    const {paper,mint,gold,ink,gradient,sweep,headline,banner,type,key,keys}=MenuInk(c,im);
    c.drawImage(im.pauseVenn,0,0,960,540);
    gradient(0,0,960,540,[[0,'#08051b73'],[.47,'#090619bb'],[.67,'#090619a0'],[.84,'#09061908'],[1,'#07051500']],true);
    gradient(0,235,960,305,[[0,'#09061800'],[.57,'#090619c6'],[1,'#070515']]);
    sweep(1,-100,78,816,102,-.051);
    headline('Battle practice',45,71,557,62,-.048);
    banner(title(),50,139,29,paper,672);
    sweep(2,725,56,342,56,-.04);
    type((index+1)+'  /  '+rooms.length,903,41,ink,1,137,2);
    const rows=[
      ['WASD','Select','[  ]','Change battle'],
      ['E','Confirm','R','Restart battle'],
      ['X','Cancel target','T','Timing',api.mode==='wait'?'Wait':'Active'],
      ['Tab','Switch hero','M','Sound',api.mute?'Off':'On'],
      ['1 2 3 4','Use command','V','Motion',api.reduced?'Reduced':'Full'],
      ['K','Gear and skills','5','Team attack']
    ];
    rows.forEach(([left,action,right,other,state],i)=>{
      const y=177+i*38;
      key(left,57,y);type(action,165,y+3,paper);
      key(right,396,y);type(other,452,y+3,paper);
      if(state)type(state,671,y+3,gold,1)
    });
    gradient(47,411,865,1,[[0,'#dbb99144'],[.5,'#dbb9919f'],[1,'#dbb99144']],true);
    type(api.mode==='wait'?'Time stops while you choose a command.':'Enemies can act while you choose a command.',480,438,mint,.5,842,2);
    keys([['H','Resume'],['B','Field guide'],['F','Full screen']])
  }
