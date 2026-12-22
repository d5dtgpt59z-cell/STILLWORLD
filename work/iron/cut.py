import re,json,ast
from pathlib import Path
p=Path('edit.js')
s=Path('../sixty/edit.js').read_text()
lengths={}
for l in open('shoot.log'):
 name,n,info=l.split(' ',2)
 lengths[name]=[int(n),ast.literal_eval(info)['impact']]
cuts="""[
 [1.5,"!bridge-3"],[2.5,"!bridge-0"],[3.5,265],[4.25,269],[5,271],[6,273],[7,274],
 [9,276,"THE WAR ENDED."],[11.5,277,"THE MACHINE NEVER STOPPED."],
 [13,"village",null,135,1],[14,206],[15,230],[16,"!tidebell-3"],
 [17,"!mine-1"],[18.25,"!mine-3"],[19,"!stoker-2"],[20.25,"!stoker-3"],
 [21.5,"raw10-",null,1],[22.5,"clash",null,0,0.48],[23.75,"!leviathan-3"],[24.75,"!leviathan-1"],
 [25.5,254],[26.25,255],[27.75,"sky",null,1,1.08],[29,"!vow1-3"],
 [30,223],[31.5,217],[32.5,"!postmaster-1"],[34,"!postmaster-3"],
 [35,"!briar-1"],[36.25,"!briar-3"],[37,166],[37.75,172],[39.5,"!conductor-3"],[40.5,"!conductor-1"],
 [41.5,"!diver-3"],[42.25,"!vow7-2"],[43.25,"!emberPet-2"],[44,"!sentinel-1"],[45,"!crownDeep-4"],
 [45.75,53],[46.5,"!archive-0"],[47.5,"!archive-13"],[48.5,"!archive-22"],[49.5,"!archive-25"],[50.5,"!archive-27"],
 [52,207],[54.5,262],[60,4]]"""
Path('cuts.json').write_text(cuts)
s=s[:s.index(' const cuts')]+' const lens='+json.dumps(lengths)+';const cuts='+cuts+';'+s[s.index(' let scene'):]
s=s.replace('let pic;',"""let pic,pulse=0;
   const battle=typeof id==='string'&&id.startsWith('!');
   if(battle){
     const [count,hit]=lens[id.slice(1)],j=Math.floor(u*count);
     pulse=Math.exp(-Math.abs(j-hit)*.34);
     pic=new Image();pic.src=id.slice(1)+'-'+String(j).padStart(3,'0')+'.jpg';await pic.decode()
   }else """).replace('pic.src=id+',"""pic.src='../sixty/'+id+""").replace('const width=1920*z;', 'const width=1920*z;').replace('const width=1920*z,',"""if(battle){y=192/540;z=1.083+.055*u+.051*pulse;if(['!bridge-3','!conductor-3','!archive-25'].includes(id))z+=.25*(1-u)**2}
   const width=1920*z,""").replace('(1920-width)/2','(1920-width)*(battle?.39:.5)').replace('2.5,7.5,18.5,26.5,42,45,48,50','2.5,6,14,25.5,37.75,45,54.5').replace('1-f/18','1-f/6')
p.write_text(s)
