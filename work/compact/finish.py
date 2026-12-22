from pathlib import Path
import os,shutil,hashlib,json
d=Path('work/compact')
backup=d/'previous'
game=Path('outputs/STILLWORLD-First-Light')
checks=game/'notes/checks/compact'
def update(p,changes):
 f=backup/('project-'+p.name)
 if not f.exists():shutil.copy2(p,f)
 s=f.read_text()
 for a,b in changes:
  assert a in s,(str(p),a)
  s=s.replace(a,b,1)
 p.write_text(s)
p=d/'release.py'
s=p.read_text().replace('{p.name:{\'sha256\':hashfile(p)',"{('outputs/'+ship.name if p==candidate else 'work/dungeons/'+ship.name if p==prior else 'outputs/'+p.name):{'sha256':hashfile(p)")
p.write_text(s)
dates={}
for p in [game.with_suffix('.html'),game.with_suffix('.zip'),Path('outputs/STILLWORLD-Compact-Source.zip'),Path('work/dungeons/STILLWORLD-First-Light.html')]:
 dates[str(p)]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size}
(checks/'delivery.json').write_text(json.dumps(dates,indent=2)+'\n')
for item in ['bay-desk','field-15-entrance','bay-door','archive']:
 shutil.copy2(d/'qa/output/playwright/checked/chromium/stills'/(item+'.jpg'),checks/(item+'.jpg'))
update(Path('STILLWORLD/00 Start Here.html'),[
 ('<a href="../outputs/STILLWORLD-World-Atlas.pdf">','<a href="../outputs/STILLWORLD-First-Light/notes/Tiles.html">Tile library <small>131 stamps</small></a>\n      <a href="../outputs/STILLWORLD-World-Atlas.pdf">'),
 ('<a href="../outputs/STILLWORLD-Continuous-Maps-Source.zip">Current source <small>ZIP · 710 MiB</small></a>','<a href="../outputs/STILLWORLD-First-Light.zip">Offline game <small>ZIP · 35.3 MiB</small></a>\n      <a href="../outputs/STILLWORLD-Compact-Source.zip">Current source <small>ZIP · 35.4 MiB</small></a>')])
for name,dest in [('02 Current source package.zip','STILLWORLD-Compact-Source.zip'),('04 Release checks','STILLWORLD-First-Light/notes/checks/compact')]:
 link=Path('STILLWORLD/05 Source')/name
 assert link.is_symlink() and (link.parent/('../../outputs/'+dest)).exists()
 tmp=link.with_suffix('.switch');tmp.symlink_to('../../outputs/'+dest);tmp.replace(link)
p=Path('STILLWORLD/02 Maps and art/10 Tile library.html')
p.write_text(Path('STILLWORLD/01 Play/02 All sixteen crossings.html').read_text().replace('02 All sixteen crossings','Tile library').replace('notes/Routes.html','notes/Tiles.html'))
update(game/'README.md',[
 ('17 December 2026**','18 December 2026**'),
 ('## Start playing','## Compact release\n\nThe [single-file campaign](../STILLWORLD-First-Light.html) is 47.66 MiB. [Player ZIP](../STILLWORLD-First-Light.zip) · [Portable source ZIP](../STILLWORLD-Compact-Source.zip) · [Tile library](notes/Tiles.html) · [Build notes and release checks](notes/Compact.md)\n\n## Start playing'),
 ('The standalone game requires Node to build.', 'The full master project builds the standalone game with Node, sharp and FFmpeg with libopus. The compact source ZIP needs only Node to rebuild from already packed assets.')])
update(game/'notes/Release.md',[
 ('## First steps','## 18 December · Compact campaign\n\nThe [current game](../../STILLWORLD-First-Light.html) uses the same player path and journals. [Tile library](Tiles.html) · [New size, tests and build steps](Compact.md). Earlier checks below describe the builds they tested.\n\n## First steps'),
 ('## Source archive\n\nExtract the whole archive. Open **STILLWORLD-First-Light/index.html** to play the source version. To rebuild the offline game, practice arena and screening room with Node.js, run these from the game folder.', '## Source archive\n\nThe [compact source ZIP](../../STILLWORLD-Compact-Source.zip) contains the campaign and packed media. Extract everything and open **STILLWORLD-Compact/index.html**. Run `node build.cjs` there to reproduce the single-file campaign.\n\nThe following commands apply to the full master project. The current master build uses Node, sharp and FFmpeg with libopus.')])
update(Path('STILLWORLD-Context.md'),[
 ('The last release has a playable 16-chapter campaign. Its 16 new crossings join existing destinations.', 'The compact release keeps all 16 chapters and crossings. The standalone game fell from 694.32 to 47.66 MiB. Ryan approved reusable tiles across the campaign. The [build report](outputs/STILLWORLD-First-Light/notes/Compact.md) and [tile library](outputs/STILLWORLD-First-Light/notes/Tiles.html) document the new renderer.'),
 ('That work paused before implementation when storage ran low. The Mac cleanup is complete. No new development began during the handoff.', 'Their art now uses the tile renderer. The requested redesign of the routes and doorstep transitions remains open. This release preserves the geography, story and ending.'),
 ('[Continuous Maps source ZIP](outputs/STILLWORLD-Continuous-Maps-Source.zip) and [release checks](outputs/STILLWORLD-First-Light/notes/Release.md). Earlier packages in this folder are history.', '[Offline game ZIP](outputs/STILLWORLD-First-Light.zip) · [Compact source ZIP](outputs/STILLWORLD-Compact-Source.zip) · [Checks](outputs/STILLWORLD-First-Light/notes/Compact.md). The editable master folder retains all originals. The Continuous Maps ZIP predates this conversion.'),
 ('## Evidence and release workflow','''## Evidence and release workflow

**18 December · Compact release.** [Two complete runs](outputs/STILLWORLD-First-Light/notes/Compact.md) reached the ending with 17 and 33 wins. All 95 tiled surfaces, 244 other images, 32 rules suites and the old same-URL shop save passed. The two full routes used accelerated time, film skips and a clipped canvas. Separate normal-clock tests covered all chapter openings and Underbough. A full human playthrough and Ryan’s visual approval remain open.

Use `node build.cjs ../../work/candidate.html` from the editable source with a free target name. Builds use sharp and FFmpeg with libopus. The standalone reads the tile banks. The master index and two previews retain original art for comparison. When changing indexed art, rerun `node compact/stamps.cjs` and check [the library](outputs/STILLWORLD-First-Light/notes/Tiles.html). Test the staged standalone before swapping files. The one-off release scripts and hashes in `work/compact` and `work/dungeons` belong to their respective builds.

### Earlier Continuous Maps checks'''),
 ('The handoff and continuity notes live alongside the project and postdate the source ZIP.','The handoff and continuity notes live alongside the master project.')])
