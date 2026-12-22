   // Use authored stop names in their room context. Repeated keys such as
   // "blue" and "chain" mean different things in different chapters.
   const propsByRoom={
     district:'ruins=stair orchard=tree.green bay=lightTower.blue redpost=postbox.red bridge=gate wire=wire works=mill rocks=stone farm=rail four=arrow',
     grove:'pool=beacon.gold stone=stone cache=chest treeDoor=gate village=arrow',
     hall:plan.stops&&zone.includes('Names')?'tree=seal.green star=seal.gold flower=seal.red lower=stair rack=shelf bank=arrow':'seal=seal.blue flag=seal.red roll=ledger desk=press pension=postbox.red arch=gate',
     vault:'westLight=beacon eastLight=beacon gate=valve.copper stairs=stair',
     salt:'sea=gauge.blue river=gauge.green arch=gate fossil=shell shore=arrow',
     works3:'drain=valve.blue bait=valve.red gauge=gauge.gold',
     cloister:'sun=sunbell.gold moon=moonbell.slate door=stair path=arrow rug=runner',
     choir:'wind=bellows chain=chain.gold keys=organ',
     dock:'winchLock=capstan chain=chain.red bell=diver old=rail pier=arrow',
     wreck:'blue=valve.blue red=valve.red spool=spool.teal chest=chest up=diver',
     walk:'west=clockface.blue east=clockface.red noon=chime hall=hall view=rail',
     bridge:'ivory=valve.snow jade=valve.green scarlet=valve.red north=gate catwalk=rail',
     engine:'brake=lever.red cut=lever.blue wind=gear',
     cutting:'cabin=ledger lever=lever.red bag=bag lamp=signal.green tunnel=gate nib=fox find=flowers',
     platform:'station=hall practice=quaybell.copper bell=quaybell.gold loft=owl train=train.red parcel=sacks box=postbox.red find=tickets',
     pilgrim:'outfitter=stall office=hall coil=rope crane=crane upperBell=quaybell.gold',
     saltmead:'capstan=capstan lowerBell=quaybell.gold oven=oven survey=survey platform=stair',
     lanterns:'pool=flowers stone=stone cache=basket.gold treeDoor=gate village=arrow',
     crossing:'amber=basket.gold blue=basket.blue families=rail lamps=beacon',
     beacon:'tower=spire stores=stall bells=chime dive=stair',
     pressure:'vesper=skip red=valve.red blue=valve.blue cylinder=cylinder rail=gate up=stair',
     siding:'roll=ledger hose=spool.red spur=signal.red ladder=ladder car=train.blue',
     canal:'shop=stall office=hall deliver=postbox.red ferryCopy=board court=gate',
     scales:'weight=weight scale=scales archive=gate canalBack=arrow',
     lock:'board=board bell=quaybell.gold sacks=sacks guide=arrow study=survey',
     threshold:'key=doorway.red tube=horn blue=doorway.blue',
     bellwalk:'stairs=skip bell=quaybell.gold gate=gate ferry=rope shop=stall',
     measure:'west=survey east=ledger circuit=circuit'
   };
   const fixtures=Object.fromEntries((propsByRoom[id]||'').split(' ').map(item=>item.split('=')));
