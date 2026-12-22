from pathlib import Path
import json,hashlib,shutil
w=Path(__file__).resolve().parent
root=w.parents[1]
out=root/'outputs'; docs=out/'STILLWORLD-First-Light/notes/checks/deep'
for name,entry in json.loads((w/'delivery.json').read_text()).items():
 assert hashlib.sha256((out/name).read_bytes()).hexdigest()==entry['sha256']
shutil.copy2(root/'work/deep/main/report.json',docs/'campaign.json')
f=root/'STILLWORLD-Context.md'
s=f.read_text().replace('**Current build · The winged landship.',"""**Current build · The postal lifts.** [Play](outputs/STILLWORLD-First-Light.html) · [Route and controls](outputs/STILLWORLD-First-Light/notes/Postal-Lifts.md) · [Platform Seven](outputs/STILLWORLD-First-Light/notes/checks/deep/rail.jpg) · [Release hashes](outputs/STILLWORLD-First-Light/notes/checks/deep/delivery.json)

The finished winged ship gains four connected rooms. Use I in the mailroom. U on solid ground from XII enters a ten-location optional Underworld route. E takes the selected passage. Ryan objected to repeated generic door overlays. These scenes now use the existing artwork edge to edge, individual floor bounds and destination labels. Keep this direction for future locations. The Archive survives. The lost conductor, nursery register, signal fire and epilogue choices add context without changing the required story route.

The new trials, permanent relic effects, two secret summons and eight ultimates share the original combat resolver. Seasonal effects follow elapsed game time on the survey and side streets. New Game + uses the additional .plus slot, accessed with N at the completed morning credits and resumed with N on the title. Chapter saves keep their original keys. The new prelude plays before the existing ending track.

[The campaign test](outputs/STILLWORLD-First-Light/notes/checks/deep/campaign.json) completed 16 chapters, 40 fights, all eight quests and a final reload with films skipped and drawing clipped. That run preceded the last camp floor and arena artwork adjustments. On the final edition, check [full-frame traversal and battles](outputs/STILLWORLD-First-Light/notes/checks/deep/under.json), [replay](outputs/STILLWORLD-First-Light/notes/checks/deep/plus.json), [navigation](outputs/STILLWORLD-First-Light/notes/checks/deep/sea.json), [abilities](outputs/STILLWORLD-First-Light/notes/checks/deep/skills.log) and [prelude levels](outputs/STILLWORLD-First-Light/notes/checks/deep/music.json). Human assessment of balance, new scene staging and music is pending. The additions use existing paintings, actors and creature art. New story scenes are portrait conversations. No new voice sessions.

**Previous build · The winged landship.""",1)
f.write_text(s)
f=root/'STILLWORLD-Continuity.md'
s=f.read_text().replace('**Story review · 18 December 2026 · Includes the ending**',"""**Playable update · The postal lifts**

The [current side route](outputs/STILLWORLD-First-Light/notes/Postal-Lifts.md) connects Severance Field, Platform Seven, Lower Orison and Meridian Vault, with a branch through the Singing Caves and tide colony. A party can return to the surface with X, then use Tab to return to its original chapter. The conductor’s sacrifice and linked bell ropes explain why a town could be sheltered in one motion. The optional eighth key opens the trials beneath the Spindle. It does not replace the seven household replies, Hush’s recruitment or the mandatory Archive battle. The morning call and first tick remain intact.

## Original review before the postal lifts

The status table and proposals below describe the earlier build. See the update above for what changed.""",1)
f.write_text(s)
print('Verified installed player and both archives. Handoffs updated.')
