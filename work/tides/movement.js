all('[data-print]').forEach(b=>b.onclick=()=>openImages(plates.map(([src,name])=>[asset(src),name]),plates.findIndex(([key])=>key===b.dataset.print)));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=all('.spread,.folio');
let pending=false;
function shift(){
 pending=false;
 for(const section of scenes){
  const r=section.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)continue;
  const amount=(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height);
  section.style.setProperty('--drift',motion.matches?'0px':Math.round(-amount*64)+'px')
 }
}
function requestShift(){if(!pending){pending=true;requestAnimationFrame(shift)}}
addEventListener('scroll',requestShift,{passive:true});addEventListener('resize',requestShift);
motion.addEventListener('change',requestShift);shift();
