 const noop=()=>{},flags={joined:true,broken:true},p=G.restore(),messages=[];
 G.beginChapter(p);G.recruit(p);
 for(let i=3;i<=14;i++){G.beginVoyage(p,i);if(i<=6)G.join(p,i+1)}
 p.pets.nib={games:0,found:true,evolved:false};p.companion='nib';
 let pick=0,crew=[2];
 const api={...host,keys:new Set(),passage:{},checkpoint:noop,step:noop,tip:noop,live:noop,fx:noop,
   crew:()=>crew,playFilm:()=>false,age:72,choose:(a,b,callback)=>callback(pick),remote:true,
   reduced:false,lineKey:null,say:noop,localLine:(a,b)=>messages.push(b),music:{cue:noop},flag:k=>flags[k],mark:(k,b)=>{flags[k]=true;Object.assign(flags,b)},harbor:()=>G.openHarbor(p)};
 const press=(g,n)=>{while(n--){g.key('KeyE');g.draw(false)}};
 const visited=[];
 const context={chapter:14,who:'venn'};
 for(const id of ['field','rail','city','vault','pit','well','nest','ruins','grotto','camp']){
   const g=PostalDepths(api,context,noop,{id,x:255,y:370});g.tick(.2);g.draw(false);
   pick=1;press(g,1);if(id==='rail'||id==='vault')await capture('record-'+id);
   press(g,id==='vault'?4:1);
   assure(flags['record_'+id],id);visited.push(id)
 }
 assure(flags.witnessWire,'wire');
 for(const solo of [true,false]){
   crew=solo?[2]:[0,1,2,3,4,5,6,7];
   const ctx=solo?{chapter:8,who:'pip'}:context;
   const g=PostalDepths(api,ctx,noop,{id:'galley',x:255,y:370});
   g.draw(false);await capture('supper-'+solo);press(g,solo?3:4);assure(flags.rested,'meal');
   const d=PostDeck(api,ctx,noop,noop,{x:778,y:270},p);
   d.tick(.2);d.draw(false);await capture('pet-'+solo);
   d.key('KeyV');d.draw(false);await capture('quarters-'+solo);d.key('KeyE');d.key('KeyX');
   d.use();d.draw(false);await capture('mail-'+solo);d.key('KeyA');d.draw(false);d.key('KeyX');
 }
 assure(flags.sharedPot,'supper');
 const seen=new Set();
 for(const stage of ['depths','works','branches','sound','cantor','quay','sender','round','soundings']){
   for(const r of TownLinks(stage)){
     if(seen.has(r.id))continue;
     seen.add(r.id);
     const station={room:r.main,state:()=>({state:'walk'}),snapshot:()=>({}),arrive:noop};
     const visit=async(part,target,shot)=>{
       const saved={id:r.id,part},room=TownRoutes(api,p,stage,station,saved);
       const q=room.state().points.find(q=>q.id===target);
       const g=TownRoutes(api,p,stage,station,{...saved,x:q.x,y:q.y});
       g.tick(.1);g.draw(false);if(shot)await capture(shot+'-'+r.id);
       assure(g.state().near===target,r.id+' '+part+' '+target);g.key('KeyE')
     };
     await visit('street','look','board');await visit('room','look');
     await visit('street','find');await visit('room','find');await visit('room','local');
     await visit('street','look');assure(flags['lanes_'+r.id+'_home'],r.id+' home '+messages.slice(-6));
     pick=0;await visit('street','look','stall');
     if(!p.stock){pick=1;await visit('room','look');assure(p.stock===1,'tonic')}
   }
 }
 assure(flags.familyPost&&seen.size===10,'towns '+Array.from(seen));
 return {visited,flags,towns:Array.from(seen),pet:p.companion}
}
