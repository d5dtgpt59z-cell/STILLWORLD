// A bank can be shared between visits, chapters and eras. IDs match the
// master art catalog so encounters, journal positions and film crops survive.
const regions={
  harbor:'bridgeField bay bayAfter district quay rill spirePier pilgrim saltmead path3 path5 path9',
  domestic:'chandlery blueHouse inn kitchen homeAfter morningHome chartLoft luthier quillShop salvageShop tansyShop darkroom office',
  copper:'mineField works copperUpper copperLower copperDeep drydock engineRoom path1 path7',
  woodland:'groveFloor namesHall rootVault underbough boughAfter rootBridge path2 path4 path10 path16',
  larkwell:'millLane laneAfter morningLane lastStep redAfter cutting platform path8',
  orison:'abbey canalLate orison indexHall flyway viaduct summit scalesLate path6 path13',
  depths:'room tideWorks wreck organHall saltWalk soundingGallery path11',
  railway:'coachLate sidingLate cabLate path12',
  archive:'bellwalk bellRun measure lockLate surveyLate gateLate path14 path15',
  mechanisms:Array.from({length:14},(_,i)=>'deep'+(2+i)).join(' ')
};
module.exports=Object.fromEntries(Object.entries(regions).flatMap(([name,ids])=>ids.split(' ').map(k=>[k,name])));
