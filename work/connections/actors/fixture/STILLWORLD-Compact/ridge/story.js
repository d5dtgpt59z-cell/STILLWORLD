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
    ridge: say('venn','Larkwell. Home.\nDad should be ringing the bell.', 'race'),
    race: say('venn','I wrote to say I was coming back.\nWhat if he won’t open the door?', 'listen', {action:'Listen'}),
    listen: {kind:'listen', next:'gone', cue:'listen', description:'Venn listens. Even the wind stops. No bell rings.'},
    gone: say('venn-shock','Dad?\nWhere is everyone?', 'stranger',{cue:'still'}),
    stranger: say('sable','Stop! The road ends there.\nThere was a whole town here.', 'reply',{cue:'return',speaker:'Stranger'}),
    reply: say('venn-shock','Larkwell. My home.\nMy father was in that tower.', 'sable'),
    sable: say('sable','I’m Sable. I draw maps.\nI was down there this morning.', 'paper'),
    paper: say('sable','The ink is coming off the page.\nQuick. Which house is his?', 'map',{action:'Unfold'}),
    map: {kind:'map',description:'Find the house with the blue door on Mill Lane.'},
    bridge: say('venn','The ferry landing. He’d wait for me\nthere when I missed the last boat.', 'map',{inspect:0,action:'Map'}),
    clock: say('venn','Dad kept that clock seven minutes\nfast. We still missed the ferry.', 'map',{inspect:1,action:'Map'}),
    home: say('venn','Number Eight. The blue door.\nThat’s my bedroom above it.', 'watch',{inspect:2}),
    watch: say('sable','Look. The shutters.', 'ink',{inspect:2,action:'Look'}),
    ink: {kind:'ink',cue:'listen',description:'The shutters open on the map. Someone lights a lamp.',next:'end'},
    end: say('sable','Someone’s writing on the paper.', 'show',{inspect:2,lit:true}),
    show: say('venn-shock','Venn. That’s my name.\nI know that hand. It’s Dad.', 'knock',{inspect:2,lit:true}),
    knock: say('venn','When I was little I’d knock twice\nto call him home.', 'again',{inspect:2,lit:true,action:'Knock'}),
    again: say('venn','Come on, Dad. Hear me.', 'fade',{inspect:2,lit:true,action:'Knock'}),
    fade: say('sable','His light’s going out.\nEven the street’s fading.', 'why',{inspect:2,lit:true,cue:'still'}),
    why: say('venn-shock','Did you see anybody get away?', 'boat'),
    boat: say('sable','The ferry left for Lantern Bay.\nI saw it from the orchard wall.', 'go'),
    go: say('venn','If he made it aboard, the pilot\nwill know. We’ve got to hurry.', 'leave',{action:'Go west'}),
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
