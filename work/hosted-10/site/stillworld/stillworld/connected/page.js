(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const pressed = (button,on) => button.setAttribute('aria-pressed',String(on));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function motion(on) {
    document.documentElement.classList.toggle('quiet',!on);
    pressed($('#motion'),on);
    $('#motion').textContent = on ? 'Motion on' : 'Motion off';
    document.dispatchEvent(new Event('motionchange'));
  }
  motion(!reduced.matches);
  reduced.addEventListener('change', () => motion(!reduced.matches));
  $('#motion').onclick = () => motion(document.documentElement.classList.contains('quiet'));

  function menu(show) {
    $('#links').classList.toggle('open',show);
    $('#menu').setAttribute('aria-expanded',String(show));
  }
  $('#menu').onclick = () => menu(!$('#links').classList.contains('open'));
  document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#links').classList.contains('open')) {
      menu(false);
      $('#menu').focus();
    }
  });
  $('#copy').onclick = async () => {
    const url = $('link[rel=canonical]').href;
    try {
      await navigator.clipboard.writeText(url);
      $('#copy-status').textContent = 'Desktop link copied.';
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = url;
      $('#copy-status').replaceChildren('Copy this link ',link);
    }
  };

  const music = $('#music'), bell = $('#bell');
  let sound = false, ctx;
  music.volume = .29;
  bell.volume = .32;
  function playMusic() {
    if (!sound || document.hidden) return;
    music.play().catch(() => {
      if (!music.paused || document.hidden) return;
      sound = false;
      pressed($('#sound'),false);
      $('#sound').textContent = 'Sound off';
    });
  }
  function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx ||= new Audio();
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    return ctx;
  }
  $('#sound').onclick = () => {
    sound = !sound;
    pressed($('#sound'),sound);
    $('#sound').textContent = sound ? 'Sound on' : 'Sound off';
    if (sound) { audioContext(); playMusic(); }
    else [music,bell].forEach(a => a.pause());
  };
  document.addEventListener('chime', () => {
    if (sound) {
      bell.currentTime = 0;
      bell.play().catch(()=>{});
    }
  });
  // HomeThemes.wood from audio/motifs.js, with the 390 ms gap from the last delivery.
  function knock(delay) {
    if (!ctx || ctx.state !== 'running') return;
    const rate = 22050;
    const buf = ctx.createBuffer(1,Math.ceil(rate*.44),rate), pcm = buf.getChannelData(0);
    let seed = 421;
    for (let i=0; i<rate*.36; i++) {
      const t=i/rate, p=2*Math.PI*151*t;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const body=Math.sin(p)+.42*Math.sin(1.68*p)+.15*Math.sin(3.42*p);
      const tap=(seed/2147483648-1)*Math.exp(-216*t);
      pcm[i]=.32*Math.min(1,i/20)*(tap+body*Math.exp(-21*t));
    }
    const src = ctx.createBufferSource();
    src.buffer=buf;
    src.connect(ctx.destination);
    src.onended=()=>src.disconnect();
    src.start(ctx.currentTime+delay);
  }
  let lastKnock = -2000;
  function home(explicit) {
    if (document.hidden || performance.now()-lastKnock<960) return;
    lastKnock=performance.now();
    if (sound || explicit) {
      const audio=audioContext();
      if (audio) audio.resume().then(()=>{ knock(.085);knock(.475); }).catch(()=>{});
    }
    document.dispatchEvent(new Event('homecoming'));
    if (!document.documentElement.classList.contains('quiet')) {
      const flap=$('#knocker span');
      flap.animate([
        {transform:'rotateX(0)'},{transform:'rotateX(-59deg)',offset:.13,filter:'brightness(1.5)'},
        {transform:'rotateX(0)',offset:.22},{transform:'rotateX(-9deg)',offset:.34},
        {transform:'rotateX(0)',offset:.44},{transform:'rotateX(0)'}
      ],{duration:390,iterations:2});
    }
  }
  $('#knocker').onclick=()=>home(true);
  const arrival=new IntersectionObserver(([entry])=>{
    if (entry.isIntersecting && entry.intersectionRatio>=.6 && !document.hidden) {
      arrival.disconnect();home(false);
    }
  },{threshold:.6});
  arrival.observe($('#knocker'));

  const quotes=[
    'Move the candle over. I’ll stay up with you.',
    'You’ve got a small island just under your chin.',
    'I planted beans in the cracked mugs. If we’re still travelling in a month, we’ll have supper.',
    'At Redpost you post yourself a letter and run home. You win if you beat the post.',
    'You always peel your apple in one long strip?',
    'You go up a little at every river. I’ve been following the road with my eyes shut.',
    'I’m rather wide when I’m comfortable.',
    'Someone has drawn a cat. It takes up most of the street.'
  ];
  const cast=all('.names button');
  function arrows(buttons) {
    buttons.forEach((button,i) => button.addEventListener('keydown',e=>{
      const target={ArrowLeft:(i+buttons.length-1)%buttons.length,ArrowRight:(i+1)%buttons.length,Home:0,End:buttons.length-1}[e.key];
      if (target===undefined) return;
      e.preventDefault();buttons[target].focus();buttons[target].click();
    }));
  }
  arrows(cast);
  cast.forEach((button,i) => button.onclick=()=>{
    cast.forEach(b=>pressed(b,b===button));
    const who=document.createElement('span');
    who.className='sr';
    who.textContent=button.textContent+(i===7?' writes. ':'. ');
    $('#remark').replaceChildren(who,'“'+quotes[i]+'”');
    document.dispatchEvent(new CustomEvent('speaker',{detail:i}));
    if (!document.documentElement.classList.contains('quiet')) {
      $('#remark').animate([{opacity:.35},{opacity:1}],{duration:240});
    }
  });

  // The still is the deck fight. The first play runs the entire journey from the market.
  const clips=all('#picture video'), stops=all('.stops button');
  const roll=$('#roll'), picture=$('#picture'), player=$('.player');
  let scene=2, mode='poster', attempt=0, suspended=false;
  function state(next) {
    mode=next;
    const label=mode==='poster'?'Play gameplay from Rillport':mode==='playing'?'Pause gameplay':
      mode==='ended'?'Replay gameplay from Rillport':'Resume '+stops[scene].textContent;
    [roll,picture].forEach(b=>b.setAttribute('aria-label',label));
    roll.classList.toggle('playing',mode==='playing');
    roll.classList.toggle('ended',mode==='ended');
  }
  function pause() {
    attempt++;
    clips[scene].pause();
    state('paused');
  }
  function start(index,restart) {
    const id=++attempt;
    const next=clips[index], current=clips[scene];
    const warning=$('#video-error');
    current.pause();
    warning.hidden=true;
    scene=index;
    if (restart) next.currentTime=0;
    clips.forEach(v=>{v.hidden=v!==next;});
    stops.forEach((b,i)=>pressed(b,index===i));
    next.muted=true;
    state('playing');
    next.play().catch(error=>{
      if (id!==attempt) return;
      state('paused');
      if (error.name==='NotAllowedError') return;
      warning.querySelector('a').href=next.src;
      warning.hidden=false;
    });
    if (clips[index+1]) clips[index+1].preload='auto';
  }
  function toggle() {
    suspended=false;
    if (mode==='playing') pause();
    else if (mode==='paused') start(scene,false);
    else start(0,true);
  }
  clips.forEach((v,i)=>{
    v.onended=()=>{
      if (i!==scene || mode!=='playing') return;
      if (i<2) start(i+1,true);
      else state('ended');
    };
    v.onpause=()=>{ if (v===clips[scene] && v.paused && !v.ended && mode==='playing') state('paused'); };
  });
  roll.onclick=picture.onclick=toggle;
  arrows(stops);
  stops.forEach((btn,i)=>btn.onclick=()=>{suspended=false;start(i,true);});
  const expand=$('#expand');
  expand.hidden=!(player.requestFullscreen || player.webkitRequestFullscreen || clips[0].webkitEnterFullscreen);
  expand.onclick=async()=>{
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else if (player.requestFullscreen || player.webkitRequestFullscreen) await (player.requestFullscreen||player.webkitRequestFullscreen).call(player);
      else clips[scene].webkitEnterFullscreen();
    } catch {expand.hidden=true;}
  };
  document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'View gameplay full screen'));
  const suspend=()=>{
    if (mode==='playing') {suspended=true;pause();}
  };
  const resume=()=>{
    if (suspended && !document.hidden) {suspended=false;start(scene,false);}
  };
  const visibility=new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting && !document.fullscreenElement) {suspend();suspended=false;}
  });
  visibility.observe(player);

  $('#imprint').onclick=()=>$('#credits').showModal();
  all('dialog').forEach(d=>{
    d.querySelector('.dismiss').onclick=()=>d.close();
    d.onclick=e=>{if(e.target===d && !d.matches(':hover'))d.close();};
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {suspend();[music,bell].forEach(a=>a.pause());}
    else {playMusic();resume();}
  });
})();
