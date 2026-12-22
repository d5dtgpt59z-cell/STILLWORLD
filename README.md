# STILLWORLD · The Road Home

A desktop role-playing game by **Magnusoft**. Sixteen chapters, eight companions, and a town that vanished when the bells rang.

[Play in a desktop browser](https://builtbymagnus.com/stillworld/) · [Download the offline game](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/download/connected-10/STILLWORLD-First-Light.zip) · [Player guide](STILLWORLD-Compact/README.md)

## Play offline

Extract the game ZIP and open `STILLWORLD-First-Light.html` in a desktop browser. Press **E** to confirm, **W A S D** to move, **Shift** to run and **H** to pause. Keep the same file location and browser profile to keep using a saved journal.

## Build the connected-world edition

The [compact source](STILLWORLD-Compact/) includes the world, art, voices, music and scripts. With Node.js installed, run this from the repository root.

```sh
node STILLWORLD-Compact/build.cjs STILLWORLD-First-Light.html
```

The resulting single file works offline. Its SHA-256 digest for edition 10 is `dce1840d154df8d852acb1a0f705fc285cda4a98ce35a616b01d7bc61d112444`.

## Credits

[Music by Jonathan Shaw](STILLWORLD-Compact/audio/CREDITS.md) · [Sound effects and sources](STILLWORLD-Compact/audio/effects.md)

Third-party works retain their respective licenses. No additional license is granted for original game code, writing, artwork or recordings.

## Full project and recovery

The repository includes the [editable game and original artwork](outputs/STILLWORLD-First-Light/), [narrative](narrative/), [production tools](work/) and [website](outputs/index.html). The source kit above reproduces the exact offline release. The full editor tree also contains high-resolution masters and earlier tools that target other builds.

The large files are stored in this repository’s GitHub Releases. To restore the project into a fresh clone with Python 3.9 or newer, run the following commands. Allow about 24 GB of free disk space. The restore tool verifies SHA-256 digests and stops on conflicting files.

```sh
git clone https://github.com/d5dtgpt59z-cell/STILLWORLD.git
cd STILLWORLD
python3 archive/restore.py
python3 archive/restore.py --check
```

To download a single collection, add its group name to `python3 archive/restore.py`. The source group only verifies files already in Git.

| Group | Contents |
| --- | --- |
| `sources` | Editable game, compact build source, creative tools, world and narrative references |
| [`connected-10`](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/tag/connected-10) | Offline player, desktop ZIP and source ZIP |
| [`packs`](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/tag/packs) | Character and world art, models, field objects, First Flight sources and narrative kits |
| [`films`](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/tag/films) | 39 films, trailers, cutscenes and gameplay videos |
| [`production`](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/tag/production) | Artwork, sound, alternate edits, footage and stage files for the films |
| [`editions`](https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/tag/editions) | 25 earlier source and web packages reconstructed from shared binary parts |

After a full restore, open [the project library](STILLWORLD/00%20Start%20Here.html). Its shortcuts use relative symlinks. The original paths are also recorded in the [asset catalog](archive/catalog.json) and [edition index](archive/editions.json). The site’s [hosted loader](work/hosted-10/site/stillworld/STILLWORLD-First-Light.html) expects the game ZIP and site artwork. It shares a filename with the standalone player.

Some production notes refer to local experiments, browser checks or staging directories. This archive omits machine-specific setup, secrets and account tools, local save data, unrelated websites, dependency installations, temporary capture frames and repeated test builds. Production scripts document the original workflow and may require separate tools or services. The offline player has no such requirements.

## Additional credits

- [Music source information](work/wardrobe/music/) and film notes for [The Iron Host](work/iron/credits.txt), [The Machine Never Stopped](work/sixty/credits.txt), [Keep Them Safe](work/warcut/credits.txt) and [Leave That One](work/knocks/credits.txt)
- [Bodoni Moda](outputs/STILLWORLD-First-Light/pause/OFL.txt), [Newsreader](outputs/stillworld/connected/newsreader-license.txt), [Phosphor](outputs/stillworld/connected/phosphor-license.txt) and [Three.js](work/unbroken/THREE-LICENSE.txt)
