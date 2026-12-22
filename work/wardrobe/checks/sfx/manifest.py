import json
from pathlib import Path
r=json.load(open('mix.json'))
ids={'rpg-audio':'RPG','impact-sounds':'Impact','interface-sounds':'Interface','water':'Water'}
doc='''# STILLWORLD sound effects

Every sound here is a short mix made for the game. A wood tap marks movement through the menus. Bell and glass notes in D and A connect the shop, discoveries, healing and the town clock. The five walking surfaces each have two distinct takes.

## Credits and licensing

All 49 source recordings below were offered under [Creative Commons Zero 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). Each Kenney archive includes a CC0 notice. Peludo lists CC0 on the recording page. These credits cover the effects in this folder only.

| Source | Creator | Original release |
|---|---|---|
| RPG | Kenney Vleugels | [RPG Audio](https://kenney.nl/assets/rpg-audio), `kenney_rpg-audio.zip` |
| Impact | Kenney | [Impact Sounds](https://kenney.nl/assets/impact-sounds), `kenney_impact-sounds.zip` |
| Interface | Kenney | [Interface Sounds](https://kenney.nl/assets/interface-sounds), `kenney_interface-sounds.zip` |
| Water | [Peludo](https://opengameart.org/users/peludo) · [RNAn on itch.io](https://rnan.itch.io) | [Water Splash and sand footsteps](https://opengameart.org/content/water-splash-and-sand-footsteps), [splash1.wav](https://opengameart.org/sites/default/files/splash1_0.wav) and [splash2.wav](https://opengameart.org/sites/default/files/splash2_0.wav) |

## Source recordings by cue

The 33 files in `effects/` are 44.1 kHz mono MP3s at 112 kbps. Each cue uses selected excerpts, with edits to timing, pitch, EQ and level. Some include a short room tail or reversed layer. Kenney filenames refer to the archive’s `Audio/` folder. The water filenames are the names served by OpenGameArt.

| Cue | Duration | Original sources |
|---|---:|---|
'''
for k,v in r.items():
  src=', '.join(ids[p.split('/')[0]]+' `'+p.split('/')[-1]+'`' for p in v['source'])
  doc+='| `'+k+'.mp3` | '+str(round(v['duration'],2))+' s | '+src+' |\n'
doc+='''
## Playback

Load `window.EffectFiles` with cue names as keys and URL or MP3 data URL strings as values. Call `GameEffects.unlock()` on the first keyboard gesture. Use `GameEffects.play('stepWood')` for a wooden surface. The helper selects the B recording on alternate steps and varies pitch on a four-step cycle.

The mixer decodes packed effects on first use and shares pending decodes. Rapid triggers of the same cue are limited, with at most eight active voices. `GameEffects.mute(true)` and `GameEffects.quiet(true)` stop active sounds and discard late decodes. Pass `false` to each when the corresponding mute or visibility restriction ends.
'''
Path('../../../../outputs/STILLWORLD-First-Light/audio/effects.md').write_text(doc)
