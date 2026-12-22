// Copper glances are placed on the etched ridges of the brooch and the fringe.
// Cells intentionally show interrupted slivers, never a continuous flare.
const {seq}=require('./art.cjs');
const gold={w:'#fff6cf',h:'#ffdf83',t:'#ffb347',r:'#ee7b2e',s:'#fffedf'};
function key(rows){
 return c=>{
   for(const [x,y,run] of rows){
     let k=x;
     for(const v of run){
       if(v!=='.'){c.g.fillStyle=gold[v];c.g.fillRect(k,y,1,1)}k++;
     }
   }
 }
}
module.exports=()=>{
 // x40 y15 of the hood. The pin is x27 y11 in the same plane.
 seq('brooch',16,13,8,[
   key([]),
   key([[2,1,'tth'],[1,2,'tt'],[0,3,'r'],[2,4,'t']]),
   key([[3,1,'hh'],[2,2,'hwh'],[2,3,'h'],[3,4,'t'],[1,6,'h'],[1,7,'t']]),
   key([[4,0,'t'],[3,1,'whh'],[4,2,'sww'],[4,3,'hht'],[3,4,'h'],[2,6,'h'],[2,7,'r']]),
   key([[5,0,'t'],[5,1,'hw'],[6,2,'ssw'],[5,3,'hwht'],[4,4,'h'],[3,6,'t'],[4,8,'t']]),
   key([[7,1,'t'],[8,2,'hw'],[7,3,'hww'],[6,4,'tt'],[6,5,'h'],[5,6,'t'],[5,8,'r']]),
   key([[9,2,'h'],[9,3,'hh'],[8,4,'th'],[8,5,'t'],[7,6,'r']]),
   key([[10,4,'t'],[9,5,'h'],[9,6,'r']])
 ]);
 // x40 y6 of the front bangs.
 seq('amber',20,26,6,[
   key([]),
   key([[3,3,'t'],[6,1,'rr'],[6,3,'r'],[7,4,'t'],[9,4,'r']]),
   key([[7,1,'t'],[8,2,'r'],[9,3,'r'],[9,4,'th'],[11,5,'t'],[12,6,'t'],[12,7,'r'],[14,9,'r']]),
   key([[10,4,'t'],[11,5,'h'],[12,6,'th'],[12,7,'t'],[13,8,'t'],[13,9,'r'],[14,11,'r'],[14,13,'tt'],[13,15,'r']]),
   key([[14,10,'r'],[14,12,'th'],[14,13,'t'],[13,16,'r'],[14,17,'t'],[15,18,'r'],[14,20,'t']]),
   key([[14,18,'r'],[14,20,'t'],[14,21,'t'],[14,23,'r'],[13,24,'t']])
 ]);
};
