// The second half uses the same walker, save format and field camera.
// A companion can find one loose letter in each chapter.
(function(){
 const letters=[
  '“To the boy with the rope. I have your other shoe. Come by after school.”',
  '“If you see the little ones, tell them the lamp in the fork is ours.”',
  '“The piano’s dry. If you can get a boat, we can get it out the window.”',
  '“I’m in the last carriage, only they’ve turned the train around.”',
  '“Dear Ivo, keep the orange pips damp. We might get a tree out of them yet.”',
  '“Please take me off the list for the next boat. My sister’s due on Friday.”',
  '“I can see your light from here. You can put it out and get some sleep.”',
  '“We’ve opened early today. Leave your boots on the step and come in.”'
 ];
 const roman='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI'.split(' ');
 window.SequelView=function(api,p,b,n,rooms){
   const {c,im}=api,{paper,gold,mint,gradient,type,banner,keys}=MenuInk(c,im);
   const story=Crossings[n],first=Object.keys(rooms)[0],pet=ReturnView(api,p,b,n,rooms);
   const mail='post'+n,[x,y]=rooms[first].spawn;
   const replies=[
     ['V0 I saw that boy. He was using the other one to bail out the boat.','P0 Better put a pair of dry socks in with this.'],
     ['S0 Which fork? There are six on this map.','P0 Put a lamp in every one.'],
     ['S0 That’s a second-storey window.','V0 Then we’d better take the legs off.','P0 The piano’s or ours?'],
     ['V0 Do we start at the front or the back?','P0 We split up. I’ll meet you in the middle.'],
     ['S0 Ivo’s drawn a little circle round every pip.','P0 Count them again. One’s stuck in the fold.'],
     ['V0 Can we hold the boat till Friday?','P0 I’ll ask. Leave a space on the list for the baby.'],
     ['P0 Shall I put it out?','V0 Give them a minute to see us wave.'],
     ['V0 I used to dread the last stop.','P0 Why?','V0 After that I had to go home to an empty house.','P0 Give me your boots.']
   ];
   ChapterLines[mail]=['P0 '+letters[n-9],...replies[n-9]].join('\n');
   let firstPage;
   function extra(){
     return b.scent===first&&b.room===first&&!p.grants[mail]?
       [{id:'lostLetter',x,y,range:70,ax:x,ay:y-30,label:'Pick up the lost letter',low:true}]:[]
   }
   function search({save}){
     if(!p.companion)return api.tip('C   Choose a pet to help with the mail.');
     if(p.grants[mail])return api.tip('All the mail on this route is accounted for.');
     if(b.room!==first)return api.tip('Search near the entrance to '+rooms[first].name+'.');
     if(b.scent){delete b.scent;save(null);return}
     b.scent=first;api.fx('pickup');save(null,PostPets.name(p.companion)+' found a letter where we arrived.    Q   Cancel')
   }
   function visit(id,{grant}){
     if(id!=='lostLetter')return false;
     api.say(mail,()=>{
       delete b.scent;p.pets[p.companion].found=true;grant(mail);
       api.tip(PostPets.name(p.companion)+'   ·   Bond '+TrailGrowth.petBonus(p).rank+'     +65 coins')
     });return true
   }
   function slate(done,t){
     c.save();c.imageSmoothingEnabled=true;
     const pic=im[story.cover]||im[rooms[first].art],w=1128,h=w*pic.height/pic.width;
     c.drawImage(pic,-84+Math.sin(.24*t)*25,270-h/2,w,h);
     gradient(0,0,960,540,[[0,'#080519ea'],[.35,'#0b0a2420'],[.62,'#07071a6e'],[1,'#060411fa']]);
     type((done?'END OF CHAPTER ':'CHAPTER ')+roman[n-1],49,42,gold,0,820,4);
     banner(StillCampaign.chapters[n-1].title,45,126,70,paper,874);
     if(done){
       const [note,next,detail]=story.ending(b,p,api);
       type(TrailGrowth.summary(p),51,309,gold,0,848);
       type(note,51,347,mint,0,863,2);banner(next,48,413,42,paper,861);
       if(detail)type(detail,51,429,gold,0,850);
       keys([['E','Chapter '+roman[n]],['R','Revisit'],['X','Title']],490)
     }
     c.restore()
   }
   return {rooms,extra,search,visit,drawPet:pet.drawPet,
     arrival(intro){firstPage=b.room===first&&!b['seen_'+first]?[intro].flat()[0]:null},
     intro(t){if(!firstPage||api.lineKey!==firstPage)return false;slate(false,t);return true},
     camera:(room,hero)=>story.camera?.(room,hero,api,b,p),
     overlay:(room,t)=>story.overlay?.(room,t,api,b,p),
     people:(...args)=>story.people?.(...args,api,b,p),
     light(room,t,shine,lamp){
       story.light?.(room,t,shine,lamp,api,b,p);
       if(extra().length){
         c.save();c.globalCompositeOperation='screen';c.globalAlpha=.85;
         c.drawImage(im['plates/flash.png'],x-60,y-35,120,49);c.restore()
       }
     },
     controls:()=>p.companion?'Q   Search     C   Pets     H   Pause':'C   Pets     K   Party     H   Pause',
     finish(t){if(story.credits)story.credits(t,api,b,p);else slate(true,t)}
   }
 };
 SequelView.quiet=()=>({active:()=>false,state:()=>({})});
})();
