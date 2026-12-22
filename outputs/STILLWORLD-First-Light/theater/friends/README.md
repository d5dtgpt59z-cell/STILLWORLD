# Sable and Pip · Speaking portraits

[The portrait layers](layers.js) inherit the eye and mouth exposures from each shot in [the edit](../reels.js). Use `SablePortrait(eyes, mouth, frames)` or `PipPortrait(eyes, mouth, frames)` as one layer in a 640 × 360 shot. The final argument is the length in frames at 24 fps. Supply either cel numbers or local frame and cel pairs.

Sable looks to the left with her eyes about 105 pixels below the top of frame. Three large curls follow the breeze in sequence. The lock against her cheek follows more slowly. Her pendant swings from the lobe and loses energy as she settles.

Pip looks to the right. His near wing rises behind the satchel. The ear gear advances a few teeth in three short movements, each with a little mechanical recoil. The pause after each movement leaves time to read his eyes.

The [assembly file](assemble.cjs) registers the painted hair, pendant, wing and ear gear from the supplied portrait plates. Separate shaped masks keep expression changes inside the cheeks and under the brim. The mouth and eye drawings stay on their own transparent sheets. Sable has six cells on each sheet. Pip has five eye poses and four mouth poses.

To rebuild the supplied parts after revising the plates, run `node assemble.cjs` here with `@napi-rs/canvas` 0.1.100 installed. [The original plates](../plates) must stay in the adjacent directory.

