(async function boot() {
  'use strict';
  const $=s=>document.querySelector(s), stage=$('.stage'), canvas=$('#view'), c=canvas.getContext('2d',{alpha:false});
  const soundKey=$('#sound'), expand=$('#expand'), live=$('#live');
  const story = window.RoadStory, music = window.StillSound();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let images = {};
  try {
    await Promise.all(Object.entries(window.Illustrations).map(async ([k,src])=>{
      const img=new Image();img.src=src;await img.decode();images[k]=img;
    }));
  } catch (error) {
    $('#issue').textContent='The illustrations could not load. Open the complete STILLWORLD.html file in your browser.';
    console.error(error);return;
  }
  $('#issue').remove();
  const art=window.RoadArt(c,images), drawUI=window.RoadInterface(c,art);
  let state=story.start(),hidden=false,help=false,started=false,muted=false,age=0,clock=0,wind=0;
  const w=768, h=432;
  function fit(){
    const W=window.innerWidth,H=window.innerHeight;
    const scale=Math.min(W/w,H/h);
    stage.style.width=Math.floor(scale*w)+'px';stage.style.height=Math.floor(scale*h)+'px';
    canvas.width=w;canvas.height=h;
    c.imageSmoothingEnabled=false;
    draw();
  }
  function frame() {
    return {w,h,state,page:story.pages[state.id],hidden,help,age,clock,t:wind,motion:!reduced.matches};
  }
  function draw(){
    const f=frame();
    art.scene(f);
    if(help)drawUI(f);
    else if(!hidden){
      if(f.page.kind==='map')art.map(f);
      if(f.page.kind==='ink'||f.page.inspect!==undefined)art.detail(f);
      drawUI(f);
    }
  }
  function announce(){
    const p=story.pages[state.id];
    stage.dataset.scene=state.id;
    stage.dataset.controls=help?'open':'closed';
    if(help){
      live.textContent=$('#instructions').textContent+' Return to the game with Escape.';
      canvas.setAttribute('aria-label','Resume the scene');
      return;
    }
    const extra=p.kind==='map'?' Use left or right, then Enter. '+story.landmarks[state.landmark].name+'.':'';
    live.textContent=hidden?'Dialogue hidden. Press H to show.':(p.line?p.speaker+'. '+p.line+' '+(p.action||''):p.description)+extra;
    canvas.setAttribute('aria-label',p.kind==='map'?'Inspect Sable’s map. '+story.landmarks[state.landmark].name:'Advance the scene');
  }
  function volume(){
    const label=!started?'Enable sound':muted?'Unmute':'Mute';
    soundKey.title=label+' (M)';soundKey.setAttribute('aria-label',label);
    soundKey.classList.toggle('muted',muted||!started);
  }
  function unlock(){music.start();started=true;volume();}
  function setVolume(){
    muted=started?!muted:false;music.mute(muted);unlock();
  }
  function full(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{
      const note='Full screen unavailable. Focus the game and try F again.';
      expand.title=note;live.textContent=note;
      stage.classList.add('tools');clearTimeout(toolsTimer);
      toolsTimer=setTimeout(()=>{stage.classList.remove('tools');expand.title='Full screen (F)';},2400);
    });
  }
  function toggleHelp(){
    help=!help;
    $('#keys').setAttribute('aria-label',help?'Hide controls':'Show controls');
    announce();draw();
  }
  function dispatch(action,target){
    if(action!=='select')unlock();
    if(hidden&&action!=='reset'){hidden=false;announce();draw();return;}
    if(action==='hide'){hidden=true;announce();draw();return;}
    if(action==='advance'&&state.id==='ink'&&age<2.1&&!reduced.matches){
      age=2.1;draw();return;
    }
    const old=state;
    state=story.step(state,action,target);
    if(old===state)return;
    if(action!=='select'){
      age=0;hidden=false;
      const page=story.pages[state.id];
      const mode=page.cue||'page';
      if(action==='back'&&!page.cue) {
        const silent=['impossible','last','name'].includes(state.id);
        music.cue(state.id==='ridge'||state.id==='race'?'reset':silent?'still':'return');
      }else music.cue(state.id==='ridge'?'reset':mode);
    }
    announce();draw();
  }
  function switchLandmark(dir){dispatch('select',state.landmark+dir);}
  function onMap(e,click) {
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height;
    const m=art.layout(frame()),dy=y-m.y-m.h-24;
    if(Math.abs(dy)<38 && Math.abs(x-w/2)<148){
      if(click){
        if(Math.abs(x-w/2)>85)switchLandmark(x>w/2?1:-1);
        else dispatch('advance');
      }
      return;
    }
    const hit=story.landmarks.findIndex(l=>Math.hypot(x-m.x-l.x*m.w,y-(m.y+l.y*m.h-9))<Math.max(35,m.w*.085));
    if(hit!==-1){
      if(hit!==state.landmark)dispatch('select',hit);
      if(click)dispatch('advance');
    }
  }
  canvas.addEventListener('click',e=>{
    if(help)toggleHelp();
    else if(state.id==='map'&&!hidden&&e.detail!==0)onMap(e,true);
    else dispatch('advance');
  });
  let toolsTimer;
  stage.addEventListener('mousemove', e=>{
    if(state.id==='map'&&!help&&!hidden&&e.target===canvas)onMap(e,false);
    stage.classList.add('tools');clearTimeout(toolsTimer);
    toolsTimer=setTimeout(()=>stage.classList.remove('tools'),1600);
  });
  $('#keys').addEventListener('click',()=>{toggleHelp();$('#keys').blur();});
  soundKey.addEventListener('click',()=>{setVolume();soundKey.blur();});
  expand.hidden=!document.fullscreenEnabled;
  expand.addEventListener('click',()=>{full();expand.blur();});
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'Exit full screen':'Full screen';
    expand.title=label+' (F)';expand.setAttribute('aria-label',label);fit();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return;
    if(['enter',' ','e','arrowright','arrowleft','arrowup','arrowdown','backspace','h','m','r','f'].includes(k))e.preventDefault();
    if(k==='?'||k==='/')toggleHelp();
    else if(k==='m')setVolume();
    else if(k==='f')full();
    else if(help){if(['escape','enter',' ','e','backspace'].includes(k))toggleHelp();}
    else if(k==='r')dispatch('reset');
    else if(k==='h')dispatch('hide');
    else if(k==='backspace')dispatch('back');
    else if(state.id==='map'&&k.startsWith('arrow'))switchLandmark(['arrowleft','arrowup'].includes(k)?-1:1);
    else if(['enter',' ','e','arrowright'].includes(k))dispatch('advance');
    else if(k==='arrowleft')dispatch('back');
  });
  let last=0;
  function animate(now){
    requestAnimationFrame(animate);
    if(help||document.hidden||now-last<32)return;
    const dt=last?Math.min(.1,(now-last)/1000):0;
    last=now;age+=dt;clock+=dt;
    const isFrozen=['gone','impossible','last','name'].includes(state.id);
    const fade=state.id==='listen'||state.id==='ink'?Math.max(0,1-age*1.5):1;
    if(!reduced.matches&&!isFrozen)wind+=dt*fade;
    if(!reduced.matches||age<2.8)draw();
  }
  document.addEventListener('visibilitychange',()=>{music.pause(document.hidden);last=0;});
  addEventListener('resize',fit);reduced.addEventListener('change',draw);
  fit();announce();requestAnimationFrame(animate);
})();
