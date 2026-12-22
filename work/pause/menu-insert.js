function pause(open,section=0,nested=false){
 const wasPaused=paused;
 if(!open||!wasPaused){
   selectedPage='resume';option=0;pauseView.reset()
 }
 paused=open;tab=open?section:0;backToMenu=nested;
 if(open&&section&&section!==7)selectedPage=pages[section];
 if(open&&section===5)option=0;
 moveFocus();
 if(wasPaused!==open){current()?.pause?.(open);mix()}
 if(!open){live('');return}
 const context=stage==='title'?'Title screen.':film?'Film paused.':goal();
 live((section?pauseView.label(pages[section]):'Paused. '+context+' '+pauseView.label(selectedPage))+'. W and S to select. E confirms. H resumes.')
}
function leavePage(){pause(backToMenu)}
function returnToTitle(){pause(false);go('title')}
function openParty(){
 if(stage==='title'||film)return;
 if(flags.broken){tip('Pip is on his own. The others still have their gear.');return}
 if(!canTrain()){tip('Party training opens when Pip joins.');return}
 teamBook.open(!!current()?.locked?.(),growth.harbor&&!flags.joined?'gear':'training');
 pause(true,3,paused)
}
function openGuide(){
 if(stage==='title'||film||(!paused&&(dialogue||overlay)))return;
 const known=sightings();
 if(!known.length){if(!paused)tip('Look for a creature on the post road.');return}
 const focus=current()?.study?.()||{id:wild?.active()?.kind};
 if(fieldGuide.open(known,focus,growth.clears,media.matches,paused)!==false)pause(true,4,paused)
}
function menuKey(k){
 const back=k==='KeyX'||k==='Escape';
 if(tab===7){
   if(back)pause(true);
   else if(ok(k)||k==='KeyR')returnToTitle();
   return
 }
 if(k==='KeyR'&&stage!=='title'){returnToTitle();return}
 if(back){pause(tab!==0);return}
 const dy=Number(k==='KeyS')-Number(k==='KeyW');
 if(tab===5){
   if(dy){option=(option+4+dy)%4;live(pauseView.setting(option));return}
   const delta=Number(k==='KeyD'||ok(k))-Number(k==='KeyA');
   if(!delta)return;
   if(option===2){
     zoom=(zoom+3+delta)%3;preferences();live('Walking view. '+['Wide','Near','Close'][zoom])
   }else press(['KeyM','KeyT',null,'KeyF'][option]);
   return
 }
 if(tab){if(ok(k))pause(true);return}
 const items=menuItems();
 if(dy){
   selectedPage=items[(items.indexOf(selectedPage)+dy+items.length)%items.length];
   live(pauseView.label(selectedPage));return
 }
 if(!ok(k))return;
 if(selectedPage==='resume')pause(false);
 else if(selectedPage==='party')openParty();
 else if(selectedPage==='guide')openGuide();
 else pause(true,pages.indexOf(selectedPage),true)
}

