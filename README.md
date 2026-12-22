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
