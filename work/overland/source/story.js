/* One place and one evening. Keep captions apart from the illustration layers.
   "next" is a scene key. The map chooses its destination from the selected landmark. */
window.RoadStory = (() => {
  const say = (face, line, next, options = {}) => ({
    face, speaker:face==='sable'?'Sable':'Venn', line, next, ...options
  });
  const landmarks = [
    {name:'The bridge', x:.323, y:.64, to:'bridge'},
    {name:'The clock tower', x:.613, y:.45, to:'clock'},
    {name:'The blue door', x:.846, y:.83, to:'home'}
  ];
  const pages = {
    ridge: say('venn','The bell should have rung by now.\nI could always hear it from here.', 'race'),
    race: say('venn','We used to race it. From this post to\nthe bridge before the sixth chime.', 'listen', {action:'Listen'}),
    listen: {kind:'listen', next:'gone', cue:'listen', description:'Venn listens. Even the wind stops. No bell rings.'},
    gone: say('venn-shock','Where is everyone?', 'stranger',{cue:'still'}),
    stranger: say('sable','Wait. You know this place?', 'reply',{cue:'return',speaker:'Stranger'}),
    reply: say('venn-shock','I grew up here.\nWho are you?', 'sable'),
    sable: say('sable','Sable. I draw maps.\nOr I used to.', 'paper'),
    paper: say('sable','I drew this one this morning.\nShow me where you lived.', 'map',{action:'Unfold'}),
    map: {kind:'map',description:'A map of the valley, crowded with houses. Find Venn’s home.'},
    bridge: say('venn','I only beat the bell once.\nAnd I started halfway down the hill.', 'map',{inspect:0,action:'Map'}),
    clock: say('venn','The clock ran seven minutes fast.\nWe set our watches by it anyway.', 'map',{inspect:1,action:'Map'}),
    home: say('venn','There. The blue door.\nThat’s my window above it.', 'watch',{inspect:2}),
    watch: say('sable','Keep your eyes on that window.', 'ink',{inspect:2,action:'Look'}),
    ink: {kind:'ink',cue:'listen',description:'The shutters in the drawing open by themselves. A warm light shines through.',next:'impossible'},
    impossible: say('venn-shock','How did you do that?', 'last',{inspect:2,lit:true,cue:'still'}),
    last: say('sable','Venn, I put the pen away\nthree miles ago.', 'name',{lit:true,inspect:2}),
    name: say('venn-shock','I never told you my name.', 'end'),
    end: say('sable','It’s here, under the window.\nVenn. Mill Lane.', 'show',{inspect:2,lit:true}),
    show: say('venn-shock','That’s Dad’s handwriting.', 'pen'),
    pen: say('sable','Let me see your hand.', 'palm'),
    palm: say('venn','What for?', 'smudge'),
    smudge: say('sable','I thought you’d written it while\nI was looking away.', 'hands'),
    hands: say('venn','No ink. Look for yourself.', 'date'),
    date: say('sable','There were people here this morning.\nI bought a pear by the bridge.', 'why'),
    why: say('venn','You saw them? Did you go up to the tower?', 'keeper'),
    keeper: say('sable','No. I was mapping the ferry landings.\nI got as far as the fruit stall.', 'boat'),
    boat: say('venn','The ferry. If anybody got out,\nthey’d be across at Lantern Bay.', 'go'),
    go: say('sable','There’s a path west of here.\nHelp me fold this.', 'leave',{action:'Go west'}),
    leave:{kind:'leave'}
  };
  function start() {return {id:'ridge', landmark:0, visited:0, history:[]};}
  function step(s, action, target) {
    const p = pages[s.id];
    if(action==='reset') return start();
    if(action==='back') {
      if(!s.history.length) return s;
      return {...s.history.at(-1), history:s.history.slice(0,-1)};
    }
    if(action==='select'&&p.kind==='map') return {...s,landmark:(target+landmarks.length)%landmarks.length};
    if(action!=='advance')return s;
    const next = s.id==='map'?landmarks[s.landmark].to:p.next;
    if(!pages[next])return s;
    const {history,...old}=s;
    const visited = s.visited | (s.id==='map'?1<<s.landmark:0);
    return {...s, id:next, visited, landmark:next==='map'&&s.id!=='paper'?Math.min(2,s.landmark+1):s.landmark, history:history.slice(-48).concat(old)};
  }
  return {pages,landmarks,start,step};
})();
