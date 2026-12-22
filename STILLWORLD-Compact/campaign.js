// The number of chapters is fixed. Only a chapter with a stage can be
// launched, saved or continued into.
window.StillCampaign=(()=>{
 'use strict';
 const chapters=[
   ['The Seventh Minute','ridge'],['The Lantern Grove','bough'],
   ['The Sounding Line','sound'],['The Long Rest','cantor'],
   ['Lost Property','quay'],['The Night Clerk','city'],
   ['One Good Evening','spire'],['One House at a Time','round'],
   ['The Empty Sound','soundings'],['A Light in the Trees','branches'],['The Weight of Water','depths'],
   ['The Last Train In','station'],['Return to Sender','sender'],['The Open Door','doorway'],
   ['Seven Minutes','minutes'],['The Morning Shift','morning']
 ].map(([title,stage],i)=>Object.freeze({number:i+1,title,stage,
   act:i<7?'Before the loss':i<13?'After the loss':i<15?'The release':'Home'}));
 const available=chapters.filter(ch=>ch.stage);
 const shortcuts=Object.freeze(Object.fromEntries(available.slice(1).map(ch=>[ch.number,ch.stage])));
 const voyages=Object.freeze(Object.fromEntries(available.slice(2).map(ch=>[ch.stage,ch.number])));
 return Object.freeze({chapters:Object.freeze(chapters),total:chapters.length,built:available.length,shortcuts,voyages})
})();
