import re
from pathlib import Path
names=dict(re.findall(r"([A-Z]):'([^']+)'",Path('game.js').read_text().split('const speaker=({')[1].split('})[row')[0]))
heading=dict(
qMap='The fare to Pearl Quay',qPier='The ropewalk',qKit='Kit’s salvage shop',qDock='The dry dock',qDive='Station Nine',qSplice='The braid',qLand='The mail coach',
cMap='The blue posts',cNoon='The clerk under the clock',cIvo='Ivo’s stationery shop',cRoof='The high arcade',cHall='The night office',cRoll='The register',cSend='The south steps',
tMap='The road back to Rillport',tPier='Kit’s last stop',tHorn='The signal horn',tTrain='The gear train',tEngine='The governor',tRelease='The release',tLane='Mill Lane',tHome='Number eight',tLetter='The letter',tSoup='Supper',tTower='The Spindle',tRed='Redpost')
direction=dict(
qVoice='At Skyglass, Venn kept the connection open.',qTrace='At Skyglass, Sable traced the cable.',
qCrate='Optional · The traveling crate',qBuns='Optional · The buns',qFreight='If the party brought Kit the crate',qHose='At the counter',qBottle='Optional · The bottle',qReady='When the bell is balanced',qChain='At the red chain',qOld='Optional · The old ship',
qVent='Quiet route · Open the vents',qWon='Battle route · After Breakwater',qSlip='When the wires are paired',qChest='Optional · Noll’s chest',
qOwner='The lost property rides on the coach.',qProof='The list of addresses rides on the coach.',qLeave='Both routes',
cOwner='Noll brought the lost property.',cProof='Sable brought the list.',
cClock='Optional · The paving stones',cPens='Optional · The bent pens',cParcel='The orange parcel',cOrange='Optional · The basket',cView='Optional · The view',cBells='When the clocks agree',cSeal='Quiet route · Lower the seals',cWon='Battle route · After the Toll Clerk',cPension='Optional · Returns',cPress='After the press runs',cName='Hush signs.',cAll='All eight travelers sign.',cLeave='Both routes',
tHush='Hush signed alone.',tEight='All eight travelers signed.',tKit='Aboard Kit’s boat',tScrew='Optional · A loose screw',tTide='Optional · The tide marks',
tWarn='Warn the boats offshore.',tBelow='Warn the crew below.',tLock='Both routes · The service door',
tShadow='Optional · A shadow on the wall',tGears='At the red wheel',tDoor='When all the pointers are upright',tBrake='Quiet route · Pull both brakes',tWon='Battle route · After the Crown Warden',tFree='When the pin comes free',tPie='Optional · The pie',
tPocket='Venn kept the letter on the first day.',tPouch='Pip kept the letter on the first day.',tBoots='If Venn remembered the boots in Underbough',tReply='Dad’s answer',tKettle='Optional · The kettle',tAlarm='Outside the house',tCrack='The music stops.',tLost='Pip is alone.',
tBoats='Vesper warned the boats.',tCrew='Vesper warned the crew.',tLetters='Both routes · The desk',tBox='Optional · The postbox',tGate='At the west gate')
out=['# STILLWORLD · The Road Home','**Chapter Five through Chapter Seven · Dialogue script**','This script includes the ending and both outcomes of each choice. Optional conversations appear near the scenes where you can find them. Hush communicates with signs and handwriting.','[Back to the route guide](Crossing.md)']
count=0
seen=set()
for name,title in [('quay','V · Lost Property'),('city','VI · The Night Clerk'),('spire','VII · One Good Evening')]:
 source=Path('crossing/'+name+'.js').read_text()
 out.append('## '+title)
 for key,body in re.findall('([qct][A-Z][a-zA-Z]*):'+chr(96)+'(.*?)'+chr(96),source,re.S):
  assert key not in seen
  seen.add(key)
  if key in heading: out.append('### '+heading[key])
  if key in direction: out.append('*'+direction[key]+'*')
  for row in body.splitlines():
   assert re.match(r'^[A-Z][0-9] ',row),row
   out.append('**'+names[row[0]]+'**  '+row[3:])
   count+=1
print(len(seen),count)
assert count==610 and len(seen)==107 and not (set(heading)|set(direction))-seen
Path('notes/Crossing-script.md').write_text('\n\n'.join(out)+'\n')
